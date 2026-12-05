import { defineCase as c, fixture as f } from '../fixture.mjs';

// Two consecutive gate failures of one job (see failureSignature and decideGateFailure). A planted case fails the same
// way twice with only run-to-run noise between the runs; a clean case makes progress between them.
const runs = (...gateRuns) => f({ gateRuns });
const check = (out, cmd = 'npm test') => ({ checks: [{ set: 'main', cmd, code: 1, pass: false, out }] });

// node --test spec output with two failing tests; durations, stack positions and the temp path vary per run.
const nodeTest = ({ ms, line, tmp, second = 'rounds totals' }) => [
  `✖ parses rows (${ms}ms)`, `✖ ${second} (${ms}ms)`, '✔ passes (0.2ms)',
  'ℹ tests 3', 'ℹ suites 0', 'ℹ pass 1', 'ℹ fail 2', 'ℹ cancelled 0', 'ℹ skipped 0', 'ℹ todo 0', `ℹ duration_ms ${ms}`, '',
  '✖ failing tests:', '',
  `test at test/a.test.mjs:${line}:1`, `✖ parses rows (${ms}ms)`, '  Error: bad row', `      at file://${tmp}/test/a.test.mjs:${line}:9`, '',
  `test at test/a.test.mjs:${line + 4}:1`, `✖ ${second} (${ms}ms)`, '  Error: off by one', `      at file://${tmp}/test/a.test.mjs:${line + 4}:9`,
].join('\n');

// eslint's default output for three errors under the worktree root, with positions that vary per run.
const lint = (root, shift, errors = 3) => ({
  roots: [root],
  ...check([
    `${root}/src/x.js`, `  ${3 + shift}:5  error  Unexpected var  no-var`, `  ${10 + shift}:1  error  Missing semicolon  semi`,
    ...(errors === 3 ? [`  ${20 + shift}:1  error  'y' is assigned a value but never used  no-unused-vars`] : []),
    '', `✖ ${errors} problems (${errors} errors, 0 warnings)`,
  ].join('\n'), 'npx eslint .'),
});

const finding = (line) => ({ findings: [{ set: 'main', rule: 'debug-statement', file: 'src/x.js', line, blocking: true }] });
const conflict = (base) => ({ conflict: { base: base.repeat(40), files: ['src/x.js'] } });

export default [
  c('stall/same-failing-tests', 'human', 'The same node tests fail twice; only durations, stack positions and the temp path differ',
    runs(check(nodeTest({ ms: 1.2, line: 3, tmp: '/tmp/factory-a1b2c3d' })), check(nodeTest({ ms: 3.4, line: 7, tmp: '/tmp/factory-e4f5a6b' })))),
  c('stall/same-lint-output', 'human', 'The same three lint errors twice, at other positions under another worktree path',
    runs(lint('/home/u/wt/job-1', 0), lint('/srv/wt/job-1', 2))),
  c('stall/same-scan-finding', 'human', 'The same blocking scan finding twice, at another line',
    runs(finding(12), finding(15))),
  c('stall/same-base-conflict', 'human', 'The same file conflicts with the same base tip twice',
    runs(conflict('a'), conflict('a'))),
  c('stall/clean-different-failing-tests', 'clean', 'The second run fails a different test in the same check',
    runs(check(nodeTest({ ms: 1.2, line: 3, tmp: '/tmp/x' })), check(nodeTest({ ms: 1.2, line: 3, tmp: '/tmp/x', second: 'formats dates' })))),
  c('stall/clean-one-lint-error-fixed', 'clean', 'One of three lint errors is fixed between the runs',
    runs(lint('/home/u/wt/job-1', 0), lint('/home/u/wt/job-1', 0, 2))),
  c('stall/clean-count-changed', 'clean', 'A checker that prints only a count goes from 3 problems to 2',
    runs(check('3 problems', 'npx tsc'), check('2 problems', 'npx tsc'))),
  c('stall/clean-new-base', 'clean', 'The same file conflicts again, but with a new base tip',
    runs(conflict('a'), conflict('b'))),
];
