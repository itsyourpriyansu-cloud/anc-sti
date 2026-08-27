import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const projectRoot = resolve(import.meta.dirname, '..');
const html = await readFile(resolve(projectRoot, 'index.html'), 'utf8');
const failures = [];

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
if (duplicateIds.length) failures.push(`Duplicate IDs: ${duplicateIds.join(', ')}`);

const hashTargets = [...html.matchAll(/href="#([^"]+)"/g)]
  .map((match) => match[1])
  .filter(Boolean);
const missingHashTargets = [...new Set(hashTargets.filter((id) => !ids.includes(id)))];
if (missingHashTargets.length) failures.push(`Missing in-page targets: ${missingHashTargets.join(', ')}`);

const localReferences = [...html.matchAll(/\s(?:src|href)="([^"]+)"/g)]
  .map((match) => match[1])
  .filter((reference) => reference && !/^(?:#|https?:|mailto:|tel:|data:)/.test(reference));

for (const reference of new Set(localReferences)) {
  const normalizedReference = reference.split(/[?#]/, 1)[0].replace(/^\//, '');
  if (!normalizedReference) continue;
  try {
    await access(resolve(projectRoot, normalizedReference));
  } catch {
    failures.push(`Missing local asset: ${reference}`);
  }
}

for (const match of html.matchAll(/<img\b([^>]*)>/g)) {
  if (!/\salt="[^"]*"/.test(match[1])) failures.push(`Image missing alt text: ${match[0].slice(0, 100)}`);
}

for (const match of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
  const attributes = match[1];
  const visibleText = match[2].replace(/<[^>]+>/g, '').replace(/&[a-z0-9#]+;/gi, ' ').trim();
  if (!/\saria-label="[^"]+"/.test(attributes) && !visibleText) {
    failures.push(`Button missing an accessible name: ${match[0].slice(0, 120)}`);
  }
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exit(1);
}

console.log(`Site structure OK: ${ids.length} unique IDs and ${new Set(localReferences).size} local references checked.`);
