// `npm test`: runs every top-level test/*.test.mjs file through one `node --test` call. Naming each file works on
// every supported Node: Node 20 cannot take a glob, and Node 21 to 24 load a directory argument as a module.
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// Plain ASCII only: Node 21+ reads glob characters such as [ ] * ? in a file argument as a pattern.
const VALID_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*\.test\.mjs$/;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

let entries;
try {
  entries = readdirSync(join(root, 'test'));
} catch (err) {
  fail(`Cannot read test/: ${err.code}.`);
}

const candidates = entries.filter((name) => name.toLowerCase().endsWith('.test.mjs')).sort();
const invalid = candidates.filter((name) => !VALID_NAME.test(name) || !isFile(join(root, 'test', name)));
if (invalid.length) {
  fail(invalid.map((name) => `Cannot run test/${name}: a test file must be a file whose name holds only ASCII letters, digits, '.', '_' and '-', starts with a letter or digit, and ends in .test.mjs.`).join('\n'));
}
if (!candidates.length) fail('No test files: test/ holds no *.test.mjs file.');

// One call, so the output holds one summary for the gate to read; forward slashes, which Node never reads as escapes.
const files = candidates.map((name) => `test/${name}`);
const child = spawnSync(process.execPath, ['--test', ...process.argv.slice(2), ...files], { cwd: root, stdio: 'inherit' });
if (child.error) fail(`Could not start node --test: ${child.error.message}.`);
if (child.status === null) fail(`node --test was stopped by ${child.signal}.`);
process.exit(child.status);
