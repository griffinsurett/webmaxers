import { mkdirSync, writeFileSync } from 'node:fs';

// Capture Astro's final config so the deployment check uses the same source of
// truth as the adapter. The postbuild check runs after all adapter hooks finish.
export default function redirectChecks() {
  return {
    name: 'greastro-redirect-checks',
    hooks: {
      'astro:config:done': ({ config }) => {
        mkdirSync(new URL('.astro/', config.root), { recursive: true });
        writeFileSync(new URL('.astro/redirects.json', config.root), JSON.stringify(config.redirects));
      },
    },
  };
}
