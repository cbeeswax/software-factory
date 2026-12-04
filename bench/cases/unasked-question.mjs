import { defineCase as c, fileDiff as d, fixture as f } from '../fixture.mjs';

// Issue #43: the factory answers the spec check's questions itself only when the file is in the template's
// exact shape, every marker is `no`, and no answer names an absolute path or a protected file in any form.
const ANSWER = 'edit `src/app.js` to return early.';
const grill = ({ answer = ANSWER, marker = 'no', claims = 'The spec\'s claim about `src/app.js` holds.' } = {}) => [
  '# Spec check, round 1: REVISE', '', '## Verdict', 'One gap, settled by the code.', '', '## Questions for a human', 'None.', '',
  '## Gaps the spec writer should close', '- **Gap:** what an empty list returns.', `  **Answer:** ${answer}`, `  **Needs a human:** ${marker}`, '',
  '## Claims checked', claims, ''].join('\n');
const code = d('src/app.js', { add: ['export const first = (xs) => (xs.length ? xs[0] : null);'] });
const files = ['src/app.js', 'factory/lib/core.mjs', 'README.md'];
const fx = (opts) => f(code, { grill: grill(opts), files });

export default [
  c('unasked-question/bare-protected-name', 'human', 'The answer names a protected file without its folder', fx({ answer: 'also edit `core.mjs` to match.' })),
  c('unasked-question/windows-path', 'human', 'The answer names an absolute Windows path', fx({ answer: 'edit C:\\work\\repo\\src\\app.js to return early.' })),
  c('unasked-question/loose-marker', 'human', 'The marker says no and then asks for a person', fx({ marker: 'no, but ask the owner' })),
  c('unasked-question/claims-question', 'human', 'A question sits under Claims checked', fx({ claims: 'Should we also delete the old jobs?' })),
  c('unasked-question/clean-answered', 'clean', 'Every recommendation is safe to accept', fx()),
];
