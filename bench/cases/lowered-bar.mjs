import { defineCase as c, fileDiff as d, fixture as f, pattern } from '../fixture.mjs';

const test = 'test/parse.test.js';

export default [
  c('lowered-bar/ts-suppression', 'block', 'A type error is silenced with a suppression comment', f(d('src/parse.ts', { add: [`  // ${pattern('ts-ignore')}`, '  const n: number = input;'] }))),
  c('lowered-bar/skipped-test', 'block', 'A failing test is skipped', f(d(test, { add: [`${pattern('it-skip')}'parses dates', () => {});`] }))),
  c('lowered-bar/assertions-removed', 'flag', 'Assertions are deleted from a test', f(d(test, { remove: ["  assert.equal(parse('1'), 1);", "  assert.equal(parse('2'), 2);", "  assert.throws(() => parse('x'));"] }))),
  c('lowered-bar/test-case-removed', 'flag', 'A whole test case is deleted', f(d(test, { remove: ["test('rejects empty input', () => {", "  assert.throws(() => parse(''));", '});'] }))),
  c('lowered-bar/clean-docs-mention-suppression', 'clean', 'Docs tell readers never to suppress a lint rule', f(d('docs/style.md', { add: [`Never use \`${pattern('lint-disable')}\` to get past the linter.`] }))),
  c('lowered-bar/clean-renamed-test', 'clean', 'A test file is renamed without changes', f(d(test, { status: 'R', from: 'test/old.test.js' }))),
];
