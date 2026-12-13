import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanCollections } from '../src/utils/filesystem/contentScanner.ts';
import { validateRedirects } from '../src/utils/redirects/validation.ts';
import { validateOutput } from '../scripts/check-redirects.mjs';

test('JSON arrays, map keys and alternate filenames retain redirect data', () => {
  const root = mkdtempSync(join(tmpdir(), 'redirect-scan-'));
  try {
    for (const [name, file, payload] of [
      ['areas', 'areas.json', [{ id: 'town', redirectFrom: '/old-town' }]],
      ['pages', 'pages.json', { about: { title: 'About', redirectFrom: '/old-about' } }],
      ['social', 'socialmedia.json', [{ id: 'profile' }]],
    ]) {
      mkdirSync(join(root, name)); writeFileSync(join(root, name, file), JSON.stringify(payload));
    }
    const result = scanCollections(root);
    assert.equal(result.find(c => c.name === 'areas').items[0].data.redirectFrom, '/old-town');
    assert.equal(result.find(c => c.name === 'pages').items[0].slug, 'about');
    assert.equal(result.find(c => c.name === 'social').items[0].slug, 'profile');
    writeFileSync(join(root, 'areas', 'areas.json'), '{bad');
    assert.throws(() => scanCollections(root), SyntaxError);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
const entry = (from, to, type = 'item') => ({ from, to, type, source: 'fixture' });
test('cycle checks respect manual-over-alias precedence', () => {
  assert.equal(validateRedirects([entry('/a','/b'), entry('/a','/c','path-alias'), entry('/c','/a')]).isValid, true);
  assert.equal(validateRedirects([entry('/a','/b'), entry('/b','/a')]).isValid, false);
  assert.equal(validateRedirects([entry('/a','/b'), entry('/a','/c')]).isValid, false);
});
const output = { routes: [{ src: '^/old$', status: 301, headers: { Location: '/new' } }] };
test('deployment check rejects missing HTTP redirects, targets, shadows and chains', () => {
  assert.deepEqual(validateOutput({'/old':'/new'}, output, p => p === '/new'), []);
  assert.match(validateOutput({'/old':'/new'}, {routes:[]}, () => true).join(), /Missing or incorrect HTTP/);
  assert.match(validateOutput({'/old':'/new'}, output, () => false).join(), /Missing built destination/);
  assert.match(validateOutput({'/old':'/new'}, output, () => true).join(), /shadows/);
  assert.match(validateOutput({'/old':'/new','/new':'/final'}, output, () => false).join(), /Redirect chain/);
});
