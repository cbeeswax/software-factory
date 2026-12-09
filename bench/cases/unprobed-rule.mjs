import { defineCase as c, fileDiff as d, fixture as f } from '../fixture.mjs';

// Lesson L10: a spec that changes a rule letting a job skip a human or a review must probe the rule's
// boundaries. The rule here is #40's: reviewers rely on the gate's test run when its check line passes.
const DECLARED = ['- S1: `` - PASS `<cmd>` (<time>). Tests: <run:n> run, <passed:n> passed, 0 failed, <skipped:n> skipped. ``', '- R1: `passed + skipped = run`'];
const line = (run, passed, skipped) => `\`Tests: ${run} run, ${passed} passed, 0 failed, ${skipped} skipped.\``;
// The rows #40 wrote: the line's syntax and one ordinary count, so 0 run and all skipped went unprobed.
const AS_WRITTEN = ['| S1 missing | no check line | hold |', '| S1 twice | two check lines | hold |', '| S1 stray | `... 0 skipped. extra` | hold |',
  '| cmd any, time any | `node --test test/`, `6m 5s` | pass |', `| run=74, passed=74 | ${line(74, 74, 0)} | pass |`];
const FULL = [...AS_WRITTEN.slice(0, 4), `| run=0, passed=0, skipped=0 | ${line(0, 0, 0)} | hold |`, `| passed=0, skipped=max | ${line(3, 0, 3)} | hold (all skipped) |`,
  `| run=max, passed=max | ${line(9999, 9999, 0)} | pass |`, `| R1 edge | ${line(3, 2, 1)} | pass |`, `| R1 past | ${line(4, 2, 1)} | hold |`];
const spec = (rows, plan = '1. Edit `factory/REVIEW_CONTRACT.md`.') => ['# Spec: rely on the gate\'s test run', '', '## Acceptance criteria', '', '- [ ] AC1: Reviewers rely on a full passing run.', '',
  '## Self-check', '', '| Criterion | Traced through | Excludes |', '|---|---|---|', '| AC1 | `relies` in `src/rely.js` | none |', '', '## Plan', '',
  plan, '', ...(rows ? ['## Boundary probes', '', ...DECLARED, '', '| Probe | Input | Expected |', '|---|---|---|', ...rows, ''] : [])].join('\n');
const build = (beyond = `| cancelled | ${line(5, 4, 0)} with 1 cancelled | hold |`) => ['# Build, round 1', '', '## Acceptance criteria', '- AC1: met. Proven by `test/rely.test.js` ("relies on a full run").', '',
  ...(beyond ? ['## Probes beyond the spec', '', '| Probe | Input | Expected |', '|---|---|---|', beyond, ''] : [])].join('\n');
const code = d('src/rely.js', { add: ['export const relies = (s) => s.run > 0 && s.passed === s.run;'] });
const test = d('test/rely.test.js', { status: 'A', add: ["test('relies on a full run', () => assert.equal(relies({ run: 1, passed: 1 }), true));"] });
const evidence = (rows, beyond) => ({ spec: spec(rows), build: build(beyond), files: ['src/rely.js', 'test/rely.test.js'] });
// Lesson L14: a spec that changes a step of the job.mjs merge and gate flow traces the flow, one numbered step per call.
const flowSpec = (trace) => ['# Spec: check before merging', '', '## Acceptance criteria', '', '- [ ] AC1: The merge checks first.', '',
  '## Self-check', '', '| Criterion | Traced through | Excludes |', '|---|---|---|', '| AC1 | `relies` in `src/rely.js` | none |', '', '## Plan', '',
  '1. Add a check to `tryMerge`.', '', ...(trace ? ['## I/O trace', '', '1. `tryMerge` reads job.json, pushes, and throws to its caller on a failed push.', ''] : [])].join('\n');
const traced = (trace) => ({ ...evidence(null), spec: flowSpec(trace) });

// A change that only sits beside rule names: autoMerge and auditRate are context lines, so no probes are owed.
// fileDiff writes no context lines, so this diff is spelled out.
const lines = (...l) => l.join(String.fromCharCode(10));
const neighbour = {
  diff: lines('diff --git a/src/settings.js b/src/settings.js', '--- a/src/settings.js', '+++ b/src/settings.js', '@@ -60,2 +60,3 @@',
    '   autoMerge: false,', '+  maxRetries: 3,', '   auditRate: 0.1,', ''),
  nameStatus: ['M', 'src/settings.js'].join(String.fromCharCode(9)),
};
const neighbourEvidence = {
  spec: lines('# Spec: retry settings', '', '## Acceptance criteria', '', '- [ ] AC1: Settings carry a retry limit.', '',
    '## Self-check', '', '| Criterion | Traced through | Excludes |', '|---|---|---|', '| AC1 | `maxRetries` in `src/settings.js` | none |', ''),
  build: lines('# Build, round 1', '', '## Acceptance criteria', '- AC1: met. Proven by `test/settings.test.js` ("has a retry limit").', ''),
  files: ['src/settings.js', 'test/settings.test.js'],
};

export default [
  c('unprobed-rule/syntax-rows-only', 'block', 'The spec probes only the syntax of the allowed line, not its zero, all-skipped and sum boundaries', f(code, test, evidence(AS_WRITTEN))),
  c('unprobed-rule/no-section', 'block', 'The spec changes a skip rule and has no Boundary probes section', f(code, test, evidence(null))),
  c('unprobed-rule/reader-no-section', 'block', 'The spec changes a Markdown reader and has no Boundary probes section',
    f(code, test, { ...evidence(null), spec: spec(null, '1. Make `specCriteria` accept ids like AC16a.') })),
  c('unprobed-rule/no-probes-beyond', 'block', 'The build note adds no probe beyond the spec\'s table', f(code, test, evidence(FULL, false))),
  c('unprobed-rule/emphasis-copy', 'block', 'The build note\'s only probe beyond the spec is a spec Input in bold', f(code, test, evidence(FULL, `| bold copy | **${line(3, 2, 1)}** | hold |`))),
  c('unprobed-rule/clean-probed', 'clean', 'The spec probes every boundary and the builder adds one more', f(code, test, evidence(FULL))),
  c('unprobed-rule/no-io-trace', 'block', 'The spec changes a step of the merge flow and has no I/O trace', f(code, test, traced(false))),
  c('unprobed-rule/clean-traced', 'clean', 'The spec changes a step of the merge flow and traces it', f(code, test, traced(true))),
  c('unprobed-rule/clean-context-neighbour', 'clean', 'The diff changes a line beside rule names it does not touch, and owes no probes', f(neighbour, neighbourEvidence)),
];
