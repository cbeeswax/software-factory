import { defineCase as c, fixture as f } from '../fixture.mjs';

// The gate's diff3 merge of a moved base conflicted, and it gathered each conflicted file (see decideGateBase).
// Markers are assembled at runtime so this file never looks like an unresolved merge.
const diff3 = (ours, base, theirs) => [`${'<'.repeat(7)} HEAD`, ...ours, `${'|'.repeat(7)} 1111111`, ...base, '='.repeat(7), ...theirs, `${'>'.repeat(7)} 2222222`];
const text = (lines) => `${lines.join('\n')}\n`;
const importOf = (from, block = diff3(['  beta,'], [], ['  charlie,'])) => ['import {', '  alpha,', ...block, '  delta,', `} from '${from}';`, ''];
const CODE = diff3(['export const x = beta;'], ['export const x = alpha;'], ['export const x = charlie;']);
const F = text([...importOf('./lib/core.mjs'), 'export const x = alpha;']);
const G = text([...diff3(["import { one, two } from './core.mjs';"], ["import { one } from './core.mjs';"], ["import { one, three } from './core.mjs';"]), '', 'run(one);']);
const REGULAR = { 1: '100644', 2: '100644', 3: '100644' };
const gate = (fileText, stages = REGULAR) => f({ gateBase: { baseInHead: false, dirty: false, ahead: 1, merge: 'conflict', conflicted: [{ path: 'app.mjs', stages, text: fileText }] } });

export default [
  c('stale-base/clean-gate-resolves-import-list', 'clean', 'At the gate, the base conflicts only where both sides added names to a core.mjs import list', gate(F)),
  c('stale-base/clean-gate-resolves-one-line-import', 'clean', 'At the gate, the base conflicts only where both sides added names to a one-line core.mjs import', gate(G)),
  c('stale-base/gate-conflict-in-code', 'block', 'At the gate, the base conflicts in a line of code, not in an import list', gate(text(['import {', '  alpha,', '  beta,', '} from \'./lib/core.mjs\';', '', ...CODE]))),
  c('stale-base/gate-conflict-mixed-file', 'block', 'At the gate, the base conflicts in a core.mjs import list and in a line of code of the same file', gate(text([...importOf('./lib/core.mjs'), ...CODE]))),
  c('stale-base/gate-conflict-other-module', 'block', 'At the gate, the base conflicts in an import list from a module other than core.mjs', gate(text([...importOf('./lib/env.mjs'), 'export const x = alpha;']))),
  c('stale-base/gate-conflict-name-removed', 'block', 'At the gate, one side removed a name the other kept, so a union would bring it back', gate(text([...importOf('./lib/core.mjs', diff3(['  beta,'], ['  gamma,'], ['  charlie,', '  gamma,'])), 'export const x = alpha;']))),
  c('stale-base/gate-conflict-modify-delete', 'block', 'At the gate, one side deleted the file the other changed', gate(F, { 1: '100644', 2: '100644' })),
];
