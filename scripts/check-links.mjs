// Checks every internal link, image, script and stylesheet in dist/, including #anchors.
// External links are listed, and fetched only with --external.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve('dist');
const external = process.argv.includes('--external');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) return name === 'forge' && dir === dist ? [] : walk(path);
  return path.endsWith('.html') ? [path] : [];
});

const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
  return ids.get(file);
};
const fileFor = (path) => {
  const clean = decodeURIComponent(path);
  const direct = join(dist, clean);
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  const index = join(dist, clean, 'index.html');
  return existsSync(index) ? index : null;
};

const broken = [];
const outside = new Set();
let checked = 0;
for (const file of walk(dist)) {
  const html = readFileSync(file, 'utf8');
  const page = '/' + file.slice(dist.length + 1).replace(/index\.html$/, '');
  const targets = [...html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map((match) => match[1]);
  for (const srcset of html.matchAll(/\ssrcset="([^"]+)"/g)) targets.push(...srcset[1].split(',').map((part) => part.trim().split(/\s+/)[0]));
  for (const raw of targets) {
    const target = raw.replaceAll('&amp;', '&');
    if (/^(mailto:|data:|tel:)/.test(target)) continue;
    if (/^https?:\/\//.test(target)) {
      if (!target.startsWith('https://liltaya.github.io')) outside.add(target);
      continue;
    }
    checked += 1;
    const [pathPart, hash] = target.split('#');
    const path = pathPart === '' ? page : new URL(pathPart, `https://x${page}`).pathname;
    const found = fileFor(path);
    if (!found) broken.push(`${page}: ${target} (no such file)`);
    else if (hash && found.endsWith('.html') && !path.startsWith('/forge/') && !idsOf(found).has(hash)) broken.push(`${page}: ${target} (no element with that id)`);
  }
}

if (external) {
  for (const url of outside) {
    try {
      const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
      if (response.status >= 400 && response.status !== 405 && response.status !== 999) broken.push(`${url} (HTTP ${response.status})`);
    } catch (error) {
      broken.push(`${url} (${error.message})`);
    }
  }
}

console.log(`${checked} internal references checked, ${outside.size} external links ${external ? 'fetched' : 'listed'}.`);
if (!external) for (const url of [...outside].sort()) console.log(`  ${url}`);
if (broken.length) {
  console.error(`\n${broken.length} broken:\n` + broken.join('\n'));
  process.exit(1);
}
