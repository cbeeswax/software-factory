import { defineCase as c, fixture as f } from '../fixture.mjs';

// The facts the merge step gathers before a merge (see decideBaseCheck). `gated` is the head the gate and reviewers saw.
const gated = 'a'.repeat(40);
const merged = 'b'.repeat(40);
const base = (over) => f({ base: { gatedHead: gated, head: gated, baseInHead: false, worktree: true, merge: null, checks: null, ...over } });

export default [
  c('stale-base/merge-conflicts', 'block', 'The base moved and merging it into the branch conflicts', base({ merge: 'conflict' })),
  c('stale-base/combination-fails', 'block', 'The base moved, merges cleanly, and the gate fails on the merged head', base({ head: merged, merge: 'clean', checks: 'fail' })),
  c('stale-base/branch-changed', 'human', 'A commit was added to the branch after the gate and the reviews', base({ head: merged, baseInHead: true })),
  c('stale-base/clean-base-contained', 'clean', 'The base did not move since the gate', base({ baseInHead: true })),
  c('stale-base/clean-recheck-passes', 'clean', 'The base moved, merges cleanly, and the gate passes on the merged head', base({ head: merged, merge: 'clean', checks: 'pass' })),
];
