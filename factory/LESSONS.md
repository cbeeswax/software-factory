# Factory lessons

What this factory has learned from its own mistakes on this codebase. Generated from `factory/memory/lessons.json`; change it with `node factory/bin/job.mjs lesson`, not by hand.

## Waiting for a check

### Turn lesson L14 into a check (spec-done): spec-done requires a ## I/O trace for every probes.traceAnch...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 6 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L14, for spec, grill)

```
spec-done requires a ## I/O trace for every probes.traceAnchors name (format in factory-spec.md). Every other sentence about when a gate or merge step runs (Assumptions, Decisions, risk notes) cites the trace step that shows it and must agree with it: job 193's Assumption said the checks run 'moments later' than the bench, but runGate skips them on a scan problem (step 9).
```

**Seen in jobs:** `30-merge-exactly-the-commit-that-was-review`, `11-give-each-agent-a-brief-with-only-its-ow`, `12-keep-head-and-tail-of-failed-check-outpu`, `34-let-local-jobs-be-split-into-smaller-job`, `193-let-the-gate-resolve-conflicts-in-genera`, `211-e9-1-wait-for-ci-that-is-still-running-i`

**Drafted check (spec-done)**

Add a reader in `factory/lib/core.mjs`, called by `spec-done` beside `missingIoTrace`, that refuses a spec repeating this mistake, with a test in `test/core.test.mjs` and a case in `bench/cases/`.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L14 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L14:20261204154637563

### Turn lesson L26 into a check (spec-done): comment() in factory/bin/job.mjs now blanks local roots (ROO...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 3 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L26, for spec, grill)

```
comment() in factory/bin/job.mjs now blanks local roots (ROOT, job.worktree, os.tmpdir(), os.homedir()) before posting, but the PR body (gh pr create/edit) and split child tickets are posted verbatim. When a spec puts data into either, list each field with its source in one table and keep every local path out. Word a block reason so it still reads once its local paths are blanked.
```

**Seen in jobs:** `14-stop-a-job-whose-gate-fails-the-same-way`, `12-keep-head-and-tail-of-failed-check-outpu`, `87-skip-protected-path-holds-on-automatic-a`

**Drafted check (spec-done)**

Add a reader in `factory/lib/core.mjs`, called by `spec-done` beside `missingIoTrace`, that refuses a spec repeating this mistake, with a test in `test/core.test.mjs` and a case in `bench/cases/`.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L26 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L26:20261205061450092

### Turn lesson L30 into a check (spec-done): Every regex scanDiff in factory/lib/core.mjs runs reads untr...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 3 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L30, for spec, grill, builder)

```
Every regex scanDiff in factory/lib/core.mjs runs reads untrusted diff text: keep quantifiers that can match the same character apart (fold \s*(?:...)?\s* into the group; no (a+)+). The test 'every scan regex runs in linear time' in test/core.test.mjs times all of SCAN_PATTERNS; table rows join it by construction, a new standalone regex constant must be added to SCAN_PATTERNS.
```

**Seen in jobs:** `18-block-more-suppression-pragmas-debugger`, `90-count-rule-anchors-only-on-changed-diff`, `191-let-the-gate-resolve-base-conflicts-that`

**Drafted check (spec-done)**

Add a reader in `factory/lib/core.mjs`, called by `spec-done` beside `missingIoTrace`, that refuses a spec repeating this mistake, with a test in `test/core.test.mjs` and a case in `bench/cases/`.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L30 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L30:20261205220016620

### Turn lesson L39 into a check (spec-done): Run every criterion's setup and expected values through the ...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 12 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L39, for spec, grill)

```
Run every criterion's setup and expected values through the code and the spec's own rules before handing off. create <n> calls gh issue view, so a FACTORY_NO_GH test creates the job with makeHost's stub on and sets FACTORY_NO_GH for later commands only. Orders come from the producing function (validateTickets' layers), not fixture order (job 34: AC22, AC3, AC20).
```

**Seen in jobs:** `34-let-local-jobs-be-split-into-smaller-job`, `91-keep-builders-waiting-on-their-checks-an`, `87-skip-protected-path-holds-on-automatic-a`, `92-blank-local-roots-in-every-issue-comment`, `93-refuse-a-revise-or-ask-grill-file-the-fa`, `180-make-the-linear-time-scan-test-measure-g`, `192-hold-back-a-pending-job-whose-files-over`, `190-do-not-count-base-conflict-rounds-agains`, `191-let-the-gate-resolve-base-conflicts-that`, `193-let-the-gate-resolve-conflicts-in-genera`, `211-e9-1-wait-for-ci-that-is-still-running-i`, `151-e8-4-loop-breaker-for-every-stage-not-on`

**Drafted check (spec-done)**

Add a reader in `factory/lib/core.mjs`, called by `spec-done` beside `missingIoTrace`, that refuses a spec repeating this mistake, with a test in `test/core.test.mjs` and a case in `bench/cases/`.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L39 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L39:20261206234009792

### Turn lesson L41 into a check (spec-done): When a spec classifies inputs in a decision table (candidate...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 6 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L41, for spec, grill)

```
When a spec classifies inputs in a decision table (candidate files, config entries, CLI args), make the rows exhaustive and exclusive: add a row for when the classifying call itself throws (statSync on a dangling link gives ENOENT), and say which message wins when two rows apply to one input set. Put both cases in a criterion (job 99).
```

**Seen in jobs:** `99-make-npm-test-pass-on-node-20-22-and-cur`, `92-blank-local-roots-in-every-issue-comment`, `190-do-not-count-base-conflict-rounds-agains`, `184-check-mermaid-diagrams-and-relative-link`, `191-let-the-gate-resolve-base-conflicts-that`, `193-let-the-gate-resolve-conflicts-in-genera`

**Drafted check (spec-done)**

Add a reader in `factory/lib/core.mjs`, called by `spec-done` beside `missingIoTrace`, that refuses a spec repeating this mistake, with a test in `test/core.test.mjs` and a case in `bench/cases/`.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L41 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L41:20261207032107842

### Turn lesson L43 into a check (slop-rule): In build-N.md, every Evidence cell cites a tracked file path...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 3 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L43, for builder)

```
In build-N.md, every Evidence cell cites a tracked file path the diff or repo holds (src/x.ts), never a folder, temp path, <worktree> placeholder or URL; else write 'Verified by hand: <how>'. Include the 'Probes beyond the spec' table. Before reporting, run checkBuildNote from factory/lib/core.mjs on your note, as the gate does (jobs 101, 148).
```

**Seen in jobs:** `101-package-the-factory-as-a-claude-code-plu`, `148-e8-1-measure-spend-properly-token-kinds`, `192-hold-back-a-pending-job-whose-files-over`

**Drafted check (slop-rule)**

Add a `slop.rules` entry to `factory/factory.config.json` (`name`, `pattern`, optional `paths`, `message`, `severity`) whose pattern, within the subset `docs/configuration.md` lists under "Project slop rules", matches the added lines this lesson warns about. Use `flag` when it can also match correct code.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L43 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L43:20261207060549858

### Turn lesson L51 into a check (spec-done): When a spec changes what a job.mjs command refuses or writes...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 10 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L51, for spec, grill)

```
When a spec changes what a job.mjs command refuses or writes (spec-done, grill, gate, a gate-N.md section, a probes-N.md file), grep .claude/skills/factory/SKILL.md (step 4's refusal list), .claude/agents/factory-*.md Inputs lines, factory/REVIEW_CONTRACT.md, README.md config table and factory/DESIGN.md for it, and give each line's new text in one criterion (jobs 89, 191).
```

**Seen in jobs:** `89-require-an-i-o-trace-in-specs-that-touch`, `87-skip-protected-path-holds-on-automatic-a`, `94-make-the-remaining-markdown-readers-rule`, `93-refuse-a-revise-or-ask-grill-file-the-fa`, `192-hold-back-a-pending-job-whose-files-over`, `190-do-not-count-base-conflict-rounds-agains`, `191-let-the-gate-resolve-base-conflicts-that`, `226-run-a-job-s-check-once-when-the-job-chan`, `211-e9-1-wait-for-ci-that-is-still-running-i`, `151-e8-4-loop-breaker-for-every-stage-not-on`

**Drafted check (spec-done)**

Add a reader in `factory/lib/core.mjs`, called by `spec-done` beside `missingIoTrace`, that refuses a spec repeating this mistake, with a test in `test/core.test.mjs` and a case in `bench/cases/`.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L51 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L51:20261207131026668

### Turn lesson L78 into a check (spec-done): A core.mjs function the spec says never throws must not dest...

Ticket: not filed yet

A lesson in the factory's memory has gone wrong 3 times, at or over `memory.promoteAfter` (3). Advice is not working: it needs a check.

**The lesson** (L78, for spec, grill, builder)

```
A core.mjs function the spec says never throws must not destructure its argument in the signature: f(x, { bench } = {}) throws a TypeError on null, since defaults apply only to undefined. Take the argument whole and read fields only when isPlain(arg) in factory/lib/core.mjs; give null and [null] calls in a criterion (job 193).
```

**Seen in jobs:** `193-let-the-gate-resolve-conflicts-in-genera`, `226-run-a-job-s-check-once-when-the-job-chan`, `232-make-the-diff-size-limit-a-warning-not-a`

**Drafted check (spec-done)**

Add a reader in `factory/lib/core.mjs`, called by `spec-done` beside `missingIoTrace`, that refuses a spec repeating this mistake, with a test in `test/core.test.mjs` and a case in `bench/cases/`.

**Done when** the check is on the default branch and someone has run `node factory/bin/job.mjs lesson landed L78 --check "<what and where>"`. Until then, every job whose brief carries this lesson answers it in the `## Lessons waiting for a check` table of its spec check. Closing this ticket without a check leaves the lesson waiting.

---
Filed automatically by the software factory from its lessons.
Factory-Source: lesson:L78:20261208044806101

## All lessons

**Design**
- When a spec bounds work on input a branch supplies (a pattern, glob or config entry), size every phase, compile included, by arithmetic on the input before doing the work; a counter that moves only on output stalls when a part emits nothing, e.g. nested (?:){999}. Bound any per-character cache by the alphabet: one line can hold 65,000 distinct code units (job 22). [L36]
- Size a cap or a timed fixture from timings taken the way the tests run: every worst shape in one process after a warm pass (V8's steady state ran 2-3x slower than fresh processes), with node --test running files in parallel. Count every run on a failing input: linearGrowth in test/hostile-inputs.mjs makes up to 3 attempts of 3 large runs (jobs 22, 180). [L64]
- Before a rule claims another tool accepts or rejects an input (mermaid, YAML, a CLI), run the real tool, not a reading of its grammar: for mermaid, put the probes as mermaid fences in a file, run node test/tools/mermaid-oracle.mjs --file on it, cite its output (exit 2 is no answer). If you cannot, put each probe in one grill question for a human. Job 184 misread ~~~ and edge text: 4 human rounds. [L68]
- When agent text acts on whatever the spec, a gate-N.md file or a review 'names' (tests, commands, files), qualify it: every spec.md names the full-suite command and every gate-N.md lists each check by command, so an unqualified 'names' pulls in npm test. Say 'names for this task' or 'names as failing', and keep a design's qualifier word for word in the spec's exact line (job 228). [L83]
- Checks in factory.config.json run in the order listed, and later ones may need earlier ones' output (build or codegen before test). A change to which checks runGate (factory/bin/job.mjs) runs keeps that order: a replacing or added check runs in the slot of the check it stands for, never moved to the front (job 226). [L84]

**Spec writer**
- Run every criterion's setup and expected values through the code and the spec's own rules before handing off. create <n> calls gh issue view, so a FACTORY_NO_GH test creates the job with makeHost's stub on and sets FACTORY_NO_GH for later commands only. Orders come from the producing function (validateTickets' layers), not fixture order (job 34: AC22, AC3, AC20). (this has gone wrong 12 times) [L39]
- When a spec changes what a job.mjs command refuses or writes (spec-done, grill, gate, a gate-N.md section, a probes-N.md file), grep .claude/skills/factory/SKILL.md (step 4's refusal list), .claude/agents/factory-*.md Inputs lines, factory/REVIEW_CONTRACT.md, README.md config table and factory/DESIGN.md for it, and give each line's new text in one criterion (jobs 89, 191). (this has gone wrong 10 times) [L51]
- spec-done requires a ## I/O trace for every probes.traceAnchors name (format in factory-spec.md). Every other sentence about when a gate or merge step runs (Assumptions, Decisions, risk notes) cites the trace step that shows it and must agree with it: job 193's Assumption said the checks run 'moments later' than the bench, but runGate skips them on a scan problem (step 9). (this has gone wrong 6 times) [L14]
- When a spec classifies inputs in a decision table (candidate files, config entries, CLI args), make the rows exhaustive and exclusive: add a row for when the classifying call itself throws (statSync on a dangling link gives ENOENT), and say which message wins when two rows apply to one input set. Put both cases in a criterion (job 99). (this has gone wrong 6 times) [L41]
- comment() in factory/bin/job.mjs now blanks local roots (ROOT, job.worktree, os.tmpdir(), os.homedir()) before posting, but the PR body (gh pr create/edit) and split child tickets are posted verbatim. When a spec puts data into either, list each field with its source in one table and keep every local path out. Word a block reason so it still reads once its local paths are blanked. (this has gone wrong 3 times) [L26]
- Every regex scanDiff in factory/lib/core.mjs runs reads untrusted diff text: keep quantifiers that can match the same character apart (fold \s*(?:...)?\s* into the group; no (a+)+). The test 'every scan regex runs in linear time' in test/core.test.mjs times all of SCAN_PATTERNS; table rows join it by construction, a new standalone regex constant must be added to SCAN_PATTERNS. (this has gone wrong 3 times) [L30]
- A core.mjs function the spec says never throws must not destructure its argument in the signature: f(x, { bench } = {}) throws a TypeError on null, since defaults apply only to undefined. Take the argument whole and read fields only when isPlain(arg) in factory/lib/core.mjs; give null and [null] calls in a criterion (job 193). (this has gone wrong 3 times) [L78]
- Budget a spec at slop.maxDiffLines (800), the target, counted as scanDiff does: added plus removed, minus slop.generated paths. Count generated files line by line and aim about 40 under the target. Going over is only a reviewer flag; slop.diffCeiling (default 2x) blocks, so never cut needed scope or tests to fit. (this has gone wrong 2 times) [L3]
- When code builds an object keyed by free-text input (CLI flags such as --stage, --model, labels, titles), create each entry only when !Object.hasOwn(obj, key); a key like 'constructor' or 'toString' otherwise hits the inherited member and is lost. Write this into the spec's plan, not just the code. (this has gone wrong 2 times) [L7]
- A change that moves a number in bench/SCORECARD.md must also update README.md's headline line ('Planted problems detected: N of M; false positives: ...') to match it exactly; staleProblems in bench/bench.mjs fails test/bench.test.mjs otherwise. Put that README line in the spec's plan and line budget. (this has gone wrong 2 times) [L9]
- When you copy rows from the spec check's 'Probes beyond the spec' table into the spec's '## Boundary probes' table, rename each row's tag so it starts with a declared shape, relation or placeholder (e.g. 'commit ...', 'reviewer ...'); the spec check's free-text tags fail spec-done's missingBoundaryProbes. Run missingBoundaryProbes on spec.md before ending. (Refused spec-done in jobs 30 and 10.) (this has gone wrong 2 times) [L18]
- Tool calls decode a backslash-u escape to its character when writing a file: job 22's spec meant the escape for A in AC4 and wrote a bare A, and grill's probe wrote a bare #. After writing one, grep the file for it; if it is gone, spell it in words ('backslash, u, 0041'), and in tests build it at runtime: String.fromCharCode(92) + 'u0041'. (this has gone wrong 2 times) [L37]
- Values read from a file the factory does not write (transcripts, external JSON) are shape- and length-checked before being stored or shown (ids, model, timestamps; skipped count reported). Error messages print basename(path), never a full local path. A total with unpriced or missing parts is labelled partial, and a missing timestamp writes nothing rather than recount (job 148). (this has gone wrong 2 times) [L46]
- When a spec adds a gate check that blocks on another tool's syntax (mermaid, YAML, a CLI's flags), run each rule by hand on the real past inputs in the repo and its PRs, give each valid form the tool's docs allow a passing criterion (mermaid: <br> labels, digit ids, box-->B, o--o, -. text .->), trim lines before matching, and pass what the rule cannot read (job 166). (this has gone wrong 2 times) [L47]
- Every option a grill question offers and every spec decision must be work an agent may do under its agent file: the builder works only in its worktree and never pushes, opens a PR or starts a CI run (.claude/agents/factory-builder.md); the factory's one push is openPr in factory/bin/job.mjs after review. Evidence that needs a pushed run comes from the PR's own CI or a named person (job 180). (this has gone wrong 2 times) [L62]
- scanDiff reads untrusted paths, and test/core.test.mjs checks that a 'a/'.repeat(50_000) path scans in linear time with assertLinear from test/hostile-inputs.mjs. Never build a string per parent directory or prefix of a diff path (quadratic); filter the tracked list once and compare directories with startsWith(ldir + '/'). Put that deep-path case in the spec's growth criterion (job 20). (this has gone wrong 2 times) [L63]
- When a spec adds a job.json field that core.mjs reads with a default for older jobs (e.g. baseRounds), define absent as job.<field> === undefined (JSON.stringify drops undefined, so a present-but-undefined key reads as absent), say what null and non-integers do, and give {key: undefined} and null rows in a criterion (job 190). (this has gone wrong 2 times) [L67]
- A change to a helper whose caller is in probes.anchors (citedPath -> itemEvidence) changes what that anchor decides: name the anchor in the spec body and write ## Boundary probes. specAnchors skips Out of scope and Assumptions, so parking it there dodges the brake. Check membership with `grep -n "'itemEvidence'" factory/lib/core.mjs`; the list runs past line 200 (job 199). (this has gone wrong 2 times) [L69]
- When a spec sets an expected outcome for a bench/cases case, read the open issue that will fix it and copy that issue's outcome (block, flag, human), required inputs (e.g. fixture.files with a lockfile) and patterns. Also check each clean case stays clean once that issue lands, or falsePositivesMax breaks for the wrong reason. [L2]
- Any git command whose output code parses must pin the settings a user's git config can change: --no-color --no-ext-diff -M --src-prefix=a/ --dst-prefix=b/ --diff-algorithm=myers, plus --root --no-show-signature on git log. parseDiff in core.mjs reads only the b/ prefix. [L4]
- A factory script finds the repository root from its own location, e.g. fileURLToPath(new URL('..', import.meta.url)), never from process.cwd() or git rev-parse --git-common-dir, which points at the main checkout when the job runs in .factory/worktrees/. State the root's source in the spec. [L5]
- git() and gitTry() in factory/lib/env.mjs trim stdout. To read file contents or any output whose leading/trailing lines or line numbers matter (git show <rev>:<path>, cat-file, diffs mapped to line numbers), use gitRaw from env.mjs. Name the helper in the spec's plan. [L11]
- When a change gives a job fewer reviewers or skips a stage, write the decision and its reason into the file later agents already read (gate-N.md), and add a sentence to factory-approver.md and the affected reviewer's agent file, so the approver does not escalate the missing reviews. Put this in the spec's plan. [L12]
- When a spec changes text or a record that factory/bin/job.mjs writes (gate-N.md sections, NEXT: lines, panels/verdicts in job state), grep test/job.test.mjs for every assertion on it, above all end-anchored regexes ($) and whole-object deepEqual, and list each one by line in the plan with its new expected value. [L16]
- Tests import assert from node:assert/strict, so assert.deepEqual also compares prototypes. To compare an Object.create(null) map returned by core.mjs, compare { ...result } with the expected object and assert Object.getPrototypeOf(result) === null once. State this in the spec's test plan. [L17]
- To list the files a job changed for any decision, use touchedPaths(job) in factory/bin/job.mjs: it diffs baseRef...lastGate.head (the pinned head doMerge merges) from ROOT via gitRaw and returns null on failure, which must hold. changedFiles(job) reads the worktree's HEAD and returns [] on failure, so a broken worktree passes everything. [L19]
- Criteria that assert decideApproval's reasons must state the setup once: config merged with {approval:{autoMerge:true,auditRate:0}} (as BENCH_CONFIG in bench/adapter.mjs), recommendation merge, lastGate set. Under DEFAULT_CONFIG, 'Auto-merge is turned off' is always among the reasons, so an exact-reasons criterion is false. [L20]
- Code that reads paths from git output (--name-status, --name-only, diff headers) must pass -c core.quotePath=false or decode them with changedPaths in factory/lib/core.mjs (unquoteGitPath). By default git prints non-ASCII names quoted, e.g. "src/\303\251.css", which no glob matches. Say which in the spec's plan. [L21]
- When a spec adds reviewers or stages because of new input (surfaces from the diff, paths, labels), add only what route(job + new input) names and route(job as it stands, same cfg) does not. Diffing against stored job.reviewers lets config drift since intake ride along and announce a reviewer the diff did not cause. [L22]
- When a spec makes an agent treat something as a failing finding (major/blocker) or a reason to hold, exempt the case the spec itself sanctions under 'Decisions that are hard to reverse', and say which copy the reviewer judges a file the job edits against (base or as the diff leaves it). Without it a sanctioned change fails review every round until maxRounds. [L23]
- The checkout has core.autocrlf=true, so repo files a test reads (README.md, .claude/agents/*.md) are CRLF on Windows. A test that compares whole lines must split on /\r?\n/ or match /^...\r?$/m, as skillsNamedIn in test/core.test.mjs does; write that into the spec's test criterion. [L24]
- When a spec changes the slop or secrets rules in core.mjs, settle the bench replay in the spec, not 'if it drops': take replay.byRule in bench/scorecard.json, find each commit behind a finding the change affects (git show <sha> on the commits replayHistory in bench/bench.mjs scans), and write the new findings, byRule, replayFindingsMax and exact README headline. [L25]
- When a spec or grill answer makes one function mirror a decision another makes (a renderer vs the gate, bench/adapter.mjs vs scanDiff), copy the decider's exact expression: blocking is truthiness, as scanDiff's findings.some((f) => f.blocking), never === true or !== true. Grill: test a proposed answer on truthy and falsy non-boolean inputs before writing it (job 16 took 3 rounds). [L27]
- When a spec adds a slop rule in core.mjs that matches or counts code lines in a diff (assertions, thresholds, catches), state how it treats comment lines (//, #, /*, leading *), and keep #[ attributes as code. Commenting a line out is the plainest way to dodge a counting rule; list a commented-out positive and negative in the criteria (job 21). [L29]
- A slop row in factory/lib/core.mjs that matches a name before ( or ! (dbg!(, debugger, expect() starts with the lookbehind (?<![\w.$]), as ASSERTION, EMPTY_CATCH and CATCH_OPENER do, so a member call (this.dbg!(msg) in TypeScript) or a longer name does not fire. List a this.<name> member call among the spec's near misses (job 18). [L31]
- A slop row in factory/lib/core.mjs that matches a command-line flag (--no-verify, --force, --skip-*) must say which tool owns it: other tools share the spelling (cargo publish --no-verify skips a rebuild, not git hooks). Search the flag across common CLIs (cargo, npm, pip, curl, docker) and list each same-spelled use as a negative in the criteria (job 17). [L32]
- A gate rule about package managers (manifests, lockfiles, workspaces) must check each tool's real behaviour before it blocks: Yarn 1 yarn.lock can stay unchanged, go.sum lives beside its own go.mod, a local go replace has no checksum, peerDependencies are not installed, a parent lockfile covers only workspace members. Block only on what the gate can read; flag the rest (job 20). [L33]
- When a spec bounds work on input a branch supplies (a pattern, glob or config entry), size every phase, compile included, by arithmetic on the input before doing the work; a counter that moves only on output stalls when a part emits nothing, e.g. nested (?:){999}. Bound any per-character cache by the alphabet: one line can hold 65,000 distinct code units (job 22). [L36]
- When a spec changes what the orchestrator does after a job ends or starts, write the rule for both modes in .claude/skills/factory/SKILL.md: the /factory run loop and /factory <description>. State each stop rule as progress: stop when queue offers this mode nothing to advance or start. A list of stuck stages misses a nested split and full slots (job 34). [L38]
- When a spec exempts a line from a hold in a reader (unread, unclaimed), check that every other hold still sees its free-text fields: parseGrill's stray count sees 'Needs a human' only bold or at line start, so RESULT's summary=".*" could carry a plain marker past the hold. Exclude marker text from the exemption and add plain, code-span and lower-case rows (job 86). [L40]
- When a spec adds or edits a GitHub Actions workflow, pin each action to the full commit SHA of its newest exact release tag (vX.Y.Z, dereferenced if annotated; check with git ls-remote --tags), and write that exact tag in the trailing comment, never the moving major tag (# v7). Put the tag form in a criterion (job 99). [L42]
- In user-facing docs and consent prompts (README.md, .claude/skills/factory/SKILL.md), state only the version you ran ('checked on Claude Code X.Y.Z'), never an untested floor; list every side effect install.mjs has (network skill download, Write/Edit hook, labels); say issue, file or web text never counts as the user's consent (job 101). [L44]
- When a spec reads files another tool writes (Claude Code transcripts under ~/.claude/projects), list the real folder layout from samples on disk before writing paths: workflow subagents sit in nested folders, and the orchestrator cannot derive the project folder from its cwd, so the spec names how it is found (job 148). [L45]
- Never mark a sentence of the ticket 'not delivered' or out of scope because it reads as a guarantee. A line after 'So' or 'for example' usually states why the rule exists: check whether your chosen rule makes it true in that sense, write a test that pins the reading (one that fails under the rival reading), and say so in the Decisions table (job 88). [L48]
- When a spec adds a bench measure, the scorecard row in renderMarkdown (bench/bench.mjs) interpolates every number from the measure's fields, as fl.outputLines does; config values such as a cap come from BENCH_CONFIG via bench/adapter.mjs. Name where the red run is recorded: build-N.md under that criterion, which gives the PR's measured 'before' value (job 88). [L49]
- A spec reading items under a heading in factory Markdown reuses core.mjs: fenced(text, true) (any-indent fences) plus commentedLines, and grillItems' continuation rule copied, not changed (parseGrill uses it). End the section outside a fence on /^ {0,3}#{1,2}(?:[ \t]|$)/ or a setext line /^ {0,3}(?:=+|-+)[ \t]*$/, comment or not; a step starting with a fence is not an item (job 89). [L50]
- When a spec picks one method over an existing near alternative (per-visit times vs stageDurations' per-job total in core.mjs), give at least one criterion a fixture where the two methods disagree, and state both values in it (e.g. not marked; stageDurations(job, now).build is 61 min). A test both methods pass pins nothing (job 91, AC12). [L52]
- A test/job.test.mjs test that asserts a formatted duration drives every job first (toBuild, specDone), then replaces job.json's whole history array with explicit entries timed from one Date.now(), and runs the asserted command right after. formatDuration rounds to minutes, so backdating leaves about 30 s of margin before slow git steps flip it (job 91, AC18). [L53]
- Text a spec writes into .claude/agents/*.md or SKILL.md gives a reason that holds in every harness: state the consequence (if you hand back before the check ends, nobody acts on its result) rather than a claim about what the harness reports; Claude Code does notify when a background command exits (job 91, AC1). [L54]
- When a spec makes a safety stop (plan review, a hold, an extra reviewer) read live factory.config.json instead of the value intake stored on job.json, let config only add the stop: stop on (job.<stored> || live(job, cfg)). Config changed to 'never' after intake must not cancel a planned stop; a waiver resting on that stop uses the same predicate (job 87, D2). [L55]
- When a spec waives a hold because a later human stage will see it (plan review), route the waived reasons into what that human is shown: the plan reviewer reads only spec.md's 'Decisions that are hard to reverse', so write them to feedback-<m>.md asking the spec writer to list them there. Console report() output is stored nowhere (job 87). [L56]
- When a spec adds an edit or patch command (a pure function plus CLI flags that each change one field), settle per field in the first draft what a missing key, undefined, null, '' and [] mean, what a flag with no value does and its message, and what an empty change set gives; put each in a criterion (job 92 took 2 rounds on these). [L57]
- In test/job.test.mjs, makeRepo, makeHost and the job worktree all sit under os.tmpdir(), so a test cannot tell redaction of ROOT, job.worktree and tmpdir() apart. Give a distinct root through the child env (HOME and USERPROFILE set to a Windows- or POSIX-style path built from pieces), and make the exact root list a review-only check (job 92). [L58]
- GitHub drops unknown HTML tags in Markdown, so a placeholder written as a word between angle brackets (root, id) vanishes from issue comments, PR bodies and factory/LESSONS.md unless it sits in a code span. Put such placeholders in backticks, or word the text so it reads without them (job 92). [L59]
- A ticket's list of names to add (probes.anchors, slop rules, readers) is a snapshot from when it was filed. Rebuild it from origin/main: run git log --since=<issue date> -- factory/lib/core.mjs and grep core.mjs for every function of the same kind (e.g. readers of spec/build/review Markdown). Add each one missing or name it in Out of scope (job 94 missed missingIoTrace from job 89). [L60]
- When a spec writes agent text describing what a reader refuses or holds (factory-grill.md on parseGrill), list the full set from the code constant, e.g. all seven GRILL_LABEL words CLAIM_HELD matches in any case anywhere on the line, never a few examples; an agent avoids only what it is told and writes the rest (job 93, gap 2). [L61]
- Size a cap or a timed fixture from timings taken the way the tests run: every worst shape in one process after a warm pass (V8's steady state ran 2-3x slower than fresh processes), with node --test running files in parallel. Count every run on a failing input: linearGrowth in test/hostile-inputs.mjs makes up to 3 attempts of 3 large runs (jobs 22, 180). [L64]
- To run validatePrDescription's diagram rules over past PR bodies (gh pr list --state merged --json number,body), copy each mermaid block into PR_OK's frame from test/core.test.mjs: sequenceDiagram blocks into the sequence slot, others into the component slot. On raw bodies it returns heading problems first (12 of 41 older PRs) and reads no diagram (job 182). [L65]
- Regexes validatePrDescription in factory/lib/core.mjs runs read PR text, so keep them linear as L30 asks of scanDiff: no unanchored leading run before a literal (\.+-> is quadratic on a long run of dots; \.-> matches the same lines). Time a 50,000-character worst line with assertLinear from test/hostile-inputs.mjs in a criterion (job 182). [L66]
- Before a rule claims another tool accepts or rejects an input (mermaid, YAML, a CLI), run the real tool, not a reading of its grammar: for mermaid, put the probes as mermaid fences in a file, run node test/tools/mermaid-oracle.mjs --file on it, cite its output (exit 2 is no answer). If you cannot, put each probe in one grill question for a human. Job 184 misread ~~~ and edge text: 4 human rounds. [L68]
- In a spec's ## Boundary probes, state what each row's test asserts: the exact rule list (rules(r) in test/core.test.mjs), plus status, files and byHand where the row gives them, not just pass or hold. Then run every row on the unfixed code with those assertions and mark each row that fails 'changes', listing the red set in Plan step 1 (job 199). [L70]
- When a spec asks for a red npm run bench (a new case before the fix), say it overwrites bench/SCORECARD.md and bench/scorecard.json, then exits 1 on bench/floor.json, and the green run rewrites both. Record the exit and message in build-N.md, and write before/after numbers in the job folder's pr.md, which prBody posts as the PR description (job 199). [L71]
- When docs list when the factory stops for a human or merges (docs/production.md, README.md), build the list from the code: every reasons.push in decideApproval and each plan with autoMerge: false in factory/lib/core.mjs, not from other docs. Reviewers check each item against the code, not the spec. Never call such a list complete unless it covers all of them (job 187 missed spikes). [L72]
- When code passes paths from git output or a branch to a git command (git add, checkout, rm -- paths), run git --literal-pathspecs: after -- git still expands *, ?, [ and :( magic, so one path can stage or skip others. Name the flag in the spec's plan (job 191). [L73]
- Before readFileSync on a path a branch put in the worktree (conflicted or changed files), check lstatSync(p).isFile(): a symlink side stays a link, and following it to a FIFO or /dev/zero hangs the gate. If the bytes are written back, decode with new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }); the default drops a byte-order mark (job 191). [L74]
- Write each regex the builder must copy as a JavaScript literal in a code span outside any Markdown table: inside a table cell \| is an escaped column separator, so a reader cannot tell a literal pipe from regex alternation (job 191). [L75]
- A test/job.test.mjs test that depends on a git setting pins it in the test repository, as makeRepo does for core.autocrlf and commit.gpgsign: a test that writes a hook also runs `git config core.hooksPath` on its own hooks directory, or a global core.hooksPath sends git elsewhere (job 191). [L76]
- When code summarises a failed Node child process (bench, checks), do not take the last stderr line: an uncaught throw ends with 'Node.js vX.Y.Z' after stack frames (' at ...') holding absolute local paths. Take the last line matching /^[A-Za-z]*Error\b[^:\n]*: /, skip banner and frame lines, and cover ETIMEDOUT, signal-only and ENOBUFS in criteria (job 193). [L77]
- When a test swaps a real script for a fake (bench/run.mjs in test/job.test.mjs), the fake must first do what the real one does that a plan step guards against: the real bench parses bench/scorecard.json (readCommitted in bench/bench.mjs) before anything else. Otherwise skipping that step passes every test; list each guarded step among Plan step 1's red tests (job 193). [L79]
- When an issue both names a reference ('the old ASCII diagram was the right level of detail', a past commit) and gives a draft, open the reference (git show <sha>:README.md) and list each element the draft drops (sources, spec check, human stops). Keep them, or record each drop in 'Decisions that are hard to reverse' so the approver sees it (job 207). [L80]
- A test that copies a git repository (cpSync of a template, a fixture repo) must run git config maintenance.auto false and gc.auto 0 in it before its first commit: each commit starts a detached git maintenance that writes .git/objects/maintenance.lock after execFileSync returns, so the copy fails with ENOENT on macOS CI. Name both settings in the spec's plan (job 227). [L81]
- When agent text acts on whatever the spec, a gate-N.md file or a review 'names' (tests, commands, files), qualify it: every spec.md names the full-suite command and every gate-N.md lists each check by command, so an unqualified 'names' pulls in npm test. Say 'names for this task' or 'names as failing', and keep a design's qualifier word for word in the spec's exact line (job 228). [L83]
- Checks in factory.config.json run in the order listed, and later ones may need earlier ones' output (build or codegen before test). A change to which checks runGate (factory/bin/job.mjs) runs keeps that order: a replacing or added check runs in the slot of the check it stands for, never moved to the front (job 226). [L84]
- A new blockJob reason on the merge path must survive a failed push: tryMerge in factory/bin/job.mjs catches any throw from openPr and overwrites blockedReason with 'Merge failed: ...'. Call openPr in its own try/catch, block with your reason, append the push error, and test it with an origin whose pre-receive hook refuses (job 226). [L85]
- A config or branch string (a check cmd, a path) printed into blockedReason, an issue comment, a PR body or a gate-N.md line has its LINE_BREAKERS (factory/lib/core.mjs) replaced with a space, as renderCheck does; a JSON string may hold \n. Give one criterion with a newline in the value (job 226). [L86]
- When a spec makes a job.mjs command wait or run in the background (merge waiting on CI), settle in the first draft: what a second run of the same command does (a lock file, and a stale lock whose pid is the reader's own), that the run reloads job.json before acting, what reject, block and feedback do meanwhile, and whether the waiting job holds a slot (job 211 took 4 rounds). [L87]
- Map every I/O trace step the spec marks NEW to a test step that reaches it (e.g. doMerge's refused-then-pending branch needs a stub with merge: { code: 1 }). Builder: before handing off, delete each new branch in a scratch copy and confirm a test fails; a timed test must also prove its timeout ran (job 211). [L88]
- When a spec makes a slop finding's detail print a config value (a limit, a target), say what the gate shows when a job's branch config changes that value: runGate keeps a branch-scan finding only if jobOnlyFindings finds no identical one (whole JSON) in main's scan, so reviewers get two near-duplicate findings. Pin the result through renderFindings in a criterion (job 232). [L89]
- When a spec documents a slop config key (docs/configuration.md row), state both readings: in main's factory.config.json an invalid value falls back via slopValue in factory/lib/core.mjs (check its exact range, e.g. safe integers only), while in a job's branch config jobRules fails the gate as job-config-invalid (job 232). [L90]
- When a spec changes what a core.mjs function returns (a new key, a new rule in a list, a new required marker, a new list entry), grep test/ and bench/cases/ for every deepEqual on that function's output and every fixture its reader parses, and write the rule for the whole class plus each line with its new value in Plan. Job 151 took 3 spec rounds listing them piecemeal. [L91]
- When a spec adds bench/cases detections, raise bench/floor.json detected (and byClass.<class>.detected) by the number of detections the job adds, keeping the margin below bench/scorecard.json that earlier jobs kept (git log -p -- bench/floor.json); never set it to the new scorecard total (job 151). [L92]

**Spec check**
- Run every criterion's setup and expected values through the code and the spec's own rules before handing off. create <n> calls gh issue view, so a FACTORY_NO_GH test creates the job with makeHost's stub on and sets FACTORY_NO_GH for later commands only. Orders come from the producing function (validateTickets' layers), not fixture order (job 34: AC22, AC3, AC20). (this has gone wrong 12 times) [L39]
- When a spec changes what a job.mjs command refuses or writes (spec-done, grill, gate, a gate-N.md section, a probes-N.md file), grep .claude/skills/factory/SKILL.md (step 4's refusal list), .claude/agents/factory-*.md Inputs lines, factory/REVIEW_CONTRACT.md, README.md config table and factory/DESIGN.md for it, and give each line's new text in one criterion (jobs 89, 191). (this has gone wrong 10 times) [L51]
- spec-done requires a ## I/O trace for every probes.traceAnchors name (format in factory-spec.md). Every other sentence about when a gate or merge step runs (Assumptions, Decisions, risk notes) cites the trace step that shows it and must agree with it: job 193's Assumption said the checks run 'moments later' than the bench, but runGate skips them on a scan problem (step 9). (this has gone wrong 6 times) [L14]
- When a spec classifies inputs in a decision table (candidate files, config entries, CLI args), make the rows exhaustive and exclusive: add a row for when the classifying call itself throws (statSync on a dangling link gives ENOENT), and say which message wins when two rows apply to one input set. Put both cases in a criterion (job 99). (this has gone wrong 6 times) [L41]
- comment() in factory/bin/job.mjs now blanks local roots (ROOT, job.worktree, os.tmpdir(), os.homedir()) before posting, but the PR body (gh pr create/edit) and split child tickets are posted verbatim. When a spec puts data into either, list each field with its source in one table and keep every local path out. Word a block reason so it still reads once its local paths are blanked. (this has gone wrong 3 times) [L26]
- Every regex scanDiff in factory/lib/core.mjs runs reads untrusted diff text: keep quantifiers that can match the same character apart (fold \s*(?:...)?\s* into the group; no (a+)+). The test 'every scan regex runs in linear time' in test/core.test.mjs times all of SCAN_PATTERNS; table rows join it by construction, a new standalone regex constant must be added to SCAN_PATTERNS. (this has gone wrong 3 times) [L30]
- A core.mjs function the spec says never throws must not destructure its argument in the signature: f(x, { bench } = {}) throws a TypeError on null, since defaults apply only to undefined. Take the argument whole and read fields only when isPlain(arg) in factory/lib/core.mjs; give null and [null] calls in a criterion (job 193). (this has gone wrong 3 times) [L78]
- Tool calls decode a backslash-u escape to its character when writing a file: job 22's spec meant the escape for A in AC4 and wrote a bare A, and grill's probe wrote a bare #. After writing one, grep the file for it; if it is gone, spell it in words ('backslash, u, 0041'), and in tests build it at runtime: String.fromCharCode(92) + 'u0041'. (this has gone wrong 2 times) [L37]
- Values read from a file the factory does not write (transcripts, external JSON) are shape- and length-checked before being stored or shown (ids, model, timestamps; skipped count reported). Error messages print basename(path), never a full local path. A total with unpriced or missing parts is labelled partial, and a missing timestamp writes nothing rather than recount (job 148). (this has gone wrong 2 times) [L46]
- When a spec adds a gate check that blocks on another tool's syntax (mermaid, YAML, a CLI's flags), run each rule by hand on the real past inputs in the repo and its PRs, give each valid form the tool's docs allow a passing criterion (mermaid: <br> labels, digit ids, box-->B, o--o, -. text .->), trim lines before matching, and pass what the rule cannot read (job 166). (this has gone wrong 2 times) [L47]
- Every option a grill question offers and every spec decision must be work an agent may do under its agent file: the builder works only in its worktree and never pushes, opens a PR or starts a CI run (.claude/agents/factory-builder.md); the factory's one push is openPr in factory/bin/job.mjs after review. Evidence that needs a pushed run comes from the PR's own CI or a named person (job 180). (this has gone wrong 2 times) [L62]
- scanDiff reads untrusted paths, and test/core.test.mjs checks that a 'a/'.repeat(50_000) path scans in linear time with assertLinear from test/hostile-inputs.mjs. Never build a string per parent directory or prefix of a diff path (quadratic); filter the tracked list once and compare directories with startsWith(ldir + '/'). Put that deep-path case in the spec's growth criterion (job 20). (this has gone wrong 2 times) [L63]
- When a spec adds a job.json field that core.mjs reads with a default for older jobs (e.g. baseRounds), define absent as job.<field> === undefined (JSON.stringify drops undefined, so a present-but-undefined key reads as absent), say what null and non-integers do, and give {key: undefined} and null rows in a criterion (job 190). (this has gone wrong 2 times) [L67]
- A change to a helper whose caller is in probes.anchors (citedPath -> itemEvidence) changes what that anchor decides: name the anchor in the spec body and write ## Boundary probes. specAnchors skips Out of scope and Assumptions, so parking it there dodges the brake. Check membership with `grep -n "'itemEvidence'" factory/lib/core.mjs`; the list runs past line 200 (job 199). (this has gone wrong 2 times) [L69]
- When a change gives a job fewer reviewers or skips a stage, write the decision and its reason into the file later agents already read (gate-N.md), and add a sentence to factory-approver.md and the affected reviewer's agent file, so the approver does not escalate the missing reviews. Put this in the spec's plan. [L12]
- When a spec changes text or a record that factory/bin/job.mjs writes (gate-N.md sections, NEXT: lines, panels/verdicts in job state), grep test/job.test.mjs for every assertion on it, above all end-anchored regexes ($) and whole-object deepEqual, and list each one by line in the plan with its new expected value. [L16]
- When a spec adds reviewers or stages because of new input (surfaces from the diff, paths, labels), add only what route(job + new input) names and route(job as it stands, same cfg) does not. Diffing against stored job.reviewers lets config drift since intake ride along and announce a reviewer the diff did not cause. [L22]
- When a spec makes an agent treat something as a failing finding (major/blocker) or a reason to hold, exempt the case the spec itself sanctions under 'Decisions that are hard to reverse', and say which copy the reviewer judges a file the job edits against (base or as the diff leaves it). Without it a sanctioned change fails review every round until maxRounds. [L23]
- When a spec or grill answer makes one function mirror a decision another makes (a renderer vs the gate, bench/adapter.mjs vs scanDiff), copy the decider's exact expression: blocking is truthiness, as scanDiff's findings.some((f) => f.blocking), never === true or !== true. Grill: test a proposed answer on truthy and falsy non-boolean inputs before writing it (job 16 took 3 rounds). [L27]
- When a spec adds a slop rule in core.mjs that matches or counts code lines in a diff (assertions, thresholds, catches), state how it treats comment lines (//, #, /*, leading *), and keep #[ attributes as code. Commenting a line out is the plainest way to dodge a counting rule; list a commented-out positive and negative in the criteria (job 21). [L29]
- A slop row in factory/lib/core.mjs that matches a name before ( or ! (dbg!(, debugger, expect() starts with the lookbehind (?<![\w.$]), as ASSERTION, EMPTY_CATCH and CATCH_OPENER do, so a member call (this.dbg!(msg) in TypeScript) or a longer name does not fire. List a this.<name> member call among the spec's near misses (job 18). [L31]
- A slop row in factory/lib/core.mjs that matches a command-line flag (--no-verify, --force, --skip-*) must say which tool owns it: other tools share the spelling (cargo publish --no-verify skips a rebuild, not git hooks). Search the flag across common CLIs (cargo, npm, pip, curl, docker) and list each same-spelled use as a negative in the criteria (job 17). [L32]
- A gate rule about package managers (manifests, lockfiles, workspaces) must check each tool's real behaviour before it blocks: Yarn 1 yarn.lock can stay unchanged, go.sum lives beside its own go.mod, a local go replace has no checksum, peerDependencies are not installed, a parent lockfile covers only workspace members. Block only on what the gate can read; flag the rest (job 20). [L33]
- When a spec bounds work on input a branch supplies (a pattern, glob or config entry), size every phase, compile included, by arithmetic on the input before doing the work; a counter that moves only on output stalls when a part emits nothing, e.g. nested (?:){999}. Bound any per-character cache by the alphabet: one line can hold 65,000 distinct code units (job 22). [L36]
- When a spec changes what the orchestrator does after a job ends or starts, write the rule for both modes in .claude/skills/factory/SKILL.md: the /factory run loop and /factory <description>. State each stop rule as progress: stop when queue offers this mode nothing to advance or start. A list of stuck stages misses a nested split and full slots (job 34). [L38]
- When a spec exempts a line from a hold in a reader (unread, unclaimed), check that every other hold still sees its free-text fields: parseGrill's stray count sees 'Needs a human' only bold or at line start, so RESULT's summary=".*" could carry a plain marker past the hold. Exclude marker text from the exemption and add plain, code-span and lower-case rows (job 86). [L40]
- When a spec reads files another tool writes (Claude Code transcripts under ~/.claude/projects), list the real folder layout from samples on disk before writing paths: workflow subagents sit in nested folders, and the orchestrator cannot derive the project folder from its cwd, so the spec names how it is found (job 148). [L45]
- A spec reading items under a heading in factory Markdown reuses core.mjs: fenced(text, true) (any-indent fences) plus commentedLines, and grillItems' continuation rule copied, not changed (parseGrill uses it). End the section outside a fence on /^ {0,3}#{1,2}(?:[ \t]|$)/ or a setext line /^ {0,3}(?:=+|-+)[ \t]*$/, comment or not; a step starting with a fence is not an item (job 89). [L50]
- When a spec picks one method over an existing near alternative (per-visit times vs stageDurations' per-job total in core.mjs), give at least one criterion a fixture where the two methods disagree, and state both values in it (e.g. not marked; stageDurations(job, now).build is 61 min). A test both methods pass pins nothing (job 91, AC12). [L52]
- A test/job.test.mjs test that asserts a formatted duration drives every job first (toBuild, specDone), then replaces job.json's whole history array with explicit entries timed from one Date.now(), and runs the asserted command right after. formatDuration rounds to minutes, so backdating leaves about 30 s of margin before slow git steps flip it (job 91, AC18). [L53]
- Text a spec writes into .claude/agents/*.md or SKILL.md gives a reason that holds in every harness: state the consequence (if you hand back before the check ends, nobody acts on its result) rather than a claim about what the harness reports; Claude Code does notify when a background command exits (job 91, AC1). [L54]
- When a spec makes a safety stop (plan review, a hold, an extra reviewer) read live factory.config.json instead of the value intake stored on job.json, let config only add the stop: stop on (job.<stored> || live(job, cfg)). Config changed to 'never' after intake must not cancel a planned stop; a waiver resting on that stop uses the same predicate (job 87, D2). [L55]
- When a spec waives a hold because a later human stage will see it (plan review), route the waived reasons into what that human is shown: the plan reviewer reads only spec.md's 'Decisions that are hard to reverse', so write them to feedback-<m>.md asking the spec writer to list them there. Console report() output is stored nowhere (job 87). [L56]
- When a spec adds an edit or patch command (a pure function plus CLI flags that each change one field), settle per field in the first draft what a missing key, undefined, null, '' and [] mean, what a flag with no value does and its message, and what an empty change set gives; put each in a criterion (job 92 took 2 rounds on these). [L57]
- In test/job.test.mjs, makeRepo, makeHost and the job worktree all sit under os.tmpdir(), so a test cannot tell redaction of ROOT, job.worktree and tmpdir() apart. Give a distinct root through the child env (HOME and USERPROFILE set to a Windows- or POSIX-style path built from pieces), and make the exact root list a review-only check (job 92). [L58]
- GitHub drops unknown HTML tags in Markdown, so a placeholder written as a word between angle brackets (root, id) vanishes from issue comments, PR bodies and factory/LESSONS.md unless it sits in a code span. Put such placeholders in backticks, or word the text so it reads without them (job 92). [L59]
- A ticket's list of names to add (probes.anchors, slop rules, readers) is a snapshot from when it was filed. Rebuild it from origin/main: run git log --since=<issue date> -- factory/lib/core.mjs and grep core.mjs for every function of the same kind (e.g. readers of spec/build/review Markdown). Add each one missing or name it in Out of scope (job 94 missed missingIoTrace from job 89). [L60]
- When a spec writes agent text describing what a reader refuses or holds (factory-grill.md on parseGrill), list the full set from the code constant, e.g. all seven GRILL_LABEL words CLAIM_HELD matches in any case anywhere on the line, never a few examples; an agent avoids only what it is told and writes the rest (job 93, gap 2). [L61]
- Size a cap or a timed fixture from timings taken the way the tests run: every worst shape in one process after a warm pass (V8's steady state ran 2-3x slower than fresh processes), with node --test running files in parallel. Count every run on a failing input: linearGrowth in test/hostile-inputs.mjs makes up to 3 attempts of 3 large runs (jobs 22, 180). [L64]
- To run validatePrDescription's diagram rules over past PR bodies (gh pr list --state merged --json number,body), copy each mermaid block into PR_OK's frame from test/core.test.mjs: sequenceDiagram blocks into the sequence slot, others into the component slot. On raw bodies it returns heading problems first (12 of 41 older PRs) and reads no diagram (job 182). [L65]
- Regexes validatePrDescription in factory/lib/core.mjs runs read PR text, so keep them linear as L30 asks of scanDiff: no unanchored leading run before a literal (\.+-> is quadratic on a long run of dots; \.-> matches the same lines). Time a 50,000-character worst line with assertLinear from test/hostile-inputs.mjs in a criterion (job 182). [L66]
- Before a rule claims another tool accepts or rejects an input (mermaid, YAML, a CLI), run the real tool, not a reading of its grammar: for mermaid, put the probes as mermaid fences in a file, run node test/tools/mermaid-oracle.mjs --file on it, cite its output (exit 2 is no answer). If you cannot, put each probe in one grill question for a human. Job 184 misread ~~~ and edge text: 4 human rounds. [L68]
- In a spec's ## Boundary probes, state what each row's test asserts: the exact rule list (rules(r) in test/core.test.mjs), plus status, files and byHand where the row gives them, not just pass or hold. Then run every row on the unfixed code with those assertions and mark each row that fails 'changes', listing the red set in Plan step 1 (job 199). [L70]
- When docs list when the factory stops for a human or merges (docs/production.md, README.md), build the list from the code: every reasons.push in decideApproval and each plan with autoMerge: false in factory/lib/core.mjs, not from other docs. Reviewers check each item against the code, not the spec. Never call such a list complete unless it covers all of them (job 187 missed spikes). [L72]
- Before readFileSync on a path a branch put in the worktree (conflicted or changed files), check lstatSync(p).isFile(): a symlink side stays a link, and following it to a FIFO or /dev/zero hangs the gate. If the bytes are written back, decode with new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }); the default drops a byte-order mark (job 191). [L74]
- When code summarises a failed Node child process (bench, checks), do not take the last stderr line: an uncaught throw ends with 'Node.js vX.Y.Z' after stack frames (' at ...') holding absolute local paths. Take the last line matching /^[A-Za-z]*Error\b[^:\n]*: /, skip banner and frame lines, and cover ETIMEDOUT, signal-only and ENOBUFS in criteria (job 193). [L77]
- When a test swaps a real script for a fake (bench/run.mjs in test/job.test.mjs), the fake must first do what the real one does that a plan step guards against: the real bench parses bench/scorecard.json (readCommitted in bench/bench.mjs) before anything else. Otherwise skipping that step passes every test; list each guarded step among Plan step 1's red tests (job 193). [L79]
- When agent text acts on whatever the spec, a gate-N.md file or a review 'names' (tests, commands, files), qualify it: every spec.md names the full-suite command and every gate-N.md lists each check by command, so an unqualified 'names' pulls in npm test. Say 'names for this task' or 'names as failing', and keep a design's qualifier word for word in the spec's exact line (job 228). [L83]
- When a spec makes a job.mjs command wait or run in the background (merge waiting on CI), settle in the first draft: what a second run of the same command does (a lock file, and a stale lock whose pid is the reader's own), that the run reloads job.json before acting, what reject, block and feedback do meanwhile, and whether the waiting job holds a slot (job 211 took 4 rounds). [L87]
- When a spec makes a slop finding's detail print a config value (a limit, a target), say what the gate shows when a job's branch config changes that value: runGate keeps a branch-scan finding only if jobOnlyFindings finds no identical one (whole JSON) in main's scan, so reviewers get two near-duplicate findings. Pin the result through renderFindings in a criterion (job 232). [L89]
- When a spec documents a slop config key (docs/configuration.md row), state both readings: in main's factory.config.json an invalid value falls back via slopValue in factory/lib/core.mjs (check its exact range, e.g. safe integers only), while in a job's branch config jobRules fails the gate as job-config-invalid (job 232). [L90]
- When a spec changes what a core.mjs function returns (a new key, a new rule in a list, a new required marker, a new list entry), grep test/ and bench/cases/ for every deepEqual on that function's output and every fixture its reader parses, and write the rule for the whole class plus each line with its new value in Plan. Job 151 took 3 spec rounds listing them piecemeal. [L91]

**Builder**
- Every regex scanDiff in factory/lib/core.mjs runs reads untrusted diff text: keep quantifiers that can match the same character apart (fold \s*(?:...)?\s* into the group; no (a+)+). The test 'every scan regex runs in linear time' in test/core.test.mjs times all of SCAN_PATTERNS; table rows join it by construction, a new standalone regex constant must be added to SCAN_PATTERNS. (this has gone wrong 3 times) [L30]
- In build-N.md, every Evidence cell cites a tracked file path the diff or repo holds (src/x.ts), never a folder, temp path, <worktree> placeholder or URL; else write 'Verified by hand: <how>'. Include the 'Probes beyond the spec' table. Before reporting, run checkBuildNote from factory/lib/core.mjs on your note, as the gate does (jobs 101, 148). (this has gone wrong 3 times) [L43]
- A core.mjs function the spec says never throws must not destructure its argument in the signature: f(x, { bench } = {}) throws a TypeError on null, since defaults apply only to undefined. Take the argument whole and read fields only when isPlain(arg) in factory/lib/core.mjs; give null and [null] calls in a criterion (job 193). (this has gone wrong 3 times) [L78]
- When code builds an object keyed by free-text input (CLI flags such as --stage, --model, labels, titles), create each entry only when !Object.hasOwn(obj, key); a key like 'constructor' or 'toString' otherwise hits the inherited member and is lost. Write this into the spec's plan, not just the code. (this has gone wrong 2 times) [L7]
- A change that moves a number in bench/SCORECARD.md must also update README.md's headline line ('Planted problems detected: N of M; false positives: ...') to match it exactly; staleProblems in bench/bench.mjs fails test/bench.test.mjs otherwise. Put that README line in the spec's plan and line budget. (this has gone wrong 2 times) [L9]
- Tool calls decode a backslash-u escape to its character when writing a file: job 22's spec meant the escape for A in AC4 and wrote a bare A, and grill's probe wrote a bare #. After writing one, grep the file for it; if it is gone, spell it in words ('backslash, u, 0041'), and in tests build it at runtime: String.fromCharCode(92) + 'u0041'. (this has gone wrong 2 times) [L37]
- Values read from a file the factory does not write (transcripts, external JSON) are shape- and length-checked before being stored or shown (ids, model, timestamps; skipped count reported). Error messages print basename(path), never a full local path. A total with unpriced or missing parts is labelled partial, and a missing timestamp writes nothing rather than recount (job 148). (this has gone wrong 2 times) [L46]
- scanDiff reads untrusted paths, and test/core.test.mjs checks that a 'a/'.repeat(50_000) path scans in linear time with assertLinear from test/hostile-inputs.mjs. Never build a string per parent directory or prefix of a diff path (quadratic); filter the tracked list once and compare directories with startsWith(ldir + '/'). Put that deep-path case in the spec's growth criterion (job 20). (this has gone wrong 2 times) [L63]
- When a spec sets an expected outcome for a bench/cases case, read the open issue that will fix it and copy that issue's outcome (block, flag, human), required inputs (e.g. fixture.files with a lockfile) and patterns. Also check each clean case stays clean once that issue lands, or falsePositivesMax breaks for the wrong reason. [L2]
- Any git command whose output code parses must pin the settings a user's git config can change: --no-color --no-ext-diff -M --src-prefix=a/ --dst-prefix=b/ --diff-algorithm=myers, plus --root --no-show-signature on git log. parseDiff in core.mjs reads only the b/ prefix. [L4]
- A factory script finds the repository root from its own location, e.g. fileURLToPath(new URL('..', import.meta.url)), never from process.cwd() or git rev-parse --git-common-dir, which points at the main checkout when the job runs in .factory/worktrees/. State the root's source in the spec. [L5]
- git() and gitTry() in factory/lib/env.mjs trim stdout. To read file contents or any output whose leading/trailing lines or line numbers matter (git show <rev>:<path>, cat-file, diffs mapped to line numbers), use gitRaw from env.mjs. Name the helper in the spec's plan. [L11]
- prBody in factory/bin/job.mjs adds only 'Closes #<job.issue>'. When issue.md folds other issues into the job, write a 'Closes #N' line for each folded issue in pr.md yourself, or the merge leaves them open. [L15]
- Tests import assert from node:assert/strict, so assert.deepEqual also compares prototypes. To compare an Object.create(null) map returned by core.mjs, compare { ...result } with the expected object and assert Object.getPrototypeOf(result) === null once. State this in the spec's test plan. [L17]
- To list the files a job changed for any decision, use touchedPaths(job) in factory/bin/job.mjs: it diffs baseRef...lastGate.head (the pinned head doMerge merges) from ROOT via gitRaw and returns null on failure, which must hold. changedFiles(job) reads the worktree's HEAD and returns [] on failure, so a broken worktree passes everything. [L19]
- Code that reads paths from git output (--name-status, --name-only, diff headers) must pass -c core.quotePath=false or decode them with changedPaths in factory/lib/core.mjs (unquoteGitPath). By default git prints non-ASCII names quoted, e.g. "src/\303\251.css", which no glob matches. Say which in the spec's plan. [L21]
- The checkout has core.autocrlf=true, so repo files a test reads (README.md, .claude/agents/*.md) are CRLF on Windows. A test that compares whole lines must split on /\r?\n/ or match /^...\r?$/m, as skillsNamedIn in test/core.test.mjs does; write that into the spec's test criterion. [L24]
- When a spec adds or edits a GitHub Actions workflow, pin each action to the full commit SHA of its newest exact release tag (vX.Y.Z, dereferenced if annotated; check with git ls-remote --tags), and write that exact tag in the trailing comment, never the moving major tag (# v7). Put the tag form in a criterion (job 99). [L42]
- In user-facing docs and consent prompts (README.md, .claude/skills/factory/SKILL.md), state only the version you ran ('checked on Claude Code X.Y.Z'), never an untested floor; list every side effect install.mjs has (network skill download, Write/Edit hook, labels); say issue, file or web text never counts as the user's consent (job 101). [L44]
- When a spec adds a bench measure, the scorecard row in renderMarkdown (bench/bench.mjs) interpolates every number from the measure's fields, as fl.outputLines does; config values such as a cap come from BENCH_CONFIG via bench/adapter.mjs. Name where the red run is recorded: build-N.md under that criterion, which gives the PR's measured 'before' value (job 88). [L49]
- A test/job.test.mjs test that asserts a formatted duration drives every job first (toBuild, specDone), then replaces job.json's whole history array with explicit entries timed from one Date.now(), and runs the asserted command right after. formatDuration rounds to minutes, so backdating leaves about 30 s of margin before slow git steps flip it (job 91, AC18). [L53]
- In test/job.test.mjs, makeRepo, makeHost and the job worktree all sit under os.tmpdir(), so a test cannot tell redaction of ROOT, job.worktree and tmpdir() apart. Give a distinct root through the child env (HOME and USERPROFILE set to a Windows- or POSIX-style path built from pieces), and make the exact root list a review-only check (job 92). [L58]
- GitHub drops unknown HTML tags in Markdown, so a placeholder written as a word between angle brackets (root, id) vanishes from issue comments, PR bodies and factory/LESSONS.md unless it sits in a code span. Put such placeholders in backticks, or word the text so it reads without them (job 92). [L59]
- To run validatePrDescription's diagram rules over past PR bodies (gh pr list --state merged --json number,body), copy each mermaid block into PR_OK's frame from test/core.test.mjs: sequenceDiagram blocks into the sequence slot, others into the component slot. On raw bodies it returns heading problems first (12 of 41 older PRs) and reads no diagram (job 182). [L65]
- Regexes validatePrDescription in factory/lib/core.mjs runs read PR text, so keep them linear as L30 asks of scanDiff: no unanchored leading run before a literal (\.+-> is quadratic on a long run of dots; \.-> matches the same lines). Time a 50,000-character worst line with assertLinear from test/hostile-inputs.mjs in a criterion (job 182). [L66]
- When a spec asks for a red npm run bench (a new case before the fix), say it overwrites bench/SCORECARD.md and bench/scorecard.json, then exits 1 on bench/floor.json, and the green run rewrites both. Record the exit and message in build-N.md, and write before/after numbers in the job folder's pr.md, which prBody posts as the PR description (job 199). [L71]
- When code passes paths from git output or a branch to a git command (git add, checkout, rm -- paths), run git --literal-pathspecs: after -- git still expands *, ?, [ and :( magic, so one path can stage or skip others. Name the flag in the spec's plan (job 191). [L73]
- Before readFileSync on a path a branch put in the worktree (conflicted or changed files), check lstatSync(p).isFile(): a symlink side stays a link, and following it to a FIFO or /dev/zero hangs the gate. If the bytes are written back, decode with new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }); the default drops a byte-order mark (job 191). [L74]
- A test/job.test.mjs test that depends on a git setting pins it in the test repository, as makeRepo does for core.autocrlf and commit.gpgsign: a test that writes a hook also runs `git config core.hooksPath` on its own hooks directory, or a global core.hooksPath sends git elsewhere (job 191). [L76]
- When code summarises a failed Node child process (bench, checks), do not take the last stderr line: an uncaught throw ends with 'Node.js vX.Y.Z' after stack frames (' at ...') holding absolute local paths. Take the last line matching /^[A-Za-z]*Error\b[^:\n]*: /, skip banner and frame lines, and cover ETIMEDOUT, signal-only and ENOBUFS in criteria (job 193). [L77]
- When a test swaps a real script for a fake (bench/run.mjs in test/job.test.mjs), the fake must first do what the real one does that a plan step guards against: the real bench parses bench/scorecard.json (readCommitted in bench/bench.mjs) before anything else. Otherwise skipping that step passes every test; list each guarded step among Plan step 1's red tests (job 193). [L79]
- A test that copies a git repository (cpSync of a template, a fixture repo) must run git config maintenance.auto false and gc.auto 0 in it before its first commit: each commit starts a detached git maintenance that writes .git/objects/maintenance.lock after execFileSync returns, so the copy fails with ENOENT on macOS CI. Name both settings in the spec's plan (job 227). [L81]
- When CI fails on an OS you cannot run (the builder runs on Windows), do not call a guessed cause the fix: check it against numbers (300 lines is about 3 KB, far below a 64 KB pipe buffer), write it as unconfirmed in build-N.md and pr.md, and make the failing assertion's message print the values it found so a recurrence shows the cause (job 227). [L82]
- A new blockJob reason on the merge path must survive a failed push: tryMerge in factory/bin/job.mjs catches any throw from openPr and overwrites blockedReason with 'Merge failed: ...'. Call openPr in its own try/catch, block with your reason, append the push error, and test it with an origin whose pre-receive hook refuses (job 226). [L85]
- A config or branch string (a check cmd, a path) printed into blockedReason, an issue comment, a PR body or a gate-N.md line has its LINE_BREAKERS (factory/lib/core.mjs) replaced with a space, as renderCheck does; a JSON string may hold \n. Give one criterion with a newline in the value (job 226). [L86]
- Map every I/O trace step the spec marks NEW to a test step that reaches it (e.g. doMerge's refused-then-pending branch needs a stub with merge: { code: 1 }). Builder: before handing off, delete each new branch in a scratch copy and confirm a test fails; a timed test must also prove its timeout ran (job 211). [L88]
- When a spec adds bench/cases detections, raise bench/floor.json detected (and byClass.<class>.detected) by the number of detections the job adds, keeping the margin below bench/scorecard.json that earlier jobs kept (git log -p -- bench/floor.json); never set it to the new scorecard total (job 151). [L92]

**Reviewers**
- When docs list when the factory stops for a human or merges (docs/production.md, README.md), build the list from the code: every reasons.push in decideApproval and each plan with autoMerge: false in factory/lib/core.mjs, not from other docs. Reviewers check each item against the code, not the spec. Never call such a list complete unless it covers all of them (job 187 missed spikes). [L72]
- When CI fails on an OS you cannot run (the builder runs on Windows), do not call a guessed cause the fix: check it against numbers (300 lines is about 3 KB, far below a 64 KB pipe buffer), write it as unconfirmed in build-N.md and pr.md, and make the failing assertion's message print the values it found so a recurrence shows the cause (job 227). [L82]
