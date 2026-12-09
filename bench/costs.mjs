// Fixed inputs for the cost measures: what agents are made to read.
import { fileDiff } from './fixture.mjs';

export const BRIEF_JOB = { title: 'Bench job', type: 'feature', risk: 'medium', pain: 'high', surfaces: ['logic', 'docs'] };

// Two lessons for everyone and two per role. One is for bugs and one for UI work, so this job drops both;
// the other 14 are more than a brief holds (12), so selection also truncates.
const TAGS = ['all', 'intake', 'design', 'spec', 'grill', 'builder', 'reviewers', 'approver'];
export const LESSONS = TAGS.flatMap((agent, i) => [0, 1].map((k) => {
  const n = 2 * i + k + 1;
  return {
    id: `L${n}`, text: `Lesson ${n} for ${agent}: check the step this role keeps getting wrong before handing over.`,
    agents: [agent], types: n === 3 ? ['bug'] : [], surfaces: n === 5 ? ['ui'] : [], jobs: [], seen: (n % 4) + 1,
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: `2026-02-${String(n).padStart(2, '0')}T00:00:00.000Z`,
  };
}));

// R1 matches both of the job's surfaces but is the oldest of 13 seen-2 lessons, so ranking by seen and recency
// alone puts it 13th and a 12-lesson brief drops it. R2 to R13 match one surface (or are general);
// R14 and R15 are seen once and rank last either way.
export const RANKED_JOB = { title: 'Ranked lessons job', type: 'feature', risk: 'medium', pain: 'high', surfaces: ['logic', 'perf'] };
export const RANKED_LESSONS = Array.from({ length: 15 }, (_, i) => {
  const n = i + 1;
  return {
    id: `R${n}`, text: `Ranked lesson ${n}: check the step the spec writer keeps getting wrong before handing over.`,
    agents: ['spec'], types: [], surfaces: n === 1 ? ['logic', 'perf'] : n % 2 ? [] : ['logic'], jobs: [], seen: n >= 14 ? 1 : 2,
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: `2026-03-${String(n).padStart(2, '0')}T00:00:00.000Z`,
  };
});

const source = (name) => Array.from({ length: 20 }, (_, i) => `export const ${name}${i} = ${i};`);
export const WHOLE_DIFF = ['alpha', 'beta', 'gamma', 'delta'].map((name) => fileDiff(`src/${name}.js`, { status: 'A', add: source(name) }).diff).join('');
export const ROUND2_DELTA = fileDiff('src/gamma.js', { remove: ['export const gamma3 = 3;'], add: ['export const gamma3 = 33;'] }).diff;

// A round-1 spec check file with one question and two gaps, and the id and first line the round-2 brief must list for each.
export const ROUND1_GRILL = [
  '# Spec check, round 1: REVISE', '', '## Verdict', 'The spec leaves two cases open.', '',
  '## Questions for a human', '- **Question:** which name?', '  **Recommended:** keep it.', '  **Repeats:** no', '  **Needs a human:** no', '',
  '## Gaps the spec writer should close', '- **Gap:** the empty case.', '  **Answer:** return [].', '  **Repeats:** no', '  **Needs a human:** no',
  '- **Gap:** the error message.', '  **Answer:** name the file.', '  **Repeats:** no', '  **Needs a human:** no', '',
  '## Claims checked', 'The reader never throws.', '',
].join('\n');
export const ROUND1_ITEMS = [
  { id: 'Q1.1', line: '- **Question:** which name?' },
  { id: 'G1.1', line: '- **Gap:** the empty case.' },
  { id: 'G1.2', line: '- **Gap:** the error message.' },
];

// A two-round spec where one criterion changes and one Boundary probes row names it: the round-2 spec check's scope.
export const ROUND1_SPEC = [
  '# Spec: Bench feature', '', '## Goal', 'Count the widgets.', '',
  '## Acceptance criteria', '- [ ] AC1: an empty list gives 0.', '- [ ] AC2: a list of three gives 3.', '',
  '## Out of scope', 'Sorting.', '',
  '## Plan', '1. Write countWidgets in src/widgets.js.', '',
  '## Test plan', 'One unit test per criterion.', '',
  '## Boundary probes', '- S1: `<item>`', '', '| Probe | Input | Expected |', '|---|---|---|', '| S1 missing | [] | pass (AC1) |', '| S1 twice | [1, 1] | pass (AC2) |', '',
  '## Assumptions', 'None.', '',
].join('\n');
export const ROUND2_SPEC = ROUND1_SPEC.replace('- [ ] AC2: a list of three gives 3.', '- [ ] AC2: a list of three gives 3, and a list of two gives 2.');
export const SCOPE_HISTORY = [
  { stage: 'grill', at: '2026-01-01T01:00:00.000Z' },
  { stage: 'spec', at: '2026-01-01T02:00:00.000Z' },
  { stage: 'grill', at: '2026-01-01T03:00:00.000Z' },
];

export const FIRST_FAILURE = 'FIRST FAILURE: expected 2, got 3';
export const CHECK_OUTPUT = [FIRST_FAILURE, ...Array.from({ length: 999 }, (_, i) => `ok ${i + 2} - noise check ${i + 2} passed`)].join('\n');

// node --test TAP output whose one failing test is far above the tail the gate keeps.
export const FIRST_FAILING_TEST = 'rejects an expired token';
export const NODE_TEST_OUTPUT = [
  `not ok 1 - ${FIRST_FAILING_TEST}`, '  ---', '  duration_ms: 1.5', "  failureType: 'testCodeFailure'", '  ...',
  ...Array.from({ length: 992 }, (_, i) => `ok ${i + 2} - noise test ${i + 2} passed`),
  '# tests 993', '# pass 992', '# fail 1',
].join('\n');
