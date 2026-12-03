#!/usr/bin/env node
// Runs the benchmark, writes bench/SCORECARD.md and bench/scorecard.json, and holds them to bench/floor.json.
//   node bench/run.mjs [--check] [--verbose] [--advance-replay]
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, compareToFloor, mergeBase, readCommitted, renderFloor, replayHistory, runBench, staleProblems } from './bench.mjs';

const flags = new Set(process.argv.slice(2));
const committed = readCommitted(ROOT);
let { floor } = committed;
const fail = (...lines) => { for (const l of lines) console.log(l); process.exit(1); };

if (flags.has('--advance-replay')) {
  const sha = mergeBase(ROOT);
  if (!sha) fail('Cannot advance the replay: no base branch resolves (tried the configured base, main, origin/main).');
  const replay = replayHistory({ root: ROOT, through: sha });
  if (replay.skipped) fail(`Cannot advance the replay: ${replay.skipped}. Nothing changed.`);
  console.log(`Replay advanced ${floor.replayThrough.slice(0, 7)}..${sha.slice(0, 7)}: findings ${committed.replay?.findings ?? floor.replayFindingsMax} -> ${replay.findings}`);
  floor = { ...floor, replayThrough: sha, replayFindingsMax: replay.findings };
  writeFileSync(join(ROOT, 'bench', 'floor.json'), renderFloor(floor));
}

const run = await runBench({ root: ROOT, through: floor.replayThrough, committedReplay: committed.replay });
if (run.problems.length) fail(...run.problems);
if (run.skipped) console.log(`Replay skipped: ${run.skipped}; keeping the committed replay numbers.`);
if (flags.has('--verbose')) {
  for (const e of run.evaluated) console.log(`${e.id}  ${e.score}  ${e.error || e.signals.map((s) => `${s.probe}:${s.outcome}:${s.rule}`).join(' ')}`);
}
const problems = flags.has('--check') ? staleProblems(committed, run) : [];
if (!flags.has('--check')) {
  console.log(run.markdown);
  writeFileSync(join(ROOT, 'bench', 'SCORECARD.md'), run.markdown);
  writeFileSync(join(ROOT, 'bench', 'scorecard.json'), run.json);
}
problems.push(...compareToFloor(run.scorecard, floor));
if (problems.length) fail(...problems);
