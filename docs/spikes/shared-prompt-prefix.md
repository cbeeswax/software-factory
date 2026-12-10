# Spike: can agents started together share a cached prompt prefix?

Issue #278, part of E8.9 (#156). This is a findings document, not a design: nothing in the factory changed. Every finding carries one label. **Measured** means it was computed from the factory's own usage records and the harness's usage fields (see `## Method and evidence`). **Documented** means a public page says it, and the page is linked. **Reasoned** means it follows from the two, but nobody has observed it.

## Answer in brief

1. Reviewers read about 80% of their input from the cache over a whole run, but that is each reviewer reading its own earlier turns. On its first message a reviewer started together with others almost never reads another reviewer's write: 11 of 159 did, and at most 5,264 tokens each.
2. A prefix is shared only if it is identical and the later request goes out after the first response has started. Today reviewers differ after about 5,300 tokens, and they start within half a second of each other. A common reviewer text started in two waves could share about 20,000 tokens, saving at most 0.15 USD per four-reviewer round. The extra orchestrator turn that makes the second wave costs about 0.05 USD.
3. Drop the shared-prefix goal and keep only the stable-first brief ordering. Reopen it if a harness can start parallel agents from one cached prefix, or if the numbers under Question 3 change.

## Question 1: what reviewers get from the cache today

### Per reviewer and per round

**Measured.** There are 231 attributed review runs from 51 jobs. Each row is one reviewer, one round and one model, so every run is counted once. The two first-message columns are the run's first assistant message. Run cache-read share is `cacheRead / (input + cacheRead + cacheWrite)` over the whole run, from the run's `job.json` usage record.

| Reviewer | Round | Model | Runs | First message cache read (sum) | First message cache write (median) | Run cache-read share (median) |
|---|---|---|---|---|---|---|
| architecture | 1 | claude-opus-5-5 | 4 | 5,264 | 20,108 | 0.90 |
| architecture | 1 | claude-sonnet-5-5 | 8 | 0 | 20,442 | 0.79 |
| architecture | 2 | claude-opus-5-5 | 1 | 0 | 20,414 | 0.85 |
| architecture | 2 | claude-sonnet-5-5 | 2 | 0 | 20,625 | 0.74 |
| code | 1 | claude-opus-5-5 | 4 | 0 | 20,191 | 0.92 |
| code | 1 | claude-sonnet-5-5 | 48 | 20,207 | 20,330 | 0.82 |
| code | 2 | claude-opus-5-5 | 1 | 0 | 20,491 | 0.86 |
| code | 2 | claude-sonnet-5-5 | 12 | 26,858 | 20,172 | 0.81 |
| code | 3 | claude-sonnet-5-5 | 4 | 20,255 | 20,177 | 0.78 |
| code | 4 | claude-sonnet-5-5 | 1 | 0 | 20,169 | 0.80 |
| doubt | 1 | claude-opus-5-5 | 4 | 5,264 | 20,107 | 0.93 |
| doubt | 2 | claude-opus-5-5 | 1 | 0 | 20,413 | 0.91 |
| performance | 1 | claude-sonnet-5-5 | 4 | 0 | 20,221 | 0.71 |
| performance | 2 | claude-sonnet-5-5 | 1 | 0 | 20,104 | 0.61 |
| performance | 3 | claude-sonnet-5-5 | 1 | 0 | 20,104 | 0.61 |
| privacy | 1 | claude-sonnet-5-5 | 16 | 11,838 | 20,490 | 0.72 |
| qa | 1 | claude-opus-5-5 | 4 | 0 | 20,011 | 0.93 |
| qa | 1 | claude-sonnet-5-5 | 43 | 30,517 | 20,286 | 0.83 |
| qa | 2 | claude-opus-5-5 | 1 | 0 | 20,311 | 0.87 |
| qa | 2 | claude-sonnet-5-5 | 7 | 6,424 | 20,004 | 0.82 |
| qa | 3 | claude-sonnet-5-5 | 3 | 0 | 20,004 | 0.81 |
| qa | 4 | claude-sonnet-5-5 | 1 | 0 | 19,989 | 0.81 |
| security | 1 | claude-opus-5-5 | 4 | 5,264 | 19,900 | 0.86 |
| security | 1 | claude-sonnet-5-5 | 40 | 15,792 | 20,204 | 0.73 |
| security | 2 | claude-opus-5-5 | 1 | 0 | 20,206 | 0.80 |
| security | 2 | claude-sonnet-5-5 | 7 | 6,319 | 19,899 | 0.71 |
| security | 3 | claude-sonnet-5-5 | 3 | 0 | 19,899 | 0.68 |
| security | 4 | claude-sonnet-5-5 | 1 | 0 | 19,884 | 0.68 |
| ui | 1 | claude-sonnet-5-5 | 2 | 0 | 20,464 | 0.79 |
| ux | 1 | claude-sonnet-5-5 | 2 | 0 | 20,265 | 0.80 |

Medians that end in .5 are rounded up. The row counts add up to 231.

**Measured.** Over the whole sample, the median run cache-read share is 0.80: 0.79 for the 206 sonnet runs and 0.90 for the 25 opus runs. The median first-message cache write is 20,227 tokens for sonnet and 20,110 for opus. The first message holds what the harness sends before the reviewer does anything: tool definitions, the system prompt with the agent file's body, the project guidance and the delegation message. The brief is read later, through a tool call.

**Measured.** The nine reviewer agent files are 1,934 to 3,116 bytes each, about 500 to 800 tokens. So almost all of a reviewer's 20,000-token first message is harness and project text that is the same for every reviewer. It still cannot be shared, because it comes after the agent's own text (Question 2).

### Per run, for five parallel batches

**Measured.** The start offset is measured from the first message of the earliest reviewer in the batch. A message's time is when the harness wrote it to the transcript, which is when the response came back, not when the request left.

| Job | Round | Reviewer | Start offset (s) | First message cache read | First message cache write | Run cache read | Run cache write |
|---|---|---|---|---|---|---|---|
| 151 | 1 | qa | 0.00 | 0 | 20,258 | 247,954 | 55,340 |
| 151 | 1 | code | 0.06 | 0 | 20,438 | 321,702 | 53,030 |
| 151 | 1 | privacy | 0.11 | 0 | 20,408 | 79,720 | 31,813 |
| 151 | 1 | security | 0.15 | 0 | 20,153 | 118,225 | 40,625 |
| 152 | 1 | code | 0.00 | 0 | 20,466 | 317,255 | 71,121 |
| 152 | 1 | qa | 0.07 | 0 | 20,286 | 442,595 | 48,060 |
| 152 | 1 | security | 0.24 | 0 | 20,181 | 183,499 | 42,079 |
| 152 | 1 | privacy | 0.28 | 0 | 20,436 | 118,654 | 40,960 |
| 152 | 1 | architecture | 0.33 | 0 | 20,389 | 385,017 | 66,871 |
| 180 | 1 | security | 0.00 | 0 | 19,884 | 75,968 | 28,975 |
| 180 | 1 | qa | 0.02 | 0 | 19,989 | 215,857 | 47,786 |
| 180 | 1 | performance | 0.05 | 0 | 20,018 | 77,235 | 41,060 |
| 180 | 1 | code | 0.19 | 0 | 20,169 | 130,461 | 51,641 |
| 211 | 1 | qa | 0.00 | 0 | 20,262 | 1,660,384 | 126,861 |
| 211 | 1 | code | 0.23 | 0 | 20,442 | 1,663,823 | 130,517 |
| 211 | 1 | doubt | 0.36 | 5,264 | 15,100 | 2,696,938 | 109,706 |
| 211 | 1 | security | 0.42 | 5,264 | 14,893 | 493,355 | 57,033 |
| 211 | 1 | architecture | 0.48 | 5,264 | 15,101 | 727,791 | 78,713 |
| 92 | 1 | qa | 0.00 | 0 | 19,986 | 340,790 | 47,927 |
| 92 | 1 | code | 0.06 | 0 | 20,166 | 168,847 | 53,341 |
| 92 | 1 | security | 1.06 | 5,264 | 14,617 | 117,000 | 31,344 |
| 92 | 1 | privacy | 1.21 | 5,264 | 14,872 | 86,835 | 28,913 |

Jobs 151, 152 and 180 are typical. Jobs 211 and 92 are two of the few batches where later reviewers did read something. Every run in job 211 used claude-opus-5-5; the other four batches used claude-sonnet-5-5.

### Does one reviewer's write become another's read?

**Measured, parallel batches.** A batch is the reviewers of one job and round whose first messages fall within 10 seconds of the batch's earliest one. The sample has 72 batches. 58 of them are parallel (two or more reviewers), and 56 of those have three or more. The largest offset inside a parallel batch is 5.0 s.

- 159 reviewers did not start first in their batch. Each of them had an earlier reviewer on the same model in its batch.
- 11 of the 159 had a first-message cache read above 0. 9 of them read exactly 5,264 tokens, in jobs 211, 91, 92 and 93. The other 2 read 6,604 and 6,319 tokens, in job 87 round 2. That batch's first reviewer also read 6,424 tokens on its first message, and round 1 of job 87 had run minutes earlier, so those reads may come from earlier runs rather than from the batch.
- Timing decides it. Of the 152 later reviewers whose first message came within 1 second of the batch's first, 5 read from the cache. Of the 7 that came more than 1 second later, 6 did.
- 148 of the 159 later reviewers, 93%, read nothing on their first message and wrote about 20,000 tokens, just as the first reviewer did.

**Measured, sequential control.** This covers every subagent run of any stage in the three harness sessions the sample comes from: 1,115 runs. 207 runs started more than 10 seconds and at most 5 minutes after an earlier run of the same agent type and model. All 207 read from the cache on their first message, with a median of 18,097 tokens. Seven of them were reviewers. Three of those read 19,989 to 20,255 tokens and wrote 0, which means the whole first message came from the cache. The other four read 6,319 to 6,604. There were also 242 runs with no run of their own type in the 5 minutes before but some other run on the same model 10 seconds to 5 minutes before. 203 of those read from the cache.

**Measured.** Cache reads after a run's first message are the run reading its own earlier turns. Each turn resends the conversation so far, and the previous turn wrote it to the cache. In the run of job 151's privacy reviewer, the second message read exactly the 20,408 tokens its first message wrote. That is why the run cache-read share is about 0.80 even though the first-message read is almost always 0. Those reads are not sharing between reviewers.

**Documented** ([prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)): "For concurrent requests, note that a cache entry only becomes available after the first response starts. If you need cache hits for parallel requests, wait for the first response before sending subsequent requests." This matches the measurement: reviewers that start within a second of each other each write their own copy.

**Reasoned.** Only 5,264 tokens are shared even when the timing allows it, which points to that being where the common part ends. The common part is the tool definitions (all nine reviewers have the same `tools` line) and the opening of the harness's system prompt. The agent's own text comes next, so the remaining 15,000 tokens differ from that point on.

## Question 2: prompt structures that could share a prefix

**Documented** ([prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)): the cached prefix covers "`tools`, `system`, and `messages` (in that order)". A hit needs "100 percent identical prompt segments". The cache lasts 5 minutes by default, measured from the start of the request that writes or reads it. The minimum cacheable length is 512 tokens for Claude Sonnet 5.5 and Claude Opus 5.5. Each breakpoint looks back at most 20 positions.

**Documented** ([about custom agents](https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-custom-agents)): in GitHub Copilot an agent profile "describes the agent's purpose, gives it instructions, and can restrict its available tools", and "Independent tasks can also run in parallel". The page does not say where the profile's text goes in the prompt, and it does not mention prompt caching or cache usage. The factory's Copilot agents are copies of the Claude Code files (`docs/copilot.md`).

**Measured** (agent frontmatter): eight reviewers declare `model: sonnet` and the doubt reviewer declares `model: opus`. All nine have the same `tools` line.

**Reasoned.** A cache is never shared across models: a request to one model cannot read an entry another model wrote. So the doubt reviewer can never share a prefix with the other eight when they run on sonnet. The prompt caching page does not say this outright, and the sample cannot test it. In the five batches where the doubt reviewer ran (jobs 191, 193, 211 twice, and 226), every other reviewer also ran on claude-opus-5-5, so the sample has no batch with mixed models.

The Saving column assumes four sonnet reviewers, so three of them read what the first one wrote. It uses `DEFAULT_CONFIG.pricing` in `factory/lib/core.mjs` for claude-sonnet-5-5: a 5-minute cache write costs 2.5 USD per million tokens and a cache read 0.1. The formula is `(reviewers - 1) x shared prefix tokens x (cacheWrite5m - cacheRead) / 1,000,000`, which here is `3 x S x 2.4 / 1,000,000`.

| Structure | First differing token in Claude Code | First differing token in Copilot | Can agents started together reuse it | Saving per review round | One agent per stage | No harness assumption | Agents recommend, code decides |
|---|---|---|---|---|---|---|---|
| Status quo: nine reviewer agents, delegated in one message | After about 5,264 tokens, where the agent's own system prompt begins (Measured) | Not documented (Documented: the page is silent) | Rarely: 11 of 159 later reviewers, and only when they started more than about 1 s late (Measured) | Up to 15,792 tokens and 0.038 USD if every later reviewer read the 5,264 (Measured); about 0 realised today | Fits | Fits | Fits |
| Status quo, started in two waves: one reviewer, then the rest a turn later | Same as status quo (Measured) | Not documented | Yes, for 5,264 tokens: 6 of 7 later reviewers that started more than 1 s late read them (Measured) | Up to 15,792 tokens and 0.038 USD, minus one extra orchestrator turn of about 0.047 USD, so a net loss (Measured, see Question 3) | Fits | Changes it: the instruction to wait relies on how Claude Code runs background agents | Fits |
| One common reviewer instruction text, with the lens given in the delegation message | At the delegation message, after about 20,227 tokens (Reasoned upper bound from the measured median first-message write) | Not documented | Only with a staggered start (Documented); a whole first message is reused by later runs with identical text (Measured: 3 reviewer re-runs read 19,989 to 20,255 and wrote 0) | Up to 60,681 tokens and 0.146 USD (Reasoned upper bound); about 0.10 USD net of the extra orchestrator turn | Changes it: nine reviewer agents become one, and the doubt reviewer still needs its own agent for opus | Changes it if started in two waves; fits if left in parallel, but then it saves about nothing | Fits |
| The brief inlined in the delegation message | Unchanged: the agent's system prompt comes before the delegation message (Reasoned) | Not documented | No more than the status quo (Reasoned) | 0 USD. Each reviewer writes the inlined brief to the cache once more (Reasoned) | Fits | Fits | Fits: code renders the brief either way |

**Reasoned.** Inlining the brief only moves the brief from a tool result into the first message. The first differing token stays where it is, because the agent's own text comes before both. It would help only together with the common instruction text, and then only the part of the brief that every lens shares.

## Question 3: recommendation

**Recommendation:** drop the shared-prefix goal from E8.9, and keep only the stable-first brief ordering.

- **Measured.** Today the factory gets close to nothing from sharing between reviewers: 148 of 159 later reviewers read 0 on their first message, and the rest read at most about 6,600 tokens.
- **Measured.** The cheapest change keeps the nine agents and starts the reviewers in two waves. It shares only 5,264 tokens, so at most 0.038 USD per four-reviewer round. The extra orchestrator turn needed for the second wave costs more than that. Over the 4,491 orchestrator messages in the sample sessions, the median message read 235,713 tokens from the cache, which on claude-opus-5-5 at 0.2 USD per million is about 0.047 USD per turn.
- **Reasoned.** The only option that pays merges the nine reviewers into one common text and starts them in two waves. Its saving is an upper bound of about 0.146 USD per round, or about 0.10 USD after the extra turn. That is about a sixth of a four-reviewer round, since the median sonnet review run cost 0.145 USD (Measured over 209 runs). To get it, the factory would change two of its rules: one agent per stage, because the reviewer set becomes one agent plus a separate opus agent for doubt, and no harness assumption, because waiting for the first response is Claude Code timing. It would also have no evidence for Copilot. That is too much change to the reviewer set for about 0.10 USD per round.
- **Reasoned.** The stable-first ordering is still worth having. It costs nothing, and the sequential control shows the cache does work across runs started one after another: 207 of 207 runs started within 5 minutes after an earlier run of the same type read from the cache. Stable text placed early in the brief is what later turns and later runs can reuse.

**What remains of E8.9:** order each brief so that the text that rarely changes comes first and the job-specific text last, so that one agent's later turns, and runs that follow one another, reuse it. No change to the reviewer set or to how reviewers are started.

**What would reopen the question:**

- A supported harness offers a way to start several agents from one cached prefix (a shared or forked prefix, or a launch that holds back the second wave until the first response starts). The prompt caching page or the harness documentation would say so.
- The orchestrator's context per turn falls well below about 190,000 tokens, where one extra opus turn costs less than the 0.038 USD the two-wave start saves with nine separate agents. The median today is 235,713.
- Reviewer first messages grow well beyond 20,000 tokens of common text, for example if project guidance or skill lists get longer. The saving grows with that number.
- Usage records from GitHub Copilot become available and show cached input. None exist today.

## Method and evidence

**Sample.** Every `factory/jobs/*/job.json` in the main checkout was read, 104 jobs in all. The sample keeps the `usage` records with `source: "transcript"` and `stage: "review"`, which gives 234 records from 52 jobs. All of these records were parsed from Claude Code transcripts. None comes from GitHub Copilot, and no Copilot usage records exist in the factory's job files. The review runs date from 2026-12-07 to 2026-12-10. The transcripts were written by Claude Code 2.1.337 and 2.1.339.

**Fields read.**

- From `job.json`: `usage` (each record's `stage`, `source`, `model`, `input`, `cacheRead`, `cacheWrite`, `cacheWrite1h` and `slice`, whose `session`, `agent` and `lastAt` locate the run) and `verdicts` (each verdict's `at`).
- From transcript lines, in the subagent transcripts and the three main-session transcripts: `type`, `timestamp`, `message.id`, `message.model`, `message.usage` and `version`. No message text was read.
- From the harness's per-agent meta file: `agentType` and `description`.

**Reading a run.** The script follows the rule `parseTranscriptUsage` uses: it keeps the last line of each message id, and it drops `<synthetic>` model lines and messages whose four token counts are all 0. A run's first message is the earliest kept assistant message on the record's model, and its time is that line's `timestamp`.

**Tying a run to a reviewer and a round.** The reviewer is the meta file's `agentType` without the `factory-reviewer-` prefix. The round is the round `R` whose `verdicts[R][reviewer].at` is the earliest verdict time at or after the run's `slice.lastAt`, so the run's last message comes before the verdict the orchestrator recorded for it.

**Counts.**

| Group | Records | Reason |
|---|---|---|
| Jobs read | 104 | every job folder with a readable `job.json` |
| Review usage records | 234 | `source: "transcript"`, `stage: "review"`, from 52 jobs |
| Runs whose transcript was still on disk | 234 | none missing; no record had `agent: null` (main session) |
| Runs attributed | 231 | from 51 jobs |
| Not attributed: not a reviewer agent | 3 | the meta file's `agentType` is `general-purpose`, so the reviewer cannot be named |
| Not attributed: no meta file | 0 | |
| Not attributed: no verdict at or after the last message | 0 | |

**Batches and controls.** Runs of one job and round were sorted by first-message time. A batch starts at the first run, and every run within 10 seconds of it joins that batch. The sequential control reads the meta file and first message of all 1,115 subagent runs in the three sessions that hold the sample, for every stage. A run counts when an earlier run of the same `agentType` and model had its first message more than 10 seconds and at most 5 minutes before. The 10-second floor leaves parallel starts out. The orchestrator figure is the median `cache_read_input_tokens` over the 4,491 kept assistant messages of the three main-session transcripts, all on claude-opus-5-5.

**Prices.** These come from `DEFAULT_CONFIG.pricing` in `factory/lib/core.mjs` (as of 2026-12-06). Costs follow `priceRecord`: 5-minute cache writes at `cacheWrite5m` and 1-hour writes at `cacheWrite1h`.

**Repeating it.** The analysis was a throwaway Node script, run read only from a scratch folder outside the repository. It is not committed (spec decision). To repeat it, read the fields above for the same `job.json` records, find each record's subagent transcript and meta file from `slice.session` and `slice.agent` in the harness's project folder, and apply the rules in this section. Job 151 is a quick check: its four round 1 reviewers started at about 18:28:28 on 2026-12-08, within 0.15 s of each other, and none read from the cache on its first message.

**Limits.** All numbers come from one machine, one account and three days. A transcript's `timestamp` is when a response was recorded, not when the request was sent, so the offsets show the order of the requests only approximately. The script did not look inside the harness's request to see where its cache breakpoints sit. The 5,264-token boundary was inferred from the reads (Reasoned).

## Measured, documented and reasoned

**Measured**

- The median run cache-read share is 0.80 over 231 review runs: 0.79 for sonnet and 0.90 for opus. The per-reviewer and per-round values are in the Question 1 table.
- The median first-message cache write is 20,227 tokens for sonnet and 20,110 for opus.
- The sample has 58 parallel batches. 159 reviewers did not start first, and 11 of them read from the cache on their first message: 9 read 5,264 tokens and 2 read 6,319 and 6,604.
- Of the later reviewers, 5 of 152 that started within 1 s of the first read from the cache, and 6 of 7 that started more than 1 s later did.
- In the sequential control, 207 of 207 runs read from the cache on their first message, with a median of 18,097 tokens. Three reviewer re-runs read their whole first message from the cache.
- Reads after the first message are a run reading its own earlier turns.
- The reviewer agent files are 1,934 to 3,116 bytes. Eight declare sonnet and doubt declares opus, and all nine have the same tools.
- The orchestrator reads a median of 235,713 tokens per message from the cache, which costs about 0.047 USD per turn on opus. The median sonnet review run cost 0.145 USD.
- No GitHub Copilot usage records exist. The sample has no batch with mixed models.

**Documented**

- The prefix order is tools, then system, then messages. A hit needs an identical prefix. The default lifetime is 5 minutes, and the minimum cacheable length is 512 tokens for Sonnet 5.5 and Opus 5.5: [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching).
- For concurrent requests, a cache entry becomes available only after the first response starts: [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching).
- A Copilot custom agent profile gives the agent instructions and tools, and subagents can run in parallel. The page says nothing about prompt order or caching: [about custom agents](https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-custom-agents).

**Reasoned**

- The 5,264 tokens shared across reviewer types are the tool definitions and the opening of the harness system prompt. The agent's own text starts after them.
- A cache is never shared across models, so the doubt reviewer on opus cannot share with sonnet reviewers.
- A common reviewer text would share up to about 20,227 tokens, worth up to 0.146 USD per four-reviewer round, or about 0.10 USD after the extra orchestrator turn.
- Inlining the brief in the delegation message does not move the first differing token.
- Every Copilot column in the Question 2 table rests on documentation that is silent, so nothing about Copilot caching is measured or documented.
- The recommendation and the thresholds that would reopen it.
