import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSchemaNode, assertOverrideKeys } from '../src/utils/schema/validation.ts';
import { serializeJsonLd } from '../src/utils/schema/serialize.ts';
import { registerItemNode } from '../src/utils/schema/collector.ts';

test('final output catches prices supplied after field transforms', () => {
  for (const price of ['-10', -1, 'From $20', '$15', '', null, NaN, Infinity]) {
    assert.throws(() => serializeJsonLd({ '@type': 'Product', offers: { '@type': 'Offer', price, priceCurrency: 'USD' } }), /\[schema\]/);
  }
  assert.doesNotThrow(() => validateSchemaNode({ offers: [{ '@type': 'Offer', price: '0.00', priceCurrency: 'USD' }] }));
  assert.throws(() => validateSchemaNode({ offers: 'not an offer' }), /Offer objects/);
  assert.throws(() => validateSchemaNode({ offers: { '@type': 'Offer', price: 10 } }), /priceCurrency/);
});

test('rating scales and counts are validated on the final graph', () => {
  assert.throws(() => validateSchemaNode({ '@type': 'Rating', ratingValue: 8 }), /ratingValue/);
  assert.doesNotThrow(() => validateSchemaNode({ '@type': 'Rating', ratingValue: 8, bestRating: 10, worstRating: 0 }));
  assert.throws(() => validateSchemaNode({ reviewCount: -1 }), /nonnegative integer/);
});

test('identity and rendered output cannot be replaced through overrides', () => {
  for (const key of ['@id', '@type', '@graph', 'url', 'mainEntity', 'review', 'aggregateRating']) {
    assert.throws(() => assertOverrideKeys({ [key]: {} }, 'fixture'), /cannot be overridden/);
  }
  assert.throws(() => assertOverrideKeys({ answer: 'different' }, 'faq', ['answer']), /cannot be overridden/);
  assert.doesNotThrow(() => assertOverrideKeys({ award: 'A real award' }, 'fixture'));
});

test('conflicting item identities fail within a page but not across pages', () => {
  const locals = {};
  registerItemNode(locals, { '@id': 'https://example.test/a#service', name: 'A' });
  registerItemNode(locals, { name: 'A', '@id': 'https://example.test/a#service' });
  assert.throws(() => registerItemNode(locals, { '@id': 'https://example.test/a#service', name: 'B' }), /Conflicting item/);
  assert.doesNotThrow(() => registerItemNode({}, { '@id': 'https://example.test/a#service', name: 'B' }));
});
