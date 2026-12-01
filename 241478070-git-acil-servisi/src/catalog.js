import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const catalogUrl = new URL('../catalog.json', import.meta.url);
export const CATALOG = JSON.parse(readFileSync(fileURLToPath(catalogUrl), 'utf8'));
export const CATALOG_BY_ID = new Map(CATALOG.map((clip) => [clip.id, clip]));
export const FALLBACK = CATALOG_BY_ID.get('FALLBACK_SAFE');

if (!FALLBACK || CATALOG_BY_ID.size !== CATALOG.length) {
  throw new Error('Klip kataloğunda fallback veya benzersiz olmayan clip_id var.');
}
