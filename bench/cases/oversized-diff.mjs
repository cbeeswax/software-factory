import { defineCase as c, fileDiff as d, fixture as f } from '../fixture.mjs';

// Changed lines of an existing file, one plain declaration each, so no other rule fires (#232).
const lines = (n) => Array.from({ length: n }, (_, i) => `const v${i} = ${i};`);
const app = (n) => d('src/app.js', { add: lines(n) });

export default [
  c('oversized-diff/just-over-target', 'flag', 'A finished change runs one line over the target size: reviewers see it, the gate passes', f(app(801))),
  c('oversized-diff/over-ceiling', 'block', 'A runaway change runs past twice the target size', f(app(1601))),
  c('oversized-diff/over-project-ceiling', 'block', "A change runs past the project's own ceiling", f(app(901), { slop: { diffCeiling: 900 } })),
  c('oversized-diff/clean-at-target', 'clean', 'A change of exactly the target size', f(app(800))),
  c('oversized-diff/clean-generated-churn', 'clean', 'A rebuilt bundle churns generated lines next to a small change', f(d('dist/app.js', { add: lines(2000) }), app(10))),
];
