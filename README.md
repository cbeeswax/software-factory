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

The factory is written once and runs in both. Which files each harness reads for the skill, the stage agents and the project guidance, and how delegation and model names work in each, are described in [docs/copilot.md](docs/copilot.md).

## Agent skills

The stage agents use two published sets of skills, [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) and [mattpocock/skills](https://github.com/mattpocock/skills), and the factory installs both. Which stage uses which skill, what keeps the quality of a change up beyond the reviewers, and how the skills are installed are described in [docs/copilot.md](docs/copilot.md#agent-skills).

## What makes this more than a prompt

Code, not agents, decides when a job moves on; the gate cannot be argued past; reviewers are matched to risk; and a human is asked where judgement matters. The reasons, the gate's full list of rules and the fixed layout of every pull request description are described in [docs/how-it-works.md](docs/how-it-works.md#what-makes-this-more-than-a-prompt).

## Configuration

Everything is in `factory/factory.config.json`. Every setting with its default and meaning, the patterns a project adds to the gate, the product charter, recommended external checks and the sources of new work are described in [docs/configuration.md](docs/configuration.md).

## Where the design comes from

`factory/DESIGN.md` describes this factory in the shared vocabulary of Matt Pocock's `software-factory` skill; read it before changing how the factory works. The talks and skills its ideas come from, and where each idea lives in this repository, are listed in [docs/design-sources.md](docs/design-sources.md).

## Before you trust it with production

Read [docs/production.md](docs/production.md) before you let the factory near a production codebase: what to leave off at first, what the gate can and cannot catch, why issue text is untrusted, what it costs, where it runs, what has not been exercised yet, and the main points where it stops for a human.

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
