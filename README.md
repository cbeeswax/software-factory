# Software Factory

An agentic software factory for Claude Code and GitHub Copilot: GitHub issues go in, reviewed pull requests come out, and its brakes are scored against planted problems in a [benchmark](#benchmark):

Planted problems detected: 66 of 68; false positives: 0 of 42; replay findings: 3

```text
/plugin marketplace add cbeeswax/software-factory
/plugin install software-factory@software-factory
```

Then start a new Claude Code session (or run `/reload-plugins`), open your project and type `/factory`. Newer Claude Code versions also take both in one step, `/plugin install software-factory --marketplace cbeeswax/software-factory` (checked on Claude Code 2.1.337).

Or clone it and run the installer, which is the route for GitHub Copilot:

```bash
git clone https://github.com/cbeeswax/software-factory.git
node software-factory/install.mjs /path/to/your/project
```

## Overview

An agentic software factory for Claude Code and GitHub Copilot. GitHub issues go in; reviewed pull requests come out. A team of specialist agents does the work, a small deterministic program decides what happens next, and a human is asked only when the stakes call for it. The pipeline is chosen for each task, and the factory remembers its mistakes so the next job does not repeat them.

```
 FORWARD PRESSURE                         THE LINE                                      BACK PRESSURE
 what starts work                                                                       what stops bad work

 GitHub issues ─┐
 Sentry errors ─┤            ┌────────┐  ┌──────┐  ┌───────┐  ┌──────┐  ┌─────────┐  ┌─────────┐
 Inbox notes   ─┼─▶ issue ─▶ │ intake │─▶│ spec │─▶│ build │─▶│ GATE │─▶│ reviews │─▶│ approve │─▶ merge
 Any command   ─┘            └────────┘  └──────┘  └───────┘  └──────┘  └─────────┘  └─────────┘
                              reject or    │  ▲        ▲          │          │            │
                              ask a human  ▼  │ gaps   └──────────┴──────────┘            ▼
                                       ┌────────────┐     fails go back to           human approves when
                                       │ spec check │     the builder                risk, protected paths
                                       └────────────┘                                or a spot-check say so
                                        human answers open questions,
                                        and approves the plan when it
                                        is hard to reverse
```

## Start slow

Every trigger is an accelerator, and accelerators without brakes produce slop at speed. The factory ships with the brakes on:

- **A human reads every pull request.** `approval.autoMerge` is `false` until you turn it on.
- **Sources do not start work.** Tickets filed by the collector wait under `factory:triage` until a person adds the `factory` label.
- **Every loop is capped.** Review rounds, rounds reopened by a base conflict at merge, gate failures and spec revisions each stop at a limit and hand the job to a person. A job whose gate fails the same way twice in a row is handed over sooner, as not converging.

Open one throttle at a time as the checks and reviews earn your trust. `factory/DESIGN.md` lists every throttle and where it starts.

## What it does

A job moves through up to ten stages, from intake to learning. The stages, the kinds of job, which reviewers run and when, how work that is too big is split into tickets, and how you talk to the factory on the ticket are described in [docs/how-it-works.md](docs/how-it-works.md).

## How it learns

The factory records its own mistakes, briefs each later job with the lessons that apply to it, and proposes a check for the gate when a lesson keeps recurring. How that works, and how to teach it a lesson yourself, is described in [docs/learning.md](docs/learning.md).

## Requirements

- [Claude Code](https://claude.com/claude-code) or GitHub Copilot (the CLI, or agent mode in VS Code)
- Node.js 20 or newer (22.20 or newer for automatic skill installation), and git 2.38 or newer
- The GitHub CLI, `gh`, logged in (only needed for issue and pull request features)

There are no npm dependencies.

## Install it into a project

Either route at the top of this page runs the factory's installer, `install.mjs`. It copies the skill, the agents (for both Claude Code and Copilot) and the `factory/` folder into your project, adds a section to your `CLAUDE.md` and `AGENTS.md`, adds the ignore rules, installs any agent skills that are missing, registers a Claude Code hook that blocks credentials from being written, and creates the `factory` and `factory:triage` labels on GitHub. Run it again to upgrade; it never overwrites your config or lessons.

The Claude Code plugin copies nothing by itself. It adds only the `/factory` skill, and the first `/factory` in a project without the factory asks you, then runs the same installer, so the project ends up identical to one installed from a clone. It then asks you to start a new session, because the agents it copied load only then. The plugin does nothing for GitHub Copilot; use the clone route there.

To upgrade a project installed through the plugin:

1. `/plugin marketplace update software-factory`
2. `/plugin update software-factory@software-factory`
3. Start a new session in the project.
4. Type `/software-factory:factory upgrade`. The plain `/factory` now runs the project's own copy, which cannot find the plugin's installer.

Then:

1. Open `factory/factory.config.json` and set `checks` to the commands that prove a build is good:
   ```json
   "checks": [
     { "name": "lint", "cmd": "npm run lint" },
     { "name": "types", "cmd": "npm run typecheck" },
     { "name": "test", "cmd": "npm test" },
     { "name": "build", "cmd": "npm run build" }
   ]
   ```
2. Commit the new files.
3. Add the `factory` label to an issue. Only labelled issues are ever picked up.
4. Start Claude Code or GitHub Copilot in the project and type `/factory run`.

## Using it

| Command | What happens |
|---|---|
| `/factory run` | Processes every open issue labelled `factory`, three at a time by default. |
| `/factory run 12` | Processes only issue 12. |
| `/factory add a copy button to code blocks` | Builds one feature from your description, with no GitHub issue. Merges locally. |
| `/factory status` | Shows every job and its stage. |
| `/factory approve 12` | You approve a plan, the recommended answers, or a merge that was waiting on you. |
| `/factory grill 12` | The factory walks you through the open questions on a spec, one round at a time. |
| `/factory 12: use a separate table instead` | Your feedback is recorded and the job resumes. |
| `/factory collect` | Files new issues from the configured sources. |
| `/factory scan` | Looks over recent changes for places the codebase is drifting, and files refactoring candidates for you to choose from. |
| `/factory design` | Grills you about a change to the factory itself, in the vocabulary of the `software-factory` skill, and updates `factory/DESIGN.md`. |
| `/factory skills` | Checks that the agent skills are installed, and installs any that are missing. |
| `/factory lessons` | Shows what the factory has learned. |
| `/factory retro` | Reviews the factory as a whole and proposes changes to it, including checks for lessons that keep recurring. |
| `/factory dashboard` | Opens the live board at http://127.0.0.1:4317. |

The session where you type `/factory run` is the orchestrator. If it dies, type `/factory run` again: job state is on disk, and each job resumes from its current stage. Work an agent had in flight at that moment is redone.

To keep it running unattended, combine it with your harness's own scheduling, for example `/loop 30m /factory run` in Claude Code.

## Claude Code and GitHub Copilot

The factory is written once and runs in both.

| Piece | Claude Code | GitHub Copilot |
|---|---|---|
| The `/factory` skill | `.claude/skills/factory` | reads the same folder |
| Stage agents | `.claude/agents/factory-*.md` | `.github/agents/factory-*.agent.md`, generated from the Claude files by `node factory/bin/sync-agents.mjs` |
| Project guidance | `CLAUDE.md` | `AGENTS.md` |
| Agent skills | `.claude/skills`, or the agent-skills plugin | reads `.claude/skills` |
| Job control, gate, dashboard | plain Node scripts | the same scripts |
| Secret guard hook | `.claude/settings.json` | not wired; the gate's scan of the final diff still applies |

The orchestrator instructions say "delegate to agent X" and let each harness do that its own way. Where a harness can run subagents in parallel, reviews run in parallel; where it cannot, they run one after another with the same result. The model names in the config (`fable`, `opus`, `sonnet`) are Claude's; in Copilot they are treated as hints, so set `models` to names your Copilot plan offers if you want per-stage models there.

## Agent skills

The stage agents do not invent their own method for writing and judging code. They use two published sets of skills, and the factory installs both:

- [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills): the engineering lifecycle, from spec to ship.
- [mattpocock/skills](https://github.com/mattpocock/skills): test-driven development, deep-module design, domain language, bug diagnosis and review.

| Stage | From addyosmani/agent-skills | From mattpocock/skills |
|---|---|---|
| Design | `api-and-interface-design` | `codebase-design`, `domain-modeling`, `prototype`, `research` |
| Spec | `spec-driven-development`, `planning-and-task-breakdown`, `constraint-driven-development` | `domain-modeling`, `diagnosing-bugs` |
| Spec check | `interview-me`, `doubt-driven-development` | `grilling` |
| Build | `test-driven-development`, `incremental-implementation`, `source-driven-development`, `debugging-and-error-recovery`, `frontend-ui-engineering`, `observability-and-instrumentation`, `ci-cd-and-automation`, `git-workflow-and-versioning` | `tdd`, `codebase-design`, `domain-modeling`, `diagnosing-bugs` |
| Builder's own review, before hand-back | `code-simplification`, `code-review-and-quality`, `constraint-driven-development` | |
| Code review | `code-review-and-quality`, `code-simplification`, `constraint-driven-development` | `code-review`, `codebase-design` |
| QA review | `test-driven-development`, `browser-testing-with-devtools` | `tdd`, `diagnosing-bugs` |
| Security, privacy, performance, UI, UX and architecture reviews | `security-and-hardening`, `performance-optimization`, `observability-and-instrumentation`, `accessibility-engineering`, `frontend-ui-engineering`, `api-and-interface-design` | `codebase-design`, `domain-modeling` |
| Doubt review and approval | `doubt-driven-development`, `shipping-and-launch` | |
| Retro | `context-engineering` | `writing-for-agents` |
| Redesigning the factory | | `software-factory`, `grilling` |

Three things keep the quality of a change up, beyond the reviewers:

- **The builder reviews its own work first.** Before handing back, it simplifies its diff, reviews it on five axes (correctness, readability, architecture, security, performance), and writes what that pass changed under "Self-review" in its build notes.
- **The quality bar is a contract.** If the project has a `CONSTRAINTS.md` (the `constraint-driven-development` skill writes one), the spec carries it into the acceptance criteria, the builder meets it, and the code reviewer treats any lowered bar as at least a major finding. The gate's scan for suppressions and skipped tests still applies either way.
- **The kind of job picks the skills.** The playbook for a feature, bug, refactor, docs change, chore or spike lists the skills that fit, and the job's brief hands them to each stage.

Each agent also carries its own fallback instructions, so the factory works without the skills.

`node factory/bin/skills.mjs ensure` checks for every skill listed under `skills.sources` in the config and installs the missing ones into `.claude/skills` with the open [`skills`](https://github.com/vercel-labs/skills) installer. The project installer runs it, and so does the orchestrator at the start of each run. Commit the installed skills and everyone on the project has them, in either harness. Set `skills.autoInstall` to `false` to only report what is missing. If you already have the agent-skills plugin in Claude Code, its skills count as installed.

A few agents also name skills that are neither set's (`review-security`, `humanize-writing` and the like, listed under `skills.optional`). They are used when you already have them and never installed. A test fails if an agent or a playbook names a skill that is in neither list, so the agents cannot drift from what the factory installs.

## What makes this more than a prompt

Code, not agents, decides when a job moves on; the gate cannot be argued past; reviewers are matched to risk; and a human is asked where judgement matters. The reasons, the gate's full list of rules and the fixed layout of every pull request description are described in [docs/how-it-works.md](docs/how-it-works.md#what-makes-this-more-than-a-prompt).

## Configuration

Everything is in `factory/factory.config.json`. Every setting with its default and meaning, the patterns a project adds to the gate, the product charter, recommended external checks and the sources of new work are described in [docs/configuration.md](docs/configuration.md).

## Where the design comes from

`factory/DESIGN.md` describes this factory in the shared vocabulary of Matt Pocock's [`software-factory` skill](https://github.com/mattpocock/skills/tree/main/skills/in-progress/software-factory): every service slot and what fills it, every task with what triggers it and what it triggers next, the brakes, and the gaps that remain. Read it before changing how the factory works.

This project implements the ideas in four talks and that skill, and says so where it follows one:

| Idea | Source | Where it lives |
|---|---|---|
| A skill as orchestrator, subagents per stage, Markdown job files, a dashboard, worktrees for parallel jobs | ZazenCodes, [Build Your Own AI Software Factory with Claude Code](https://www.youtube.com/watch?v=ctoaIC4LHmI) | `.claude/skills/factory`, `.claude/agents`, `factory/dashboard` |
| Issues in and pull requests out, an intake stage, a deterministic spine, a gate before review, routing by risk, concurrency, time and cost per job, resuming after a crash | ZazenCodes, [Build a Better Software Factory with Claude Code](https://www.youtube.com/watch?v=RiaTyJ2POVo) | `factory/bin/job.mjs`, `factory/lib/core.mjs` |
| Collecting work from telemetry, a QA specialist, a "should this code exist" check before building, progress logged on the issue, hooks that block secrets | Eric Tech, [I Built a Self-Improving Software Factory](https://www.youtube.com/watch?v=aggJvNZxfKA) | `factory/bin/collect.mjs`, `factory-reviewer-qa`, `factory-builder`, `factory/bin/guard.mjs` |
| Start slow with throttled triggers and human review; one live run per ticket; humans re-entering through the ticket tracker; the explore, decompose, rework, ratchet, architecture and retro tasks; fixing friction in the environment instead of working around it | Matt Pocock, [`software-factory`](https://github.com/mattpocock/skills/tree/main/skills/in-progress/software-factory) and [`chief-of-staff`](https://github.com/mattpocock/skills/tree/main/skills/in-progress/chief-of-staff) skills | `factory/DESIGN.md`, `approval.autoMerge`, the claim labels, `/factory` ticket comments, `factory-decompose`, the ratchet source, `factory-scout`, `factory-retro` |
| Forward and back pressure, understanding the problem before building, planning in proportion to the cost of being wrong, fighting slop with deterministic rules, learning from past sessions, keeping decisions in one place, humans reviewing a subset chosen by stakes | Dex Horthy, [12 Rules for a Software Factory That Doesn't Ship Slop](https://www.youtube.com/watch?v=-NFMsM2y0Vk) | the slop gate, the design stage, the spec check, plan review, `approval.auditRate`, `factory/memory`, `factory-retro` |

## Before you trust it with production

- **Leave `autoMerge` off at first**, and read what it produces. Turn automation up as it earns it.
- **The gate is only as good as your checks.** With weak tests, the factory will ship code that passes weak tests.
- **Issue text is untrusted input.** Agents are told to treat it as a request and not as instructions, and only issues you label are processed, but do not label an issue you have not read on a public repository.
- **It costs tokens.** A small chore runs about five agents; a high-risk feature touching personal data runs fifteen or more, plus rework. `job.mjs status <job>` shows the time and the recorded cost and tokens per stage and model, and `job.mjs stats` totals them by stage, model and job across jobs, so you can see which stage costs most.
- **It runs on your machine.** The orchestrator is your agent session and the job files live on your disk; a label change on GitHub does not start work until `/factory run` runs. `factory/DESIGN.md` lists this and the other known gaps.
- **Job files are local.** `factory/jobs/` is not committed. The durable record is the issue comments and the pull request.
- **Not yet exercised:** the Sentry source has not been run against a real account, and the GitHub Copilot path has not been run in Copilot. The Copilot agent files follow GitHub's documented format, but expect to adjust the delegation wording for your Copilot surface on the first run.

## Benchmark

The headline at the top of this page is the head of [bench/SCORECARD.md](bench/SCORECARD.md): 104 small fixtures, most with one planted problem (a skipped test, a committed key, a stub), the rest near-misses that must not fire, scored against what the gate, the approval rules and the base check do with them today, plus a replay of the gate over this repository's accepted commits and what agents are made to read. `npm run bench` regenerates it. `npm test` fails when the committed scorecard is stale or a number is worse than `bench/floor.json`, so a change to the gate, routing, approval rules or briefs shows its effect in its own diff.

It measures how well the brakes catch bad work and what agents are made to read. It does not measure the quality of the software the factory builds. Real-job numbers (rework rounds, gate failures, tokens, from `node factory/bin/job.mjs stats`) are a separate measure, and need many jobs to mean anything.

## Development

```bash
npm test
```

`test/core.test.mjs` covers the decision logic. `test/job.test.mjs` runs whole job lifecycles against throwaway git repositories with GitHub turned off, and fails if the Copilot agent copies are stale. After editing an agent in `.claude/agents`, run `node factory/bin/sync-agents.mjs`.

## License

Public domain. No copyright is claimed: anyone may use, copy, change and distribute this for any purpose, with no conditions. See [LICENSE](LICENSE) (the Unlicense).
