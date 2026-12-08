import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { docFiles, docProblems, flowchartLabels, frontPageProblems, mermaidBodies } from './docs-check.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

for (const rel of docFiles(root)) {
  test(`docs: ${rel} has no broken mermaid block and no dead relative link`, () => {
    assert.deepEqual(docProblems(root, rel), []);
  });
}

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
  assert.equal(docFiles(root)[0], 'README.md', 'this repository');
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

const read = (rel) => readFileSync(join(root, rel), 'utf8');
const scorecardHeadline = () => read('bench/SCORECARD.md').split(/\r?\n/).find((l) => l.startsWith('Planted problems detected: '));

test('docs: README.md is a front page: size, one flowchart, the scorecard headline, no hand-copied count', () => {
  assert.deepEqual(frontPageProblems(read('README.md'), scorecardHeadline()), []);
});

/** The first non-blank line after the closing fence of the mermaid block that opens at `open` in `lines`. */
const lineAfterFence = (lines, open) => lines.slice(lines.indexOf('```', open + 1) + 1).find((l) => l.trim());

const COLOUR_PROPERTIES = new Set(['fill', 'stroke', 'color', 'stroke-dasharray']);
const NOTE_CLASSES = new Set(['note', 'source']);

/**
 * What breaks the README chart's limits, one string per problem: more than 14 nodes; a station label (a node not in class note
 * or source) over 3 words or 16 characters; a line of a note or source label (split on `<br>`) over 20 characters; a classDef
 * property other than a colour (fill, stroke, color, stroke-dasharray); and a style or linkStyle line or a `:::`.
 */
function simpleChartProblems(body) {
  const { nodes } = flowchartLabels(body);
  const problems = [];
  if (nodes.size > 14) problems.push(`${nodes.size} nodes`);
  const notes = new Set();
  for (const raw of body) {
    const line = raw.trim();
    const classed = /^class\s+([\w,-]+)\s+([\w-]+)/.exec(line);
    if (classed && NOTE_CLASSES.has(classed[2])) for (const id of classed[1].split(',')) notes.add(id);
    const def = /^classDef\s+\S+\s+(.*)$/.exec(line);
    for (const property of def ? def[1].split(',') : []) {
      if (!COLOUR_PROPERTIES.has(property.split(':')[0].trim())) problems.push(`not a colour: ${property.trim()}`);
    }
    if (/^(?:style|linkStyle)\s/.test(line) || line.includes(':::')) problems.push(`styled: ${line}`);
  }
  for (const [id, label] of nodes) {
    if (label === null) continue;
    if (notes.has(id)) {
      for (const part of label.split(/<br\s*\/?>/i)) if (part.length > 20) problems.push(`a note line over 20 characters: ${part}`);
      continue;
    }
    if (label.trim().split(/\s+/).length > 3) problems.push(`over 3 words: ${label}`);
    if (label.length > 16) problems.push(`over 16 characters: ${label}`);
  }
  return problems;
}

const trimmed = (body) => body.map((l) => l.trimEnd());

const README_CHART = [
  '%%{init: {"flowchart": {"rankSpacing": 28, "nodeSpacing": 18, "padding": 8}}}%%',
  'flowchart LR',
  '    src["GitHub issues<br>Sentry errors<br>Inbox notes<br>Any command"] --> intake',
  '    intake["intake"] --> spec["spec"] --> build["build"] --> gate{{"GATE"}} --> reviews["reviews"] --> approve["approve"] --> merge(["merge"])',
  '    intake -.- reject["reject or<br>ask a human"]',
  '    spec <-- gaps --> check["spec check"]',
  '    check -.- plan["human answers,<br>approves the plan"]',
  '    gate -- fails --> build',
  '    reviews -- fails --> build',
  '    approve -.- human["human approves<br>when risky"]',
  '',
  '    classDef source fill:#f3f4f6,stroke:#6b7280,color:#111827',
  '    classDef intake fill:#ede9fe,stroke:#7c3aed,color:#2e1065',
  '    classDef spec fill:#dbeafe,stroke:#2563eb,color:#172554',
  '    classDef check fill:#cffafe,stroke:#0891b2,color:#083344',
  '    classDef build fill:#dcfce7,stroke:#16a34a,color:#052e16',
  '    classDef gate fill:#fee2e2,stroke:#dc2626,color:#450a0a',
  '    classDef reviews fill:#ffedd5,stroke:#ea580c,color:#431407',
  '    classDef approve fill:#fef9c3,stroke:#ca8a04,color:#422006',
  '    classDef merge fill:#16a34a,stroke:#166534,color:#ffffff',
  '    classDef note fill:#ffffff,stroke:#9ca3af,color:#374151,stroke-dasharray:3 3',
  '    class src source',
  '    class intake intake',
  '    class spec spec',
  '    class check check',
  '    class build build',
  '    class gate gate',
  '    class reviews reviews',
  '    class approve approve',
  '    class merge merge',
  '    class reject,plan,human note',
];

test('docs: flowchartLabels reads each node and edge label form, skips styling and subgraph lines, and counts bare ids', () => {
  const body = [
    'flowchart TD',
    '  subgraph box["A title"]',
    '    a["square"] --> b("round") --> c{"diamond"}',
    '  end',
    '  d{{"hexagon"}} -->|piped| e(["stadium"])',
    '  e -.->|dotted pipe| a',
    '  a -- spaced text --> f',
    '  f -. dotted text .-> a["redeclared"]',
    '  g & h -->|joined| a',
    '  i:::warm --> a',
    '  classDef warm fill:#fff',
    '  class a,b warm',
    '  style a fill:#fff',
    '  linkStyle 0 stroke:#000',
    '  lonely["no edge"]',
    '  j -.- k',
    '  l <-- both ways --> m',
    '  m["late label"]',
  ];
  const { nodes, edgeLabels } = flowchartLabels(body);
  assert.deepEqual([...nodes], [
    ['a', 'square'], ['b', 'round'], ['c', 'diamond'], ['d', 'hexagon'], ['e', 'stadium'],
    ['f', null], ['g', null], ['h', null], ['i', null], ['lonely', 'no edge'],
    ['j', null], ['k', null], ['l', null], ['m', 'late label'],
  ]);
  assert.deepEqual(edgeLabels, ['piped', 'dotted pipe', 'spaced text', 'dotted text', 'joined', 'both ways']);
  assert.deepEqual(flowchartLabels(['flowchart LR', 'x --> y']).nodes, new Map([['x', null], ['y', null]]), 'unlabelled bare nodes count');
  assert.deepEqual(flowchartLabels([]), { nodes: new Map(), edgeLabels: [] });
});

test('docs: the README chart limits fail on each kind of excess', () => {
  assert.deepEqual(simpleChartProblems(README_CHART), []);
  const add = (...lines) => [...README_CHART, ...lines];
  const hold = {
    'a 15th node': [add('    merge --> a', '    merge --> b', '    merge --> c'), ['15 nodes']],
    'a 4-word station label': [add('    x["a b c d"]'), ['over 3 words: a b c d']],
    'a 17-character station label': [add('    x["seventeen chars.."]'), ['over 16 characters: seventeen chars..']],
    'a 21-character note line': [add('    x["short<br>twenty-one characters"]', '    class x note'), ['a note line over 20 characters: twenty-one characters']],
    'a 21-character source line': [add('    x["twenty-one characters"]', '    class x source'), ['a note line over 20 characters: twenty-one characters']],
    'a classDef that sets more than colour': [add('    classDef warm fill:#fff,font-size:20px'), ['not a colour: font-size:20px']],
    'a style line': [add('    style merge fill:#fff'), ['styled: style merge fill:#fff']],
    'a linkStyle line': [add('    linkStyle 0 stroke:#000'), ['styled: linkStyle 0 stroke:#000']],
    'a ::: use': [add('    merge:::warm --> intake'), ['styled: merge:::warm --> intake']],
  };
  for (const [name, [body, expected]] of Object.entries(hold)) assert.deepEqual(simpleChartProblems(body), expected, name);
  const pass = {
    'a 4-word edge label': add('    merge -- one two three four --> intake'),
    'a 4-word note': add('    x["one two three four"]', '    class x note'),
    'a dashed note': add('    classDef dashed fill:#fff,stroke:#000,color:#000,stroke-dasharray:3 3'),
  };
  for (const [name, body] of Object.entries(pass)) assert.deepEqual(simpleChartProblems(body), [], name);
  assert.equal(flowchartLabels(add('    merge --> bare')).nodes.size, 13, 'an unlabelled bare node counts');
});

test('docs: README.md opens with the simple flowchart, then a line that points to docs/how-it-works.md', () => {
  const text = read('README.md');
  const bodies = mermaidBodies(text);
  assert.equal(bodies.length, 1);
  assert.deepEqual(trimmed(bodies[0]), README_CHART);
  assert.deepEqual(simpleChartProblems(bodies[0]), []);
  const { nodes, edgeLabels } = flowchartLabels(bodies[0]);
  assert.equal(nodes.size, 12);
  assert.ok([...nodes.values()].every((label) => label !== null), 'every node has a label');
  assert.deepEqual(edgeLabels, ['gaps', 'fails', 'fails']);
  const fileLines = text.split(/\r?\n/);
  const after = lineAfterFence(fileLines, fileLines.indexOf('```mermaid'));
  assert.ok(after.includes('](docs/how-it-works.md)'), after);
  assert.match(after, /\bdesign\b/i);
  assert.match(after, /\bspec check\b/i);
  assert.doesNotMatch(after, /^Purple:/);
});

test('docs: docs/how-it-works.md opens with the detailed flowchart, short labels, then the colour legend', () => {
  const text = read('docs/how-it-works.md');
  const bodies = mermaidBodies(text);
  assert.equal(bodies.length, 1);
  const fileLines = text.split(/\r?\n/);
  const title = fileLines.indexOf('# How it works');
  const open = fileLines.indexOf('```mermaid');
  const firstSection = fileLines.findIndex((l) => l.startsWith('## '));
  assert.ok(title >= 0 && title < open && open < firstSection, 'the flowchart sits under the title and before the first ## heading');
  const { nodes } = flowchartLabels(bodies[0]);
  assert.equal(nodes.size, 19);
  for (const [id, label] of nodes) {
    assert.notEqual(label, null, id);
    assert.ok(label.length <= 16, `${id}: "${label}" is over 16 characters`);
  }
  const renamed = {
    sources: 'Sentry and inbox', triage: 'triage ticket', issue: 'factory issue', chat: 'task in chat', design: 'design',
    grill: 'spec check', answers: 'answer questions', plan: 'approve plan', merge: 'approve merge',
  };
  for (const [id, label] of Object.entries(renamed)) assert.equal(nodes.get(id), label, id);
  const legend = lineAfterFence(fileLines, open);
  assert.match(legend, /^Purple: where work comes from\. /);
  assert.ok(legend.includes("Design and the spec check run only when the job's plan needs them."), legend);
  assert.notDeepEqual(trimmed(bodies[0]), trimmed(mermaidBodies(read('README.md'))[0]), 'the two charts differ');
});

test('docs: README.md links every docs page and factory/DESIGN.md', () => {
  const readme = read('README.md');
  const pages = [...docFiles(root).filter((rel) => rel.startsWith('docs/')), 'factory/DESIGN.md'];
  assert.deepEqual(pages.filter((rel) => !readme.includes(`](${rel})`) && !readme.includes(`](${rel}#`)), []);
});

// A front page with no problem, for fixtures: a title, a flowchart and the headline. H is any headline; the helper is told it.
const H = 'Planted problems detected: 9 of 9; false positives: 0 of 1; replay findings: 0';
const valid = (...extra) => ['# Software Factory', '', '```mermaid', 'flowchart TD', '  a --> b', '```', '', H, '', ...extra].join('\n');
// Extra lines that bring valid() to exactly n words (in a fence, on one line) or n lines (blank, then one word to end on).
const words = (n) => ['```text', Array(n - valid().match(/\S+/g).length - 2).fill('w').join(' '), '```'];
const lines = (n) => [...Array(n - valid().split('\n').length - 1).fill(''), 'end'];

test('docs: frontPageProblems with nothing, and with one problem of each kind', () => {
  assert.deepEqual(frontPageProblems('', H), [
    'README.md has 0 mermaid blocks; it needs exactly one.',
    'README.md has the benchmark headline 0 times; it needs exactly one.',
  ]);
  assert.deepEqual(frontPageProblems(valid(), H), []);
  const one = {
    'README.md has 161 lines; the limit is 160.': valid(...lines(161)),
    'README.md has 1501 words; the limit is 1500.': valid(...words(1501)),
    'README.md line 10: a paragraph of 401 characters; the limit is 400.': valid('x'.repeat(401)),
    'README.md has 0 mermaid blocks; it needs exactly one.': valid().replace('```mermaid', '```text'),
    'README.md: the mermaid block starts with "graph TD", not flowchart LR or flowchart TD.': valid().replace('flowchart TD', 'graph TD'),
    'README.md line 10: a fence with no language; draw diagrams in mermaid.': valid('```', 'npm test', '```'),
    'README.md has the benchmark headline 0 times; it needs exactly one.': valid().replace(H, 'No score.'),
    'README.md line 10: "104 small fixtures" is a hand-copied count.': valid('It runs 104 small fixtures.'),
  };
  for (const [problem, text] of Object.entries(one)) assert.deepEqual(frontPageProblems(text, H), [problem], problem);
});

test('docs: boundary cases for frontPageProblems', () => {
  const check = (text, headline = H) => frontPageProblems(text, headline);
  const pass = {
    'no title': valid().replace('# Software Factory\n', ''),
    'two titles': `# Software Factory\n${valid()}`,
    'title in prose': valid('The Software Factory is a factory.'),
    'any title': valid().replace('# Software Factory', '# X'),
    '160 lines': valid(...lines(160)),
    '1500 words': valid(...words(1500)),
    '400 characters': valid(`${'x'.repeat(396)}[ab](${'t'.repeat(98)})`),
    'long table': valid('| a | b |', '|---|---|', ...Array(100).fill(`| ${'y'.repeat(8)} | ${'z'.repeat(8)} |`)),
    'CRLF': valid('Some prose.').replace(/\n/g, '\r\n'),
    'a titled link target': valid(`${'x'.repeat(396)}[ab](${'t'.repeat(80)} "A title")`),
    'a count inside a fence': valid('```text', '104 small fixtures', '```'),
    'a tilde fence': valid('~~~bash', 'npm test', '~~~'),
    'an init directive before the kind line': valid().replace('flowchart TD', '%%{init: {"flowchart": {"padding": 8}}}%%\nflowchart TD'),
  };
  for (const [name, text] of Object.entries(pass)) assert.deepEqual(check(text), [], name);
  assert.equal(pass['400 characters'].split('\n')[9].length, 500, 'the raw paragraph is 500 characters');
  const hold = {
    'no diagram': [valid().replace('```mermaid', '```text'), ['README.md has 0 mermaid blocks; it needs exactly one.']],
    'two diagrams': [valid('```mermaid', 'flowchart LR', '  c --> d', '```'), ['README.md has 2 mermaid blocks; it needs exactly one.']],
    'untyped diagram': [valid().replace('```mermaid', '```'), [
      'README.md has 0 mermaid blocks; it needs exactly one.',
      'README.md line 3: a fence with no language; draw diagrams in mermaid.',
    ]],
    'other first line': [valid().replace('flowchart TD', 'graph TD'), ['README.md: the mermaid block starts with "graph TD", not flowchart LR or flowchart TD.']],
    'no headline': [valid().replace(H, ''), ['README.md has the benchmark headline 0 times; it needs exactly one.']],
    'two headlines': [valid(H), ['README.md has the benchmark headline 2 times; it needs exactly one.']],
    'headline in a sentence': [valid().replace(H, `Today: ${H}.`), [`README.md line 8 is not the scorecard headline: ${H}`]],
    'stale headline': [valid().replace(H, 'Planted problems detected: 1 of 2; false positives: 0 of 1; replay findings: 0'), [`README.md line 8 is not the scorecard headline: ${H}`]],
    '161 lines': [valid(...lines(161)), ['README.md has 161 lines; the limit is 160.']],
    '1501 words': [valid(...words(1501)), ['README.md has 1501 words; the limit is 1500.']],
    '401 characters': [valid('x'.repeat(401)), ['README.md line 10: a paragraph of 401 characters; the limit is 400.']],
    'CRLF, 161 lines': [valid(...lines(161)).replace(/\n/g, '\r\n'), ['README.md has 161 lines; the limit is 160.']],
    'a list item ends a paragraph, a lazy line continues it': [valid('a'.repeat(300), '- '.concat('b'.repeat(300)), 'c'.repeat(200)), ['README.md line 11: a paragraph of 503 characters; the limit is 400.']],
    'a comment, then another first line': [valid().replace('flowchart TD', '%% a comment\ngraph TD'), ['README.md: the mermaid block starts with "graph TD", not flowchart LR or flowchart TD.']],
    'a mermaid block with only blank lines': [valid().replace('flowchart TD\n  a --> b', ''), ['README.md: the mermaid block starts with "", not flowchart LR or flowchart TD.']],
    'an unclosed fence hides counts, not headlines': [valid('```text', 'It runs 104 small fixtures.', H), ['README.md has the benchmark headline 2 times; it needs exactly one.']],
    'counts with commas, several on a line': [valid('It ran 1,024 commits and 3 Agents.'), [
      'README.md line 10: "1,024 commits" is a hand-copied count.',
      'README.md line 10: "3 Agents" is a hand-copied count.',
    ]],
  };
  for (const [name, [text, expected]] of Object.entries(hold)) assert.deepEqual(check(text), expected, name);
});
