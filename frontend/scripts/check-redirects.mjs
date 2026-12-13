import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function validateOutput(expected, output, hasFile) {
  const errors = [];
  const routes = output.routes ?? [];
  const destinationOf = (v) => typeof v === 'string' ? v : v.destination;
  for (const [from, value] of Object.entries(expected)) {
    // Dynamic routes need concrete request fixtures; never pretend to verify them.
    if (from.includes('[')) {
      errors.push(`Dynamic redirect ${from} requires a concrete release-check fixture`);
      continue;
    }
    const to = destinationOf(value);
    const status = typeof value === 'string' ? 301 : value.status ?? 301;
    const matching = routes.find(r => r.src && new RegExp(r.src).test(from) && r.headers?.Location);
    if (!matching || matching.status !== status || matching.headers.Location !== to) {
      errors.push(`Missing or incorrect HTTP ${status}: ${from} -> ${to}`);
    }
    if (hasFile(from)) errors.push(`Redirect shadows a built page: ${from}`);
    const targetPath = to.split(/[?#]/)[0];
    if (expected[targetPath]) errors.push(`Redirect chain: ${from} -> ${to} -> ${destinationOf(expected[targetPath])}`);
    else if (to.startsWith('/') && !hasFile(targetPath)) errors.push(`Missing built destination: ${from} -> ${to}`);
  }
  return errors;
}

export function checkBuild(root = process.cwd()) {
  const expected = JSON.parse(readFileSync(resolve(root, '.astro/redirects.json'), 'utf8'));
  const output = JSON.parse(readFileSync(resolve(root, '.vercel/output/config.json'), 'utf8'));
  const staticDir = resolve(root, '.vercel/output/static');
  const hasFile = (url) => {
    const path = decodeURIComponent(url).replace(/^\//, '').replace(/\/$/, '');
    return [path + '/index.html', path + '.html', path].some(p => {
      // Only actual files count, not directories created for child routes.
      const full = resolve(staticDir, p || 'index.html');
      return full.startsWith(staticDir + '/') && existsSync(full) && !p.endsWith('/') && statSync(full).isFile();
    });
  };
  const errors = validateOutput(expected, output, hasFile);
  if (errors.length) throw new Error(`Redirect output checks failed:\n${errors.join('\n')}`);
  console.log(`Verified ${Object.keys(expected).length} HTTP redirects and their static destinations.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) checkBuild();
