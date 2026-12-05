# Factory design

This factory, described in the shared language of the [`software-factory` skill](https://github.com/mattpocock/skills/tree/main/skills/in-progress/software-factory). Use these terms when discussing or changing it. To redesign or extend the factory, load that skill with `grilling` and work from this page (`/factory design`).

One term here is this factory's own. A **job** is one ticket's whole journey: the chain of runs that takes it from intake to merged. The skill has no word for that chain; it is not a task.

## Services: every slot filled

| Slot | Filled by | Notes |
|---|---|---|
| Ticket tracker | GitHub Issues | The human interface. Labels route work; comments carry the conversation. |
| Ticket sources | The collector (`factory/bin/collect.mjs`): Sentry, an inbox folder, any command, a ratchet list. Also people. | Sources file under `factory:triage`; a human promotes a ticket by adding `factory`. |
| Git host | GitHub | Branches, pull requests, merges. |
| Orchestrator | An agent session running the `/factory` skill, with `factory/bin/job.mjs` as its record of which runs are queued, in flight and finished. | The skill starts runs; the script decides which run is next. |
| Runner | A fresh subagent context in a git worktree on the orchestrator's machine. | Disposable in context and checkout, not in machine. See "Known gaps". |
| Observability platform | A deliberate none. | The job folder, the local dashboard and the ticket comments show enough. `job.mjs status <job>` shows one job's tokens per stage; `job.mjs stats` totals recorded tokens, and cost where `pricing` is set, by stage and by model across jobs. Both cover only the usage the orchestrator recorded. |

## Brakes

Every trigger is an accelerator. These are the brakes, and the factory starts with all three on.

- **Automated checks:** the gate. When the base moved since the build and merges cleanly, the gate first merges it into the job's branch, so the checks and the reviewers see the code that will merge; when it conflicts, the merge is undone and the job goes back to the builder as a gate failure (`decideGateBase` in `core.mjs`). The project's own checks, plus the scan for credentials, suppressed checks, skipped or deleted tests, oversized changes, and a missing pull request description. The suppression and skipped- or focused-test rules apply to code files only: Markdown and other prose files, picked by extension (`.md`, `.markdown`, `.rst`, `.adoc`; `PROSE_PATH` in `core.mjs`), are exempt, so documentation that names a marker passes, while credentials and the size and deletion rules are checked in every file. It also checks the builder's note: every acceptance criterion in the spec needs an item citing a committed file, or saying how it was verified by hand (`checkBuildNote` in `core.mjs`), and the gate file shows the evidence table to the reviewers. The gate file names the gated commit (`Gated commit:`, read before the checks run) and each check's exit code and node --test counts and failing tests (`renderCheck` in `core.mjs`); reviewers rely on it instead of re-running the suite only when it matches HEAD, by the allowlist in `factory/REVIEW_CONTRACT.md`. The README's "Recommended checks" section lists external tools a project can add to its own checks for what that scan does not cover.
- **Boundary probes (lesson L10):** a rule that lets a job skip a human, a reviewer or a stage must pass only the inputs its spec names. When the spec or the diff names one of `probes.anchors` (`ruleAnchors`), `spec-done` refuses until the spec's `## Boundary probes` section declares the allowed shapes and covers the missing, repeated, stray, zero, max, edge and one-past rows (`missingBoundaryProbes`), writing `probes-<n>.md`; `grill` refuses a spec check, and the gate fails a build note, without a `## Probes beyond the spec` row the spec's table lacks (`missingProbesBeyond`); a `clear` spec whose probes broke goes back to spec (`afterGrill`). The anchor list is hand-maintained.
  An anchor written `path:<file>` (`path:factory.config.json`) fires only on a changed path, never on text. Invisible characters are removed before any anchor is matched. A probe row is new only when its Input, compared by `probeKey` (NFKC, no invisible characters, backticks or emphasis marks, one space, lower case), has a letter or digit, is not a bare `TBD` or `<placeholder>`, and is not a spec Input. A table inside an HTML comment is not read, and a count placeholder typed as text is a problem.
- **The job's own rules and the spec rule:** the gate also runs the `checks` and `slop` limits of the branch's own `factory/factory.config.json` on top of main's, never instead (`jobRules`); every other key waits for the merge. A gate with no `spec.md`, or a spec with no acceptance criteria, stops for a human and points back to the spec writer (`checkSpecCriteria`).
- **The stall brake:** a failed gate's signature (`failureSignature` in `core.mjs`: failing test names, or a fingerprint of the check's output with positions, timings, paths and ids removed; blocking findings by rule and file; structural problems; a conflict's base) is kept in `job.gateSignatures`, and a failure that repeats the one before it goes to a human as not converging instead of back to the builder (`decideGateFailure`, which also holds the `maxGateFailures` cap). A passing gate and every human resume start the list fresh.
- **The pinned merge and the host:** the merge names `lastGate.head`, the commit the gate and every reviewer passed: `gh pr merge --match-head-commit`, or `git merge <sha>` locally. With a pull request, the host's view is read when the reviews pass and again right before merging (`decideHostMerge`); a closed, draft, conflicting, behind, blocked, queued or refused pull request waits in `host`, and `approve-human` retries the merge without re-running any stage.
- **The base check:** before every merge, by the factory or a human, the script asks whether the tip of the branch the job merges into is contained in the gated head. If not, it merges that tip into the job's branch and runs the whole gate again. Only a clean merge the script made, gated green, on the head the reviewers saw, merges without another review or approval; a conflict or a failed check goes back to the builder for another round, and a head that moved after review, building on the reviewed one, goes back to the gate as a new round with the full panel (a reset or force-push, or a used-up round cap, goes to a human). The rules are `decideBaseCheck` and `decideHeadPin` in `core.mjs`. A round sent back this way, after every reviewer passed, is reviewed only by `routing.conflictOnly` (default `code`) when the builder changed nothing outside the conflict blocks; any change beyond them brings back the full panel (`decidePanel`). The gate file says which panel the round got.
- **Automated review:** the reviewer runs. Each reads the diff cold, in its own context, against the ticket and the spec. A verdict is recorded only when the review file's heading states the same PASS or FAIL and its "What I checked" is not empty (`checkReview`), and it records the gated commit it reviewed. From round 2 on, no reviewer is dropped, but one with an earlier verdict reads only the delta since that commit, checking its old findings first and opening the whole diff where the delta touches code it passed (`decideReviewRanges`, decided once at the gate pass and written to `gate-N.md`). A reviewer new to the job, a rewritten history, a merge in the range, a git error or old job data gives the whole diff. Reviewers are routed at intake (`route()`), and routing is corrected at the gate: `decideReroute` maps the diff's paths to surfaces (`surfacePaths`) and adds, never removes, the surfaces and reviewers intake missed; the gate file's `## Re-route` says what was added and why, and `job.reroutes` keeps the record.
- **Human review:** `approval.autoMerge` is `false` by default, so a human reads every pull request. Even with it on, a job whose gate ran no checks goes to a human (`decideApproval`). What they catch becomes lessons, and lessons that recur become checks.
- **The product charter:** a project's durable intent files (`charter`: `PRODUCT.md`, `DESIGN.md`, `CONSTRAINTS.md`, `GLOSSARY.md`, `CONTEXT.md`, `docs/adr/**`, at the repository root, case-insensitive, `charterFiles`) are listed in every brief from the base branch as binding, and any change to one, a rename's old path included (`touchedPaths`), needs a human (`decideApproval`); so does a job whose changed files cannot be listed. The spec writer, builder, code and UI reviewers and approver are told to read the listed files, build or judge against them, and report a contradiction instead of making one silently.
- **Role briefs:** each stage reads a brief cut to its own skills and to the lessons for it and for everyone (`renderBriefs`: `brief-<role>.md` for intake, design, spec, grill, builder and reviewers), with the same facts, approach and charter as the full brief. The approver and decompose read the full `brief.md`.
- **The scorecard, a brake on the factory itself** (this repository only, `bench/`). A **case** is one fixture with at most one planted problem and the outcome a good factory should give; a **planted case** expects a response, a **clean case** is a near-miss that must not fire, and each belongs to a **class** (the kind of problem). The adapter asks eleven **probes** (gate, approval, base, pin, gate-base, panel, routing, evidence, spec, grill, stall) and records each response as a **signal**. The **scorecard** counts what was detected and what fired; the **replay** runs the gate's diff scan over accepted commits up to a pinned one; the **floor** holds the counts, and `npm test` fails when a number falls below it or the committed scorecard is stale.

Opening the throttle is a decision, made one setting at a time as the brakes earn trust:

| Throttle | Setting | Starts at |
|---|---|---|
| Merge without a human | `approval.autoMerge` | off |
| Human spot-checks once auto-merge is on | `approval.auditRate` | 1 in 5 |
| Tickets a source may file per collection | `collect.maxPerRun` | 5 |
| Sources queue work without a human | `collect.autoQueue` | off |
| Jobs in flight | `concurrency` | 3 |
| Retros on jobs that went cleanly | `memory.sampleCleanJobs` | 1 in 10 |

Every loop of runs is capped before it reaches a human: review rounds and failed base checks (`maxRounds`), gate failures (`maxGateFailures`, or the first failure that repeats the one before it), spec revisions (`maxSpecRounds`), and the factory accepting the spec check's recommended answers itself (`maxAutoAnswers`).

## Tasks

For each task: what triggers it, what it does and which services it reads and writes, what it triggers next, where a human re-enters, and what stops two runs doing the same work.

Two answers are the same for every task below, so they are given once:

- **What stops two runs doing the same work.** A ticket has at most one live job: the job script refuses a second, and marks the ticket `factory:running` in the tracker so another factory on another machine leaves it alone. Within a job, the script allows exactly one next run at each step and refuses commands out of order.
- **Where a human re-enters.** A run never waits for a human. It ends, the job is marked `needs-human` (and the ticket `factory:needs-human`), and the human's reply starts the next run. They reply in the orchestrator session, or on the ticket with a comment beginning `/factory`.

| Task | Trigger | Does | Reads / writes | Triggers next |
|---|---|---|---|---|
| **Explore** (`factory-intake`) | A ticket gets the `factory` label; or a task described to the orchestrator. | Checks the request against the codebase, classifies it, rates risk. Never pushes. | Reads the ticket. Writes its findings to the job and a comment on the ticket. | Decompose, design, or spec. Reject ends the job. A question ends it waiting for a human. |
| **Decompose** (`factory-decompose`) | Explore says the ticket is too big. | Splits it into tickets, each recording which tickets it depends on. | Writes new tickets to the tracker. | Nothing directly: the new tickets carry the `factory` label, and each is explored once the tickets it depends on are closed. |
| **Design** (`factory-design`) | Explore accepts work that is not low risk, or is expensive to reverse. | Works out how the change fits the system. | Writes to the job. | Spec. |
| **Spec** (`factory-spec`) | Explore or design finishes; or the spec check or a human sends it back. | Writes acceptance criteria and a plan, and Boundary probes for a rule that skips a human or a review. | Writes to the job. | Spec check; `spec-done` refuses while the Boundary probes check fails. |
| **Spec check** (`factory-grill`) | A spec is written. | Interrogates the spec for gaps. | Writes to the job. | Spec again (capped), implement, or ends waiting for a human's answers or plan approval. When no item in `grill-<n>.md` needs a human, the factory answers with the check's own recommendations and sends the job back to spec instead of waiting. `grill` refuses a check without a probe beyond the spec's table when the spec has Boundary probes or names a skip rule, and a `clear` spec whose probes fail goes back to spec. The answer is withheld unless the file keeps the template's exact grammar (an optional exact title, only blank lines under it, the five `##` headings each once, markers exactly `no`, no `?`, field label or fence under Verdict and Claims checked), and unless no answer or option names an absolute path, or a protected directory or file name in any case or markup. |
| **Implement** (`factory-builder`) | The spec is accepted. | Builds the ticket in a worktree, test-first, and writes the pull request description. | Writes commits to a branch. | The gate, which is code, not a run. A pass triggers automated review; a fail triggers rework. |
| **Automated review** (`factory-reviewer-*`) | The gate passes. | Each reviewer reads the diff cold from its own angle; from round 2, a returning reviewer reads the delta since its last verdict unless the history is rewritten or has a merge, which gives the whole diff. | Writes a verdict to the job; the round's result to the ticket. | All pass: opens the pull request, then approve. Any fail: rework. |
| **Rework** (`factory-builder`) | A failed gate or a failed automated review. | Fixes what was named, and pushes. | Writes commits to the branch. | The gate again. After the cap, ends waiting for a human. |
| **Approve** (`factory-approver`) | Every reviewer passed. | Recommends merge or escalate; code decides. Before merging, may merge the base into the branch and run the gate again (the base check). | Writes to the job, merges on the git host. | Merge, rework when the base check fails, or ends waiting for a human. |
| **Retro** (`factory-retro`) | A job finishes having made mistakes; or a clean merged job is sampled (1 in 10). | Finds the cause and records lessons. | Writes to the factory's memory in the repository. | Nothing. Lessons reach later runs through their briefs. |
| **Architecture** (`factory-scout`) | `/factory scan`, or a schedule. | Scans recent changes for refactoring candidates and files them as one note. | Writes one inbox note, which the collector files as a ticket. | Nothing. A human picks a candidate and labels it. |
| **Ratchet** (a ticket source plus implement) | A collection finds the exception list non-empty and no ratchet ticket open. | Files one ticket: take one file off the list and make it pass the stricter check. | Writes a ticket to the tracker. | Nothing directly: the ticket is triaged like any other. One small pull request at a time. |

## Ticket sources

For each: what stops it filing the same ticket twice.

| Source | Stops duplicates by |
|---|---|
| Sentry, command | Every filed ticket carries a `Factory-Source:` line with the problem's id; the collector searches for it before filing. If the ticket is closed and the problem is reported again, the collector reopens it instead of filing a new one. |
| Inbox | The same `Factory-Source:` line, and the note is moved to `done/` once filed. |
| Ratchet | Files nothing while a ratchet ticket for that check is open, and the path leaves the exception list when its fix merges. |
| Decompose | The job remembers each ticket as it files it, so a retry continues where it stopped. |

## Known gaps

Where this factory does not yet meet the skill's definition. These are the next things to design, with the skill and a grilling session.

- **The runner is not a disposable machine.** Runs execute on the orchestrator's machine, and the job folder (`factory/jobs/`) lives on that machine's disk. The skill requires that a run's only memory of earlier runs is the ticket tracker, the git host and the orchestrator. Today the ticket comments and the pull request hold the outcome of each run, but not enough to rebuild a job. Moving to a remote runner (a CI runner, a microVM) needs job state stored where a fresh machine can read it.
- **The orchestrator is a session, not a service.** Triggers are polled when someone runs `/factory run` (or a schedule does), not received as events. A label change on a ticket does not start a run by itself.
- **Runs share one identity.** The factory acts as whoever is logged in to `gh`. A dedicated bot identity would let automated review approve a pull request another identity authored, and would make agent comments distinguishable from a colleague's.
- **No fix task.** A run that fails inside the factory blocks its job for a human; nothing files the failure as a ticket.
- **Part of the gate is out of the benchmark's reach.** The gate's I/O half in `job.mjs` (an empty gate, and applying a re-route to the job and its files) cannot be scored by `bench/` until it takes the diff and lives in `core.mjs`. The routing decision itself is scored: the `routing` probe runs `decideReroute` on each fixture's diff.
- **The base check and the merge race.** Another job can merge between a job's base check and its own merge, so two green jobs can still land on a red base in that window. A merge queue or a lock would close it.
- **Gates on the git host are not set up.** Branch protection and required checks would make the brakes hold even if the factory misbehaved. That is a setting on the repository, outside this code.
