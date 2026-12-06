// A linear-time matcher for the subset of JavaScript regular expressions that a project may write in its config
// (`slop.rules`). A config pattern is untrusted, so V8's backtracking engine never runs one on a line: the pattern is
// parsed to a tree, sized by arithmetic, emitted as instructions and simulated as a Pike VM (a Thompson NFA, no
// captures), in O(text length x steps). Native regexes run only at load and compile time, each on one code unit, so
// every one-character atom keeps V8's own meaning. The subset is listed in README.md ("Project slop rules").
// No imports and no factory knowledge.

export const MAX_STEPS = 64;
export const MAX_PATTERN_LENGTH = 500;

export class PatternError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PatternError';
  }
}

const SPECIAL = '\\^$.|?*+()[]{}';
const CLASS_LETTERS = 'dDwWsStnr';
const PUNCTUATION = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const LOOKAROUNDS = ['?=', '?!', '?<=', '?<!'];
const escapable = (c) => c !== undefined && (CLASS_LETTERS.includes(c) || PUNCTUATION.includes(c));
const isDigit = (c) => c !== undefined && c >= '0' && c <= '9';

// The code units at or above 0x80 where /\s/ or /./ changes value. With an atom's own code units at or above 0x80
// (and each one plus 1), these are the only places a one-character atom of the subset can change value above 0x7F:
// \w, \W, \d and \D change only below it.
const NON_ASCII_BREAKS = (() => {
  const breaks = [];
  let [space, dot] = [false, true];
  for (let u = 0x80; u <= 0xffff; u++) {
    const c = String.fromCharCode(u);
    const [s, d] = [/\s/.test(c), /./.test(c)];
    if (s !== space || d !== dot) breaks.push(u);
    [space, dot] = [s, d];
  }
  return breaks;
})();

/**
 * How to classify one code unit for the one-character atom `text` (`a`, `\d`, `.`, `[^x-z]`): a table below 0x80, and
 * above it the sorted code units where the value changes, starting at 0x80. Every value is the native regex's.
 */
function classifier(text) {
  const re = new RegExp(`^${text}$`);
  const native = (u) => re.test(String.fromCharCode(u));
  const table = Uint8Array.from({ length: 0x80 }, (_, u) => (native(u) ? 1 : 0));
  const candidates = [0x80, ...NON_ASCII_BREAKS];
  for (let k = 0; k < text.length; k++) {
    const c = text.charCodeAt(k);
    if (c >= 0x80) candidates.push(c, c + 1);
  }
  const changes = [];
  let value = null;
  for (const u of [...new Set(candidates)].filter((x) => x <= 0xffff).sort((a, b) => a - b)) {
    const v = native(u);
    if (v !== value) { changes.push(u); value = v; }
  }
  return { table, changes: Int32Array.from(changes), first: native(0x80) };
}

/** Whether code unit `u` is in the atom `cls` describes: a table lookup, or a binary search over its changes. */
function inAtom(cls, u) {
  if (u < 0x80) return cls.table[u] === 1;
  const { changes } = cls;
  let lo = 0;
  let hi = changes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (changes[mid] <= u) lo = mid + 1; else hi = mid;
  }
  // changes[lo - 1] starts u's run; runs alternate, the first holding `first`.
  return (lo & 1) === 1 ? cls.first : !cls.first;
}

/** Parses `src` to a tree whose every node carries `size`, its instruction count, saturating at maxSteps + 1. */
function parse(src, maxSteps) {
  let i = 0;
  const sat = (v) => Math.min(maxSteps + 1, v);
  const refuse = (what, at = i) => { throw new PatternError(`${what} at index ${at}`); };

  // A literal, '.', class or escape: returns its source text, or null when none starts at i.
  function one() {
    const start = i;
    const c = src[i];
    if (c === '\\') {
      if (!escapable(src[i + 1])) refuse(src[i + 1] === undefined ? 'a trailing backslash' : `the escape \\${src[i + 1]}`);
      i += 2;
    } else if (c === '[') {
      i += src[i + 1] === '^' ? 2 : 1;
      if (src[i] === ']') refuse('an empty class', start);
      while (src[i] !== ']') {
        if (i >= src.length) refuse('an unclosed class', start);
        if (src[i] === '[') refuse('a [ inside a class');
        if (src[i] === '\\' && !escapable(src[i + 1])) refuse('this escape inside a class');
        i += src[i] === '\\' ? 2 : 1;
      }
      i++;
    } else if (c !== undefined && (c === '.' || !SPECIAL.includes(c))) i++;
    else return null;
    return src.slice(start, i);
  }

  function atom() {
    const start = i;
    const c = src[i];
    if (c === '^' || c === '$') { i++; return { kind: 'assert', k: c, size: 1 }; }
    if (c === '\\' && (src[i + 1] === 'b' || src[i + 1] === 'B')) { i += 2; return { kind: 'assert', k: src[i - 1], size: 1 }; }
    if (c === '(') {
      i++;
      const look = LOOKAROUNDS.find((l) => src.startsWith(l, i));
      if (look) {
        i += look.length;
        const text = one();
        if (text === null || src[i] !== ')') refuse('a lookaround that holds anything but one character');
        i++;
        return { kind: 'look', behind: look.includes('<'), negative: look.endsWith('!'), text, size: 1 };
      }
      if (src.startsWith('?:', i)) i += 2;
      else if (src[i] === '?') refuse('a group of this kind', start);
      const node = alternation();
      if (src[i] !== ')') refuse('an unclosed group', start);
      i++;
      return node;
    }
    const text = one();
    if (text === null) refuse(`an unexpected ${c}`);
    return { kind: 'one', text, size: 1 };
  }

  // A quantifier's [min, max] (max Infinity when unbounded), or null when none starts at i.
  function quantifier() {
    const c = src[i];
    if (c === '*' || c === '+' || c === '?') { i++; return [c === '+' ? 1 : 0, c === '?' ? 1 : Infinity]; }
    if (c !== '{') return null;
    const start = i++;
    const digits = () => {
      const from = i;
      while (isDigit(src[i])) i++;
      return i > from && i - from <= 3 ? Number(src.slice(from, i)) : null;
    };
    const min = digits();
    let max = min;
    if (src[i] === ',') { i++; max = src[i] === '}' ? Infinity : digits(); }
    if (min === null || max === null || src[i] !== '}') refuse('a malformed {} quantifier', start);
    if (max < min) refuse('a {m,n} quantifier with n below m', start);
    i++;
    return [min, max];
  }

  function piece() {
    const node = atom();
    const at = i;
    const q = quantifier();
    if (!q) return node;
    if (node.kind === 'assert' || node.kind === 'look') refuse('a quantifier on an assertion', at);
    if (src[i] === '?') i++;
    if (src[i] !== undefined && '*+?{'.includes(src[i])) refuse('a quantifier after a quantifier');
    const [min, max] = q;
    const b = node.size;
    if (b === 0) return sequence([]);
    const tail = max === Infinity ? b + 2 : sat((max - min) * (b + 1));
    return { kind: 'repeat', body: node, min, max, size: sat(sat(min * b) + tail) };
  }

  const sequence = (nodes) => ({ kind: 'seq', nodes, size: nodes.reduce((sum, n) => sat(sum + n.size), 0) });

  function alternation() {
    const branches = [];
    do {
      if (branches.length) i++;
      const nodes = [];
      while (i < src.length && src[i] !== '|' && src[i] !== ')') nodes.push(piece());
      branches.push(sequence(nodes));
    } while (src[i] === '|');
    if (branches.length === 1) return branches[0];
    return { kind: 'alt', branches, size: branches.reduce((sum, n) => sat(sum + n.size), 2 * (branches.length - 1)) };
  }

  const root = alternation();
  if (i < src.length) refuse('an unmatched )');
  return root;
}

/** The instructions for `root`, ending in `match`. A node of size 0 can only match the empty string and emits nothing. */
function emit(root) {
  const prog = [];
  const split = () => { const s = { op: 'split', a: prog.length + 1 }; prog.push(s); return s; };
  const gen = (node) => {
    if (node.size === 0) return;
    if (node.kind === 'one') prog.push({ op: 'char', text: node.text });
    else if (node.kind === 'assert') prog.push({ op: 'assert', k: node.k });
    else if (node.kind === 'look') prog.push({ op: 'look', text: node.text, behind: node.behind, negative: node.negative });
    else if (node.kind === 'seq') node.nodes.forEach(gen);
    else if (node.kind === 'alt') {
      const jumps = node.branches.slice(0, -1).map((branch) => {
        const s = split();
        gen(branch);
        const jump = { op: 'jmp' };
        prog.push(jump);
        s.b = prog.length;
        return jump;
      });
      gen(node.branches.at(-1));
      for (const jump of jumps) jump.to = prog.length;
    } else {
      for (let k = 0; k < node.min; k++) gen(node.body);
      if (node.max === Infinity) {
        const top = prog.length;
        const s = split();
        gen(node.body);
        prog.push({ op: 'jmp', to: top });
        s.b = prog.length;
      } else {
        const optional = Array.from({ length: node.max - node.min }, () => { const s = split(); gen(node.body); return s; });
        for (const s of optional) s.b = prog.length;
      }
    }
  };
  gen(root);
  prog.push({ op: 'match' });
  return prog;
}

const OPS = ['char', 'match', 'jmp', 'split', 'assert', 'look'];
const [CHAR, MATCH, JMP, SPLIT, ASSERT] = OPS.keys();
const ASSERTIONS = ['^', '$', 'b', 'B'];

/**
 * Simulates the program `m` (instructions as parallel arrays, so the loop reads one shape) on `text`, with one thread
 * list per position and a thread started at every position. One mark generation per position covers the threads
 * carried in and the new start thread, so each instruction is in a list at most once.
 */
function run(m, word, text) {
  const size = m.op.length;
  const n = text.length;
  let list = new Int32Array(size);
  let next = new Int32Array(size);
  const mark = new Int32Array(size);
  const stack = new Int32Array(2 * size + 1);
  let generation = 1;
  const at = (pos) => (pos >= 0 && pos < n ? text.charCodeAt(pos) : -1);
  const isWord = (pos) => at(pos) >= 0 && inAtom(word, at(pos));
  const holds = (pc, pos) => {
    if (m.op[pc] === ASSERT) {
      const k = ASSERTIONS[m.a[pc]];
      if (k === '^') return pos === 0;
      if (k === '$') return pos === n;
      return (isWord(pos - 1) !== isWord(pos)) === (k === 'b');
    }
    const c = at(m.a[pc] === 1 ? pos - 1 : pos);
    return (c >= 0 && inAtom(m.cls[pc], c)) !== (m.b[pc] === 1);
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
    const done = list;
    list = next;
    next = done;
    len = nextLen;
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
  const prog = emit(root);
  const classifiers = new Map();
  const classify = (text) => {
    if (!classifiers.has(text)) classifiers.set(text, classifier(text));
    return classifiers.get(text);
  };
  const m = { op: new Uint8Array(prog.length), a: new Int32Array(prog.length), b: new Int32Array(prog.length), cls: [] };
  prog.forEach((ins, pc) => {
    m.op[pc] = OPS.indexOf(ins.op);
    m.cls[pc] = ins.text === undefined ? null : classify(ins.text);
    if (ins.op === 'assert') m.a[pc] = ASSERTIONS.indexOf(ins.k);
    else if (ins.op === 'look') [m.a[pc], m.b[pc]] = [Number(ins.behind), Number(ins.negative)];
    else [m.a[pc], m.b[pc]] = [ins.a ?? ins.to ?? 0, ins.b ?? 0];
  });
  const word = classify('\\w');
  return { test: (text) => run(m, word, String(text)), steps: prog.length };
}
