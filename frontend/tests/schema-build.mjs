import assert from 'node:assert/strict';
import { access, copyFile, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const page = new URL('../src/pages/schema-lifecycle-test.astro', import.meta.url);
const reliabilityPage = new URL('../src/pages/schema-reliability-test.astro', import.meta.url);
const referenceEntry = new URL('../src/content/projects/schema-reference-fixture.mdx', import.meta.url);
const childEntry = new URL('../src/content/projects/schema-child-fixture.mdx', import.meta.url);
const root = new URL('../', import.meta.url);
let created = false;
let reliabilityCreated = false;
let referenceCreated = false;
let childCreated = false;
try {
  await copyFile(new URL('./fixtures/schema-page.astro', import.meta.url), page, 1);
  created = true;
  await copyFile(new URL('./fixtures/schema-reliability-page.astro', import.meta.url), reliabilityPage, 1);
  reliabilityCreated = true;
  await copyFile(new URL('./fixtures/schema-reference-project.mdx', import.meta.url), referenceEntry, 1);
  referenceCreated = true;
  await copyFile(new URL('./fixtures/schema-child-project.mdx', import.meta.url), childEntry, 1);
  childCreated = true;
  execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'pipe' });
  const html = await readFile(new URL('../dist/client/schema-lifecycle-test/index.html', import.meta.url), 'utf8');
  const nodes = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .flatMap((match) => { const value = JSON.parse(match[1]); return value['@graph'] ?? [value]; });
  if (process.env.SCHEMA_VALIDATION_OUTPUT) await writeFile(process.env.SCHEMA_VALIDATION_OUTPUT, JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }));
  assert.ok(nodes.some((node) => node['@type'] === 'Course' && node.hasCourseInstance.instructor.name === 'Jane Doe'));
  assert.ok(nodes.some((node) => node['@type'] === 'Product' && node.offers.price === '0.00'));
  const faqs = nodes.filter((node) => node['@type'] === 'FAQPage');
  assert.equal(faqs.length, 1);
  assert.equal(faqs[0].mainEntity.length, 4, 'later questions retained, repeated questions deduped, displayed descriptions captured');
  const descriptionOnly = faqs[0].mainEntity.find((q) => q.name === 'Description only?');
  assert.equal(descriptionOnly.acceptedAnswer.text, '<p>A &lt; B &amp; C</p>');
  const combined = faqs[0].mainEntity.find((q) => q.name === 'Introduction and body?');
  assert.match(combined.acceptedAnswer.text, /^<p>Start here\.<\/p>\s*<p>Then read <strong>these details<\/strong>\.<\/p>$/);
  assert.ok(!faqs[0].mainEntity.some((q) => q.name === 'Undisplayed description?'));
  assert.ok(faqs[0].mainEntity.some((q) => q.acceptedAnswer.text.includes('<ol>')));
  for (const question of faqs[0].mainEntity) {
    assert.ok(!question.acceptedAnswer.text.includes('<script'));
    assert.ok(!question.acceptedAnswer.text.includes('Not an answer'));
    assert.ok(!question.acceptedAnswer.text.includes('import Header'));
  }
  assert.ok(html.includes('astro-island'), 'React hydration markup survives the schema boundary');
  const reviewed = nodes.filter((node) => node.review);
  assert.equal(reviewed.length, 1);
  assert.ok(reviewed[0]['@id'].endsWith('/#business'), 'unscoped reviews stay with business even on offering pages');
  assert.equal(reviewed[0].review.length, 2);
  assert.equal(reviewed[0].aggregateRating.ratingCount, 1);
  assert.equal(reviewed[0].aggregateRating.reviewCount, 2);
  assert.equal(reviewed[0].aggregateRating.ratingValue, '4.0');
  assert.equal((html.match(/aria-label="4 out of 5 stars"/g) ?? []).length, 1);
  assert.equal((html.match(/aria-label="5 out of 5 stars"/g) ?? []).length, 0);
  const business = nodes.find((node) => node['@id']?.endsWith('/#business'));
  assert.ok(business.founder.some((person) => person['@id'].endsWith('#person-jane-doe')));
  assert.ok(nodes.some((node) => node['@type'] === 'Person' && node.name === 'Jane Doe'));
  console.log('Schema build assertions passed: aggregation, rendered MDX, semantic detection, founder graph, hydration.');
  const reliabilityHtml = await readFile(new URL('../dist/client/schema-reliability-test/index.html', import.meta.url), 'utf8');
  const canonical = reliabilityHtml.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical?.endsWith('/schema-preferred/'));
  const reliabilityNodes = [...reliabilityHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .flatMap((match) => { const value = JSON.parse(match[1]); return value['@graph'] ?? [value]; });
  assert.ok(reliabilityNodes.some((node) => node['@id'] === `${canonical}#service`));
  assert.ok(reliabilityNodes.some((node) => node['@id'] === `${canonical}#faq`));
  const cards = reliabilityNodes.filter((node) => ['card-a', 'card-b'].includes(node.name));
  assert.equal(cards.length, 2);
  assert.notEqual(cards[0]['@id'], cards[1]['@id']);
  console.log('Schema reliability output passed: canonical link matches subject and FAQ; embedded IDs are distinct.');
  await assert.rejects(access(new URL('../dist/client/projects/schema-child-fixture/index.html', import.meta.url)), { code: 'ENOENT' });
  console.log('Parent-page inheritance output passed: disabled child route was not generated.');
} finally {
  if (created) await rm(page, { force: true });
  if (reliabilityCreated) await rm(reliabilityPage, { force: true });
  if (referenceCreated) await rm(referenceEntry, { force: true });
  if (childCreated) await rm(childEntry, { force: true });
}
