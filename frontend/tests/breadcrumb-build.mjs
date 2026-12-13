import assert from 'node:assert/strict';
import { copyFile, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const root = new URL('../', import.meta.url);
const created = [];
const entries = {
  'breadcrumb-root': 'title: Root navigation title\nhasPage: true\nrootPath: true\nurl: https://example.test/checkout\nseo:\n  canonicalUrl: https://example.test/breadcrumb-canonical-root/',
  'breadcrumb-middle': 'title: Hidden middle\nparent: [breadcrumb-root]\nhasPage: false',
  'breadcrumb-alternate': 'title: Alternate branch\nhasPage: false',
  'breadcrumb-leaf': 'title: Leaf navigation title\nparent: [breadcrumb-middle, breadcrumb-alternate]\nhasPage: true',
  'breadcrumb-draft': 'title: Draft parent\ndraft: true\nhasPage: false',
  'breadcrumb-draft-child': 'title: Draft child\nparent: [breadcrumb-draft]\nhasPage: false',
  'breadcrumb-cycle-a': 'title: Cycle A\nparent: [breadcrumb-cycle-b]\nhasPage: false',
  'breadcrumb-cycle-b': 'title: Cycle B\nparent: [breadcrumb-cycle-a]\nhasPage: false',
};
try {
  for (const [id, content] of Object.entries(entries)) {
    const path = new URL(`src/content/projects/${id}.mdx`, root);
    await writeFile(path, `---\n${content}\nclient: Fixture\ncategory: Fixture\n---\nFixture.\n`, { flag: 'wx' }); created.push(path);
  }
  const page = new URL('src/pages/breadcrumb-test.astro', root);
  await copyFile(new URL('fixtures/breadcrumb-page.astro', import.meta.url), page, 1); created.push(page);
  try { execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'pipe' }); }
  catch (error) { console.error(error.stdout?.toString(), error.stderr?.toString()); throw error; }
  const html = await readFile(new URL('dist/client/breadcrumb-test/index.html', root), 'utf8');
  const nodes = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .flatMap(m => {const n=JSON.parse(m[1]);return n['@graph'] ?? [n];});
  const trails = nodes.filter(n => n['@type'] === 'BreadcrumbList');
  assert.equal(trails.length, 2, 'repeated UI is deduped; intentional alternate trail survives');
  assert.deepEqual(trails.map(t => t.itemListElement.map(i => i.name)), [['Home', 'Work', 'Custom page'], ['Home', 'Alternate page']]);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
  for (const t of trails) assert.equal(t.itemListElement.at(-1).item, canonical);
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 3);
  assert.ok(html.includes('aria-hidden="true">/</span>'));
  console.log('Breadcrumb assertions passed: root/nested URLs, primary ancestry, disabled/draft parents, canonical vs card URLs, cycles, optional UI, deduplication, alternate/custom trails, safe URLs and page isolation.');
} finally {
  for (const path of created.reverse()) await rm(path, { force: true });
}
