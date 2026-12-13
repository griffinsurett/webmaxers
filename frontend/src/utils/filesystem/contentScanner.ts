// src/utils/filesystem/contentScanner.ts
/**
 * Collection scanner for Node-only contexts (config/build scripts).
 * Provides meta + item frontmatter for each collection to avoid duplicated FS loops.
 */

import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.ts';
import { getCollectionDirs } from './shared.ts';

export interface ScannedItem {
  slug: string;
  data: Record<string, any>;
  filePath: string;
}

export interface ScannedCollection {
  name: string;
  meta: Record<string, any>;
  items: ScannedItem[];
}

export const DEFAULT_CONTENT_DIR = path.join(process.cwd(), 'src', 'content');

export function scanCollections(contentDir: string = DEFAULT_CONTENT_DIR): ScannedCollection[] {
  const collections: ScannedCollection[] = [];
  const collectionDirs = getCollectionDirs(contentDir);

  for (const collectionName of collectionDirs) {
    const collectionDir = path.join(contentDir, collectionName);
    if (!fs.existsSync(collectionDir)) continue;

    const metaPath = path.join(collectionDir, '_meta.mdx');
    const meta = fs.existsSync(metaPath) ? parseFrontmatter(metaPath) : {};

    const files = fs.readdirSync(collectionDir);
    const contentFiles = files.filter(
      (file) =>
        (file.endsWith('.mdx') || file.endsWith('.md')) &&
        !file.startsWith('_')
    );

    const items: ScannedItem[] = contentFiles.map((file) => {
      const filePath = path.join(collectionDir, file);
      const data = parseFrontmatter(filePath);
      const slug = file.replace(/\.(mdx|md)$/, '');
      return { slug, data, filePath };
    });

    // FileLoad collections use <collection>.json. Match Astro's array IDs
    // and object-map keys; never silently drop malformed redirect content.
    if (items.length === 0) {
      const jsonFiles = files.filter(file => file.endsWith('.json') && !file.startsWith('_'));
      const jsonName = jsonFiles.includes(`${collectionName}.json`)
        ? `${collectionName}.json`
        : jsonFiles.length === 1 ? jsonFiles[0] : undefined;
      if (!jsonName && jsonFiles.length > 1) {
        throw new Error(`Ambiguous JSON collection ${collectionDir}: declare one collection payload`);
      }
      const filePath = path.join(collectionDir, jsonName ?? `${collectionName}.json`);
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        const entries = Array.isArray(parsed)
          ? parsed.map((data) => [data.id, data] as const)
          : Object.entries(parsed);
        for (const [id, data] of entries) {
          if (id === undefined || id === null || id === '') {
            throw new Error(`Missing JSON entry id in ${filePath}`);
          }
          items.push({ slug: String(id), data: data as Record<string, any>, filePath });
        }
      }
    }

    collections.push({ name: collectionName, meta, items });
  }

  return collections;
}
