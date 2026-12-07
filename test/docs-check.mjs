// The filesystem half of the docs check that test/docs.test.mjs runs: which Markdown files are checked, and what is wrong in one.
// Not a *.test.mjs file, so the runner does not run it on its own; test/ is not installed into projects.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import {
  lintMermaid,
  relativeLinks,
} from '../factory/lib/core.mjs';

// statSync follows symlinks; a dangling one throws, and is not a file.
function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function names(dir) {
  try {
    return readdirSync(dir);
  } catch {
    return null;
  }
}

/** The Markdown files checked, relative to `root`: 'README.md' first when present, then each top-level 'docs/<name>.md', sorted. */
export function docFiles(root) {
  const files = names(root)?.includes('README.md') && isFile(join(root, 'README.md')) ? ['README.md'] : [];
  const docs = (names(join(root, 'docs')) ?? []).filter((name) => name.endsWith('.md') && isFile(join(root, 'docs', name))).sort();
  return [...files, ...docs.map((name) => `docs/${name}`)];
}

/**
 * What is wrong with a link from `rel` to `target`, or null. The path is built with path.posix from the repository root, as
 * GitHub resolves it, and walked with exact case, because macOS and Windows ignore case and Linux and GitHub do not.
 */
function linkProblem(root, rel, target) {
  const p = posix.normalize(target.startsWith('/') ? target.replace(/^\/+/, '') : posix.join(posix.dirname(rel), target));
  if (p === '..' || p.startsWith('../')) return 'points outside the repository.';
  let dir = root;
  const actual = [];
  for (const segment of p.split('/').filter((s) => s && s !== '.')) {
    const here = names(dir);
    if (!here) return 'does not exist.';
    if (!here.includes(segment)) {
      const other = here.filter((name) => name.toLowerCase() === segment.toLowerCase()).sort()[0];
      return other === undefined ? 'does not exist.' : `exists only as "${[...actual, other].join('/')}"; links are case-sensitive on Linux and on GitHub.`;
    }
    actual.push(segment);
    dir = join(dir, segment);
  }
  return null;
}

/** Every broken mermaid block and dead relative link in `rel`, each starting `<rel>: `. A read error is thrown. */
export function docProblems(root, rel) {
  const text = readFileSync(join(root, rel), 'utf8');
  const problems = lintMermaid(text).map((p) => `${rel}: ${p}`);
  for (const { line, target } of relativeLinks(text)) {
    const problem = linkProblem(root, rel, target);
    if (problem) problems.push(`${rel}: line ${line}: "${target}" ${problem}`);
  }
  return problems;
}
