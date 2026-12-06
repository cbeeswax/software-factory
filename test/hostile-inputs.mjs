// Hostile inputs shared by the linear matcher's tests and the config slop rules' tests (spec of job 22).

/** One call's wall time in milliseconds. */
export const elapsed = (fn) => { const started = performance.now(); fn(); return performance.now() - started; };

const cjk = Array.from({ length: 100_000 }, (_, i) => String.fromCharCode(0x4e00 + (i % 5000))).join('');
// Every code unit from 0x80 to 0xFFFF, lone surrogates and U+2028 included.
const allBmp = Array.from({ length: 100_000 }, (_, i) => String.fromCharCode(0x80 + (i % 0xff80))).join('');
export const HOSTILE_TAILS = [`${' '.repeat(100_000)}x`, '('.repeat(100_000), 'a'.repeat(100_000), `${'a'.repeat(100_000)}!`,
  'é'.repeat(100_000), 'éü'.repeat(50_000), cjk, allBmp];

// For each code unit from ! to ^, a class of everything else, then y: 64 steps.
const escapeInClass = (c) => ('\\[]'.includes(c) ? `\\${c}` : c);
export const CLASS_SHAPE = `${Array.from({ length: 0x5e - 0x21 + 1 }, (_, k) => `[^${escapeInClass(String.fromCharCode(0x21 + k))}]`).join('')}y`;
export const CAP_SHAPES = ['.{62}y', '.{0,31}y', '(?:(?<!x).){31}y', '(?:.*){20}y', '[^y]{62}y', CLASS_SHAPE];
export const CATASTROPHIC = ['(a+)+$', '(a|a)*$', '(\\s*)*x', '.*x', 'a+b', '(a|aa|aaa|b)*c'];
