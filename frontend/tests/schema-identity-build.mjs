// Run in an isolated checkout: this temporarily changes the template settings
// and rebuilds real Astro pages, restoring the source even if an assertion fails.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const settings = new URL('src/content/siteData.ts', root);
const original = await readFile(settings, 'utf8');
const graph = async () => {
  const html = await readFile(new URL('dist/client/index.html', root), 'utf8');
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((match) => { const value = JSON.parse(match[1]); return value['@graph'] ?? [value]; });
};
function build() {
  return spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
    cwd: root, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024,
  });
}
async function configure(type, extra = '') {
  assert.match(original, /schemaType: "LocalBusiness",/);
  await writeFile(settings, original.replace('schemaType: "LocalBusiness",', `schemaType: "${type}",\n  ${extra}`));
}
function passed(result) {
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\[build\] Complete!/);
}
try {
  passed(build());
  const business = (await graph()).find((node) => node['@type'] === 'LocalBusiness');
  assert.ok(business?.address, 'local business retains its physical facts');

  await configure('Person', 'personAuthor: "jane-doe", defaultAuthor: "jane-doe",');
  passed(build());
  const nodes = await graph();
  const people = nodes.filter((node) => node['@type'] === 'Person');
  assert.equal(people.length, 1, 'founder/byline and site identity emit one person');
  const person = people[0];
  assert.equal(person.name, 'Jane Doe');
  for (const key of ['founder', 'logo', 'address', 'openingHoursSpecification', 'areaServed', 'telephone', 'email']) {
    assert.equal(person[key], undefined, `Person must not inherit organization field ${key}`);
  }
  assert.equal(nodes.find((node) => node['@type'] === 'WebSite').publisher['@id'], person['@id']);
  assert.equal(nodes.some((node) => node['@type'] === 'LocalBusiness'), false);

  await configure('Person');
  let result = build();
  assert.match(result.stdout + result.stderr, /Person site needs siteData.personAuthor/);
  assert.doesNotMatch(result.stdout, /\[build\] Complete!/);
  await configure('Person', 'personAuthor: "missing-person",');
  result = build();
  assert.match(result.stdout + result.stderr, /missing or unpublished/);
  assert.doesNotMatch(result.stdout, /\[build\] Complete!/);

  await configure('MusicGroup');
  passed(build());
  const group = (await graph()).find((node) => node['@type'] === 'MusicGroup');
  for (const key of ['address', 'openingHoursSpecification', 'areaServed']) assert.equal(group[key], undefined);
  await configure('HVACBusiness', 'localBusiness: true,');
  passed(build());
  const local = (await graph()).find((node) => node['@type'] === 'HVACBusiness');
  assert.deepEqual(local.address, business.address);
  assert.deepEqual(local.areaServed, business.areaServed);
  console.log('PASS: local, Person, missing configuration/author, nonlocal type and explicit local subtype');
} finally {
  await writeFile(settings, original);
}
