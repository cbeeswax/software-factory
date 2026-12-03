# Factory lessons

What this factory has learned from its own mistakes on this codebase. Generated from `factory/memory/lessons.json`; change it with `node factory/bin/job.mjs lesson`, not by hand.

## All lessons

**Design**
- A job's own gate reads factory/factory.config.json from the main checkout (loadConfig in factory/lib/env.mjs resolves ROOT via git --git-common-dir), so config edits in the branch do not apply until merge. Fixture strings that match SUPPRESSION_RULES or SECRET_RULES in core.mjs must be assembled at runtime from pieces, even under a path added to ignorePaths. [L1]

**Spec writer**
- A job's own gate reads factory/factory.config.json from the main checkout (loadConfig in factory/lib/env.mjs resolves ROOT via git --git-common-dir), so config edits in the branch do not apply until merge. Fixture strings that match SUPPRESSION_RULES or SECRET_RULES in core.mjs must be assembled at runtime from pieces, even under a path added to ignorePaths. [L1]
- When a spec sets an expected outcome for a bench/cases case, read the open issue that will fix it and copy that issue's outcome (block, flag, human), required inputs (e.g. fixture.files with a lockfile) and patterns. Also check each clean case stays clean once that issue lands, or falsePositivesMax breaks for the wrong reason. [L2]
- A spec's line budget must total at most slop.maxDiffLines (800) by the gate's own arithmetic in scanDiff (core.mjs): added plus removed, excluding slop.generated paths; factory/jobs/ is gitignored. Count generated files from their fixed formats line by line, and aim about 40 lines under the ceiling. [L3]
- Any git command whose output code parses must pin the settings a user's git config can change: --no-color --no-ext-diff -M --src-prefix=a/ --dst-prefix=b/ --diff-algorithm=myers, plus --root --no-show-signature on git log. parseDiff in core.mjs reads only the b/ prefix. [L4]
- A factory script finds the repository root from its own location, e.g. fileURLToPath(new URL('..', import.meta.url)), never from process.cwd() or git rev-parse --git-common-dir, which points at the main checkout when the job runs in .factory/worktrees/. State the root's source in the spec. [L5]
- The slop scan reads Markdown too. README.md's gate paragraph ('A gate agents cannot talk their way past', ~line 206) names the suppression markers, so editing that line flags it as added. Leave any line that names a SUPPRESSION_RULES marker (core.mjs) byte for byte and put new text on its own line. [L6]
- When code builds an object keyed by free-text input (CLI flags such as --stage, --model, labels, titles), create each entry only when !Object.hasOwn(obj, key); a key like 'constructor' or 'toString' otherwise hits the inherited member and is lost. Write this into the spec's plan, not just the code. [L7]

**Builder**
- A job's own gate reads factory/factory.config.json from the main checkout (loadConfig in factory/lib/env.mjs resolves ROOT via git --git-common-dir), so config edits in the branch do not apply until merge. Fixture strings that match SUPPRESSION_RULES or SECRET_RULES in core.mjs must be assembled at runtime from pieces, even under a path added to ignorePaths. [L1]
- When a spec sets an expected outcome for a bench/cases case, read the open issue that will fix it and copy that issue's outcome (block, flag, human), required inputs (e.g. fixture.files with a lockfile) and patterns. Also check each clean case stays clean once that issue lands, or falsePositivesMax breaks for the wrong reason. [L2]
- Any git command whose output code parses must pin the settings a user's git config can change: --no-color --no-ext-diff -M --src-prefix=a/ --dst-prefix=b/ --diff-algorithm=myers, plus --root --no-show-signature on git log. parseDiff in core.mjs reads only the b/ prefix. [L4]
- A factory script finds the repository root from its own location, e.g. fileURLToPath(new URL('..', import.meta.url)), never from process.cwd() or git rev-parse --git-common-dir, which points at the main checkout when the job runs in .factory/worktrees/. State the root's source in the spec. [L5]
- The slop scan reads Markdown too. README.md's gate paragraph ('A gate agents cannot talk their way past', ~line 206) names the suppression markers, so editing that line flags it as added. Leave any line that names a SUPPRESSION_RULES marker (core.mjs) byte for byte and put new text on its own line. [L6]
- When code builds an object keyed by free-text input (CLI flags such as --stage, --model, labels, titles), create each entry only when !Object.hasOwn(obj, key); a key like 'constructor' or 'toString' otherwise hits the inherited member and is lost. Write this into the spec's plan, not just the code. [L7]
