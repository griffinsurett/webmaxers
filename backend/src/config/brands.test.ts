import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brandForOrigin, currentBrand, runWithBrand } from './brands.js';
import { greeting } from '../services/conversation/stages.js';

test('picks the brand from the request origin, www and subdomains included', () => {
  assert.equal(brandForOrigin('https://griffinswebservices.com').name, 'Griffin’s Web Services');
  assert.equal(brandForOrigin('https://www.griffinswebservices.com').name, 'Griffin’s Web Services');
  assert.equal(brandForOrigin('https://webmaxxers.com').name, 'Webmaxxers');
});

test('unknown, missing or malformed origins fall back to the first brand', () => {
  for (const origin of [undefined, 'http://localhost:4321', 'not a url', 'https://griffinswebservices.com.evil.example', 'https://evilgriffinswebservices.com']) {
    assert.equal(brandForOrigin(origin).name, 'Webmaxxers', String(origin));
  }
});

test('replies speak for the brand of the request being handled', () => {
  assert.equal(currentBrand().name, 'Webmaxxers');
  const gws = brandForOrigin('https://griffinswebservices.com');
  runWithBrand(gws, () => {
    assert.match(greeting(), /^Hi, I'm the Griffin’s Web Services Blueprint Agent\./);
  });
  assert.match(greeting(), /^Hi, I'm the Webmaxxers Blueprint Agent\./);
});
