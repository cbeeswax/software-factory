import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { docFiles, docProblems } from './docs-check.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

for (const rel of docFiles(root)) {
  test(`docs: ${rel} has no broken mermaid block and no dead relative link`, () => {
    assert.deepEqual(docProblems(root, rel), []);
  });
}

test('docs: README.md is the first file checked', () => {
  assert.equal(docFiles(root)[0], 'README.md');
});

/** A throwaway directory holding `files` (path to text), removed after the test. */
function fixture(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'docs-check-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

test('docs: docFiles lists README.md, then the top-level docs/*.md files that are files, sorted', (t) => {
  const dir = fixture(t, { 'README.md': '', 'docs/b.md': '', 'docs/a.md': '', 'docs/notes.txt': '', 'docs/sub/x.md': '' });
  assert.deepEqual(docFiles(dir), ['README.md', 'docs/a.md', 'docs/b.md']);
  let linked = true;
  try {
    symlinkSync(join(dir, 'docs', 'nowhere.md'), join(dir, 'docs', 'gone.md'));
  } catch {
    linked = false; // Windows without the symlink privilege
  }
  if (linked) assert.deepEqual(docFiles(dir), ['README.md', 'docs/a.md', 'docs/b.md'], 'a dangling symlink is not a file');
  assert.deepEqual(docFiles(fixture(t, { 'README.md': '' })), ['README.md']);
  assert.deepEqual(docFiles(fixture(t, { 'README.md': '', docs: 'a file' })), ['README.md'], 'docs as a file adds nothing');
  assert.deepEqual(docFiles(fixture(t, { 'readme.md': '', 'docs/a.md': '' })), ['docs/a.md'], 'README.md in exact case only');
});

const README = [
  '[ok](docs/Guide.md) [dir](docs/) [root](/LICENSE)',
  '[bad](docs/missing.md)',
  '[case](docs/guide.md)',
  '[out](../outside.md)',
  '`[code](nope.md)`',
  '```fence',
  '[fenced](nope.md)',
  '```',
  '```mermaid',
  'flowchart LR',
  '  A[x (y)] --> B',
  '```',
];

test('docs: docProblems names broken diagrams, then dead, wrong-case and outside links, in order', (t) => {
  const files = { LICENSE: 'x', 'docs/Guide.md': '[back](../README.md)', 'README.md': README.join('\n') };
  const dir = fixture(t, files);
  assert.deepEqual(docProblems(dir, 'README.md'), [
    'README.md: Line 11 (mermaid block 1, line 2): The character ( inside an unquoted label breaks the diagram. Quote the whole label, as in id["text"].',
    'README.md: line 2: "docs/missing.md" does not exist.',
    'README.md: line 3: "docs/guide.md" exists only as "docs/Guide.md"; links are case-sensitive on Linux and on GitHub.',
    'README.md: line 4: "../outside.md" points outside the repository.',
  ]);
  const fixed = README.filter((_, i) => i < 1 || i > 3).map((l) => l.replace('A[x (y)]', 'A["x (y)"]'));
  writeFileSync(join(dir, 'README.md'), fixed.join('\n'));
  assert.deepEqual(docProblems(dir, 'README.md'), []);
  assert.deepEqual(docProblems(dir, 'docs/Guide.md'), []);
  const one = (text, rel = 'README.md') => {
    writeFileSync(join(dir, rel), text);
    return docProblems(dir, rel);
  };
  assert.deepEqual(one('[up](../../x.md)', 'docs/Guide.md'), ['docs/Guide.md: line 1: "../../x.md" points outside the repository.']);
  assert.deepEqual(one('[deep](LICENSE/x)'), ['README.md: line 1: "LICENSE/x" does not exist.'], 'a file in the middle');
  const back = `../${basename(dir)}/LICENSE`;
  assert.deepEqual(one(`[back](${back})`), [`README.md: line 1: "${back}" points outside the repository.`], 'out and back in');
  assert.deepEqual(one('[a](/docs/) [b](/./LICENSE)'), []);
  assert.deepEqual(one('[a](docs\\Guide.md)'), ['README.md: line 1: "docs\\Guide.md" does not exist.'], 'a backslash is never a separator');
  assert.deepEqual(one(['```mermaid', 'flowchart LR', '  A[x', '```', '[a](nope.md)'].join('\r\n')).length, 2, 'CRLF');
});

test('docs: boundary probes for relative links and reference definitions', (t) => {
  const dir = fixture(t, { LICENSE: 'x', 'docs/a.md': '', 'docs/my file.md': '' });
  const check = (text) => {
    writeFileSync(join(dir, 'README.md'), text);
    return docProblems(dir, 'README.md');
  };
  const pass = [
    'No links here.', '[a](LICENSE) and [b](LICENSE)', '[a](b c)', '[a](nope.md', '`[a](nope.md)`', '```\n[a](nope.md)\n```',
    '[see (this)](LICENSE)', '![logo](docs/a.md)', '[![badge](LICENSE)](docs/a.md)', '[a](docs/a.md#part)',
    '[a](https://example.com/x) and [m](mailto:a@example.com)', '[a](#nowhere)', '[a](/LICENSE)', '[a](<docs/a.md>)',
    '[a](docs/a.md "Title")', '[a](docs/) and [b](./LICENSE) and [c](docs/../LICENSE)', '[a](docs/a.md?plain=1)',
    '[a](//cdn.example.com/x)', '[a]()', '[a](docs/my%20file.md)', '[a](LICENSE )', '[a](LICENSE#)', '[a](.)', '[a](README.md)',
    '[a](/docs/)', '[a](/./LICENSE)', '[a](C:/x.md)', '[a](docs/a\\.md)', '[r]: docs/a\\.md', 'No definitions.',
    '[r]: LICENSE\n[s]: docs/a.md', '    [r]: nope.md', '[^1]: a footnote', '[Note]: see the gate section below',
    '[r]: nope.md and more words', '[My Ref]: LICENSE', '[r]: <docs/a.md> "Title"', '[r]: https://example.com', "[r]: LICENSE 'T'",
  ];
  const hold = [
    '[a](docs/b.md)', '[a](license)', '[a](../x.md)', '[a](docs/a.md/x)', '[a](%zz.md)', '[a](..)', '[a](%2E%2E/x.md)',
    `[a](../${basename(dir)}/LICENSE)`, '[a](docs\\a.md)', '[a](LICENS\\E)', '[a](LICENSE\\))', '[a](a&amp;b.md)', '[r]: docs/zz.md',
  ];
  for (const text of pass) assert.deepEqual(check(text), [], text);
  for (const text of hold) assert.equal(check(text).length, 1, text);
  assert.deepEqual(check('[a](LICENSE\\))'), ['README.md: line 1: "LICENSE)" does not exist.']);
});
