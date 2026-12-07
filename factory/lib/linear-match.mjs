// A linear-time matcher for the subset of JavaScript regular expressions a project may write in `slop.rules` (listed
// in docs/configuration.md, "Project slop rules"). A config pattern is untrusted, so V8's backtracking engine never runs one on a
// line: the pattern is parsed to a tree, sized by arithmetic, emitted as instructions and simulated as a Pike VM (a
// Thompson NFA, no captures) in O(text length x steps). Native regexes run only at load and compile time, each on one
// code unit, so every one-character atom keeps V8's own meaning. No imports and no factory knowledge.

export const MAX_STEPS = 64;
export const MAX_PATTERN_LENGTH = 500;

export class PatternError extends Error { name = 'PatternError'; }

const SPECIAL = '\\^$.|?*+()[]{}';
const escapable = (c) => c !== undefined && ('dDwWsStnr'.includes(c) || '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'.includes(c));
const isDigit = (c) => c !== undefined && c >= '0' && c <= '9';
const [CHAR, MATCH, JMP, SPLIT, ASSERT, LOOK] = [0, 1, 2, 3, 4, 5];
const ASSERTIONS = ['^', '$', '\\b', '\\B'];

// The code units at or above 0x80 where /\s/ or /./ changes value. With an atom's own code units at or above 0x80
// (and each one plus 1), these are the only places a one-character atom can change value above 0x7F: \w, \W, \d and
// \D change only below it.
const NON_ASCII_BREAKS = [];
const spaceOrDot = (u) => (/\s/.test(String.fromCharCode(u)) ? 2 : 0) + (/./.test(String.fromCharCode(u)) ? 1 : 0);
for (let u = 0x80; u <= 0xffff; u++) if (spaceOrDot(u) !== spaceOrDot(u - 1)) NON_ASCII_BREAKS.push(u);

/**
 * How to classify a code unit for the one-character atom `text` (`a`, `\d`, `.`, `[^x-z]`): a table below 0x80, and
 * above it the sorted code units where the value changes, from 0x80 on. Every value is the native regex's.
 */
function classifier(text) {
  const re = new RegExp(`^${text}$`);
  const native = (u) => re.test(String.fromCharCode(u));
  const own = Array.from(text, (_, k) => text.charCodeAt(k)).filter((c) => c >= 0x80).flatMap((c) => [c, c + 1]);
  const changes = [];
  for (const u of [...new Set([0x80, ...NON_ASCII_BREAKS, ...own])].filter((x) => x <= 0xffff).sort((a, b) => a - b)) {
    if (!changes.length || native(u) !== native(changes.at(-1))) changes.push(u);
  }
  return { table: Uint8Array.from({ length: 0x80 }, (_, u) => native(u)), changes: Int32Array.from(changes), first: native(0x80) };
}

/** Whether code unit `u` is in the atom `cls` describes: a table lookup, or a binary search over its changes. */
function inAtom(cls, u) {
  if (u < 0x80) return cls.table[u] === 1;
  let [lo, hi] = [0, cls.changes.length];
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cls.changes[mid] <= u) lo = mid + 1; else hi = mid;
  }
  return (lo & 1) === 1 ? cls.first : !cls.first; // changes[lo - 1] starts u's run; runs alternate
}

/** Parses `src` to a tree whose every node carries `size`, its instruction count, saturating at maxSteps + 1. */
function parse(src, maxSteps) {
  let i = 0;
  const sat = (v) => Math.min(maxSteps + 1, v);
  const refuse = (what, at = i) => { throw new PatternError(`${what} at index ${at}`); };
  const seq = (nodes) => ({ kind: 'seq', nodes, size: nodes.reduce((sum, n) => sat(sum + n.size), 0) });
  // A literal, '.', class or escape: its source text, or null when none starts at i.
  const one = () => {
    const [start, c] = [i, src[i]];
    if (c === '\\') {
      if (!escapable(src[i + 1])) refuse(src[i + 1] === undefined ? 'a trailing backslash' : `the escape \\${src[i + 1]}`);
      i += 2;
    } else if (c === '[') {
      i += src[i + 1] === '^' ? 2 : 1;
      if (src[i] === ']') refuse('an empty class', start);
      for (; src[i] !== ']'; i += src[i] === '\\' ? 2 : 1) {
        if (i >= src.length) refuse('an unclosed class', start);
        if (src[i] === '[') refuse('a [ inside a class');
        if (src[i] === '\\' && !escapable(src[i + 1])) refuse('this escape inside a class');
      }
      i++;
    } else if (c !== undefined && (c === '.' || !SPECIAL.includes(c))) i++;
    else return null;
    return src.slice(start, i);
  };
  const atom = () => {
    const [start, c] = [i, src[i]];
    const assertion = ASSERTIONS.indexOf(c === '\\' ? src.slice(i, i + 2) : c);
    if (assertion >= 0) { i += ASSERTIONS[assertion].length; return { kind: ASSERT, a: assertion, size: 1 }; }
    if (c !== '(') {
      const text = one();
      if (text === null) refuse(`an unexpected ${c}`);
      return { kind: CHAR, text, size: 1 };
    }
    i++;
    const look = ['?=', '?!', '?<=', '?<!'].find((l) => src.startsWith(l, i));
    if (look) {
      i += look.length;
      const text = one();
      if (text === null || src[i] !== ')') refuse('a lookaround that holds anything but one character');
      i++;
      return { kind: LOOK, a: Number(look.includes('<')), b: Number(look.endsWith('!')), text, size: 1 };
    }
    if (src.startsWith('?:', i)) i += 2;
    else if (src[i] === '?') refuse('a group of this kind', start);
    const node = alternation();
    if (src[i++] !== ')') refuse('an unclosed group', start);
    return node;
  };
  // A quantifier's [min, max] (max Infinity when unbounded), or null when none starts at i.
  const quantifier = () => {
    const [start, c] = [i, src[i]];
    if (c === '*' || c === '+' || c === '?') { i++; return [c === '+' ? 1 : 0, c === '?' ? 1 : Infinity]; }
    if (c !== '{') return null;
    const digits = () => {
      const from = i;
      while (isDigit(src[i])) i++;
      return i > from && i - from <= 3 ? Number(src.slice(from, i)) : null;
    };
    i++;
    const min = digits();
    const max = src[i] !== ',' ? min : src[++i] === '}' ? Infinity : digits();
    if (min === null || max === null || src[i] !== '}') refuse('a malformed {} quantifier', start);
    if (max < min) refuse('a {m,n} quantifier with n below m', start);
    i++;
    return [min, max];
  };
  const piece = () => {
    const node = atom();
    const at = i;
    const q = quantifier();
    if (!q) return node;
    if (node.kind === ASSERT || node.kind === LOOK) refuse('a quantifier on an assertion', at);
    if (src[i] === '?') i++;
    if (src[i] !== undefined && '*+?{'.includes(src[i])) refuse('a quantifier after a quantifier');
    const [[min, max], b] = [q, node.size];
    if (b === 0) return seq([]);
    const tail = max === Infinity ? b + 2 : sat((max - min) * (b + 1));
    return { kind: 'repeat', body: node, min, max, size: sat(sat(min * b) + tail) };
  };
  const alternation = () => {
    const branches = [];
    do {
      if (branches.length) i++;
      const nodes = [];
      while (i < src.length && src[i] !== '|' && src[i] !== ')') nodes.push(piece());
      branches.push(seq(nodes));
    } while (src[i] === '|');
    if (branches.length === 1) return branches[0];
    return { kind: 'alt', branches, size: branches.reduce((sum, n) => sat(sum + n.size), 2 * (branches.length - 1)) };
  };
  const root = alternation();
  if (i < src.length) refuse('an unmatched )');
  return root;
}

/**
 * The instructions for `root`, ending in `match`, as parallel arrays (so the simulation reads one shape): `op`, its
 * targets or flags `a` and `b`, and the atom `text`. A node of size 0 can only match the empty string and emits nothing.
 */
function emit(root) {
  const m = { op: [], a: [], b: [], text: [] };
  const push = (op, a = 0, b = 0, text = null) => { m.op.push(op); m.a.push(a); m.b.push(b); m.text.push(text); return m.op.length - 1; };
  const split = () => push(SPLIT, m.op.length + 1);
  const gen = (node) => {
    if (node.size === 0) return;
    if (node.kind === 'seq') node.nodes.forEach(gen);
    else if (node.kind === 'alt') {
      const jumps = node.branches.slice(0, -1).map((branch) => {
        const s = split();
        gen(branch);
        const jump = push(JMP);
        m.b[s] = m.op.length;
        return jump;
      });
      gen(node.branches.at(-1));
      for (const jump of jumps) m.a[jump] = m.op.length;
    } else if (node.kind === 'repeat') {
      for (let k = 0; k < node.min; k++) gen(node.body);
      const optional = node.max === Infinity ? [split()] : Array.from({ length: node.max - node.min }, () => { const s = split(); gen(node.body); return s; });
      if (node.max === Infinity) { gen(node.body); push(JMP, optional[0]); }
      for (const s of optional) m.b[s] = m.op.length;
    } else push(node.kind, node.a, node.b, node.text);
  };
  gen(root);
  push(MATCH);
  return m;
}

/**
 * Simulates `m` on `text` with one thread list per position and a thread started at every position. One mark
 * generation per position covers the threads carried in and the new start thread, so each instruction is listed once.
 */
function run(m, word, text) {
  const [size, n] = [m.op.length, text.length];
  let [list, next] = [new Int32Array(size), new Int32Array(size)];
  const [mark, stack] = [new Int32Array(size), new Int32Array(2 * size + 1)];
  let generation = 1;
  const at = (pos) => (pos >= 0 && pos < n ? text.charCodeAt(pos) : -1);
  const isWord = (pos) => at(pos) >= 0 && inAtom(word, at(pos));
  const holds = (pc, pos) => {
    const c = at(m.a[pc] === 1 ? pos - 1 : pos);
    if (m.op[pc] === LOOK) return (c >= 0 && inAtom(m.cls[pc], c)) !== (m.b[pc] === 1);
    const k = ASSERTIONS[m.a[pc]];
    return k === '^' ? pos === 0 : k === '$' ? pos === n : (isWord(pos - 1) !== isWord(pos)) === (k === '\\b');
  };
  // Adds `start` and every instruction reachable from it without reading a character; -1 when `match` is reached.
  const add = (into, len, start, pos) => {
    let sp = 0;
    stack[sp++] = start;
    while (sp > 0) {
      const pc = stack[--sp];
      if (mark[pc] === generation) continue;
      mark[pc] = generation;
      const op = m.op[pc];
      if (op === CHAR) into[len++] = pc;
      else if (op === MATCH) return -1;
      else if (op === JMP) stack[sp++] = m.a[pc];
      else if (op === SPLIT) { stack[sp++] = m.b[pc]; stack[sp++] = m.a[pc]; }
      else if (holds(pc, pos)) stack[sp++] = pc + 1;
    }
    return len;
  };
  let len = add(list, 0, 0, 0);
  for (let pos = 0; len >= 0; pos++) {
    if (pos === n) return false;
    const c = text.charCodeAt(pos);
    generation++;
    let nextLen = 0;
    for (let k = 0; k < len && nextLen >= 0; k++) if (inAtom(m.cls[list[k]], c)) nextLen = add(next, nextLen, list[k] + 1, pos + 1);
    if (nextLen >= 0) nextLen = add(next, nextLen, 0, pos + 1);
    [list, next, len] = [next, list, nextLen];
  }
  return true;
}

/**
 * Compiles `source`, a pattern in the subset, to a matcher whose test(text) equals new RegExp(source).test(text) for
 * every string, in time O(text.length x steps). `steps` is the instructions emitted, the final match included.
 * Throws PatternError naming what is refused.
 */
export function compilePattern(source, { maxSteps = MAX_STEPS, maxLength = MAX_PATTERN_LENGTH } = {}) {
  if (typeof source !== 'string') throw new PatternError('pattern must be a string');
  if (source.length > maxLength) throw new PatternError(`pattern is ${source.length} characters long; at most ${maxLength}`);
  const root = parse(source, maxSteps);
  try {
    new RegExp(source);
  } catch (err) {
    throw new PatternError(`not a valid JavaScript regular expression: ${err.message}`);
  }
  if (root.size + 1 > maxSteps) throw new PatternError(`pattern needs more than ${maxSteps} steps`);
  const m = emit(root);
  const classifiers = new Map();
  const classify = (text) => {
    if (!classifiers.has(text)) classifiers.set(text, classifier(text));
    return classifiers.get(text);
  };
  const machine = { op: Uint8Array.from(m.op), a: Int32Array.from(m.a), b: Int32Array.from(m.b), cls: m.text.map((t) => t && classify(t)) };
  const word = classify('\\w');
  return { test: (text) => run(machine, word, String(text)), steps: m.op.length };
}
