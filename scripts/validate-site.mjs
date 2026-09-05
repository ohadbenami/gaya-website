import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = resolve('dist');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
if (new Set(ids).size !== ids.length) throw new Error('Duplicate page anchors');
for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (/^(https?:|mailto:|tel:)/.test(url)) continue;
  if (url.startsWith('#')) {
    if (!ids.includes(url.slice(1))) throw new Error(`Missing anchor: ${url}`);
  } else if (!existsSync(resolve(root, url))) throw new Error(`Missing asset: ${url}`);
}
for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
  if (!/\balt="[^"]*"/.test(tag)) throw new Error('Image needs alt text');
  if (!/\bwidth="/.test(tag) || !/\bheight="/.test(tag)) throw new Error('Image needs dimensions');
}
for (const file of ['script.js', 'motion-utils.js']) execFileSync(process.execPath, ['--check', resolve(root, file)]);
const config = JSON.parse(readFileSync('.openai/hosting.json', 'utf8'));
if (config.static?.directory !== 'dist') throw new Error('Static hosting identity changed');
console.log(`Static site validated: ${ids.length} anchors, local assets, image metadata, JavaScript syntax.`);
