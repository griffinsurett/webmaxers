import { writeFile, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const fixture = new URL('../src/content/faq/llms-draft-fixture.mdx', import.meta.url);
assert.equal(existsSync(fixture), false, 'Refuse to overwrite an existing entry');
try {
  await writeFile(fixture, '---\ntitle: LLM draft exclusion sentinel\ndraft: true\nhasPage: false\n---\nThis unpublished answer must never be exported.\n');
  const result = spawnSync('npm', ['run', 'build'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stdout + result.stderr);
  for (const name of ['llms.txt', 'llms-full.txt']) {
    const body = await readFile(new URL(`../dist/client/${name}`, import.meta.url), 'utf8');
    assert.ok(body.length > 100);
    assert.ok(!body.includes('LLM draft exclusion sentinel'));
    assert.ok(!body.includes('This unpublished answer must never be exported.'));
  }
  console.log('Draft FAQ excluded from both generated LLMs files; published content remains.');
} finally {
  await rm(fixture, { force: true });
}
