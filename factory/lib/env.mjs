// Everything that touches the outside world: the filesystem, git, gh, and shell commands.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_CONFIG,
  mergeConfig,
} from './core.mjs';

const here = dirname(fileURLToPath(import.meta.url));

// These scripts are also checked out inside every job worktree. Whichever copy runs, state must
// land in the main checkout, so resolve the root through git's common dir.
function findRoot() {
  if (process.env.FACTORY_ROOT) return resolve(process.env.FACTORY_ROOT);
  const guess = resolve(here, '../..');
  try {
    const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: guess, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return resolve(dirname(common));
  } catch {
    return guess;
  }
}

export const ROOT = findRoot();
export const FACTORY_DIR = join(ROOT, 'factory');
export const JOBS_DIR = join(FACTORY_DIR, 'jobs');
export const GH_ENABLED = !process.env.FACTORY_NO_GH;
export const MEMORY_DIR = join(FACTORY_DIR, 'memory');
const LESSONS_FILE = join(MEMORY_DIR, 'lessons.json');

/** The factory's memory. Committed to the repository, so it survives clones and is shared by the team. */
export function loadLessons() {
  return existsSync(LESSONS_FILE) ? JSON.parse(readFileSync(LESSONS_FILE, 'utf8')) : [];
}

export function saveLessons(lessons, rendered) {
  mkdirSync(MEMORY_DIR, { recursive: true });
  writeFileSync(LESSONS_FILE, `${JSON.stringify(lessons, null, 2)}\n`);
  writeFileSync(join(FACTORY_DIR, 'LESSONS.md'), rendered);
}

/** The factory's config as the main checkout has it, or as the checkout at `root` has it. */
export function loadConfig(root = ROOT) {
  const file = join(root, 'factory', 'factory.config.json');
  if (!existsSync(file)) return DEFAULT_CONFIG;
  return mergeConfig(DEFAULT_CONFIG, JSON.parse(readFileSync(file, 'utf8')));
}

/** The raw config file under `dir` (a job's worktree): `{ cfg: null, error: null }` when there is none. Never throws. */
export function readConfigAt(dir) {
  const file = join(dir, 'factory', 'factory.config.json');
  if (!existsSync(file)) return { cfg: null, error: null };
  try { return { cfg: JSON.parse(readFileSync(file, 'utf8')), error: null }; } catch (e) { return { cfg: null, error: `not valid JSON: ${e.message}` }; }
}

export function git(args, cwd = ROOT) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).trim();
}

export function gitTry(args, cwd = ROOT) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return { ok: r.status === 0, code: r.status, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}

/** Like gitTry, but stdout is left untouched: for output whose leading blank lines carry line numbers. */
export function gitRaw(args, cwd = ROOT) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return { ok: r.status === 0, code: r.status, out: r.stdout || '', err: (r.stderr || '').trim() };
}

/** Runs gh. `timeout` (ms, when a finite number above 0) kills it and throws, so ghTry returns ok: false. */
export function gh(args, { input, timeout } = {}) {
  if (!GH_ENABLED) throw new Error('GitHub is disabled (FACTORY_NO_GH is set)');
  // FACTORY_GH names a Node script that stands in for gh, so tests can play the host on every OS.
  const [cmd, pre] = process.env.FACTORY_GH ? [process.execPath, [process.env.FACTORY_GH]] : ['gh', []];
  const limit = Number.isFinite(timeout) && timeout > 0 ? { timeout } : {};
  return execFileSync(cmd, [...pre, ...args], { cwd: ROOT, encoding: 'utf8', input, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, ...limit }).trim();
}

export function ghTry(args, opts) {
  if (!GH_ENABLED) return { ok: false, out: '', err: 'GitHub disabled' };
  try { return { ok: true, out: gh(args, opts), err: '' }; } catch (e) { return { ok: false, out: '', err: String(e.stderr || e.message).trim() }; }
}

export function sh(cmd, cwd) {
  const started = Date.now();
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, CI: '1' } });
  return { code: r.status === null ? 1 : r.status, out: `${r.stdout || ''}${r.stderr || ''}`, ms: Date.now() - started };
}

/**
 * The worktree's tracked files and the sources spec-done reads from them: `{ files, sources }`, files every path
 * `git ls-files -z` lists, in git's order, sources `[{ path, text }]` for each path `pick(files)` returns that is a
 * regular file, read as UTF-8 (invalid bytes become U+FFFD). A link, a deleted path and a path that cannot be read are
 * skipped: following a link to a pipe could hang spec-done. A falsy or missing worktree gives `{ files: [], sources: [] }`.
 */
export function worktreeSources(worktree, pick) {
  if (!worktree || !existsSync(worktree)) return { files: [], sources: [] };
  return readTracked(worktree, pick, (file) => ({ text: readFileSync(file, 'utf8') }));
}

/**
 * The tracked files under `root` and the bytes of those `pick(files)` returns: `{ files, sources }`, sources
 * `[{ path, bytes }]`, bytes a Buffer. A path that is not a regular file, or cannot be read, is skipped.
 */
export function trackedFileBytes(root, pick) {
  return readTracked(root, pick, (file) => ({ bytes: readFileSync(file) }));
}

/** `git ls-files -z` under `root`, and `{ path, ...read(file) }` for each picked path that is a regular file and reads. */
function readTracked(root, pick, read) {
  const files = git(['ls-files', '-z'], root).split('\0').filter(Boolean);
  const sources = [];
  for (const path of pick(files)) {
    const file = join(root, path);
    try { if (lstatSync(file).isFile()) sources.push({ path, ...read(file) }); } catch { /* deleted or unreadable */ }
  }
  return { files, sources };
}

// The repo atlas (#319): a cache of the main checkout, in the folder install.mjs keeps out of git.
export const ATLAS_FILE = join(ROOT, '.factory', 'atlas.json');

/**
 * Writes the atlas text to ATLAS_FILE through a temp file named for this process, renamed into place: 'unchanged'
 * when the file already holds these bytes, else 'written'. On a failure the temp file is removed and the error thrown.
 */
export function saveAtlas(text) {
  const bytes = Buffer.from(text, 'utf8');
  try { if (lstatSync(ATLAS_FILE).isFile() && readFileSync(ATLAS_FILE).equals(bytes)) return 'unchanged'; } catch { /* missing or unreadable: write it */ }
  const tmp = `${ATLAS_FILE}.${process.pid}.tmp`;
  try {
    mkdirSync(dirname(ATLAS_FILE), { recursive: true });
    writeFileSync(tmp, bytes);
    renameSync(tmp, ATLAS_FILE);
  } catch (e) {
    try { unlinkSync(tmp); } catch { /* never written */ }
    throw e;
  }
  return 'written';
}

export function jobDir(id) { return join(JOBS_DIR, id); }

export function listJobs() {
  if (!existsSync(JOBS_DIR)) return [];
  return readdirSync(JOBS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(JOBS_DIR, d.name, 'job.json')))
    .map((d) => JSON.parse(readFileSync(join(JOBS_DIR, d.name, 'job.json'), 'utf8')))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** The name of every directory under factory/jobs, with or without a job.json: the ids already taken. */
export function listJobIds() {
  if (!existsSync(JOBS_DIR)) return [];
  return readdirSync(JOBS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
}

/** Accepts a full job id, or an issue number. Looks in `jobs` when the caller has already read the list. */
export function loadJob(ref, jobs = listJobs()) {
  const key = String(ref || '').replace(/^#/, '');
  const job = jobs.find((j) => j.id === key) || jobs.find((j) => String(j.issue) === key) || jobs.find((j) => j.id.startsWith(`${key}-`));
  if (!job) throw new Error(`No job matches "${ref}". Run: node factory/bin/job.mjs list`);
  return job;
}

export function saveJob(job) {
  job.updatedAt = new Date().toISOString();
  const dir = jobDir(job.id);
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, 'job.json.tmp');
  writeFileSync(tmp, `${JSON.stringify(job, null, 2)}\n`);
  renameSync(tmp, join(dir, 'job.json'));
  return job;
}

export function writeJobFile(job, name, content) {
  mkdirSync(jobDir(job.id), { recursive: true });
  writeFileSync(join(jobDir(job.id), name), content.endsWith('\n') ? content : `${content}\n`);
}

export function jobFiles(id) {
  const dir = jobDir(id);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
}
