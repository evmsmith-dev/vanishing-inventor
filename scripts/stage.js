// Gathers the files that get published into _site, and stamps them with a version.
// Every version gets its own offline cache, so phones never mix old and new files.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

// The version comes from the files' contents: a change to the game makes a new one, a README edit doesn't.
const label = process.env.GITHUB_RUN_NUMBER || 'local';
const out = new URL('../_site/', import.meta.url);
const root = new URL('../', import.meta.url);

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const name of [
  'index.html',
  'style.css',
  'sw.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'js',
  'fonts',
])
  cpSync(new URL(name, root), new URL(name, out), { recursive: true });

const files = readdirSync(out, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js' && !f.name.startsWith('LICENSE'))
  .map((f) => `${f.parentPath}/${f.name}`.split('/_site/')[1].replace(/^\/+/, ''))
  .sort();
const stamp = (name, from, to) => {
  const file = new URL(name, out),
    text = readFileSync(file, 'utf8');
  if (!text.includes(from)) throw new Error(`${name} has no ${from}`);
  writeFileSync(
    file,
    text.replace(from, () => to),
  );
};
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(new URL(f, out)));
const version = hash.digest('hex').slice(0, 10);

stamp('sw.js', "const BUILD = 'dev';", `const BUILD = '${version}';`);
stamp('sw.js', 'const FILES = [];', `const FILES = ${JSON.stringify(['./', ...files])};`);
stamp('index.html', 'Build dev', `Build ${label}`);
console.log(`Build ${label}, version ${version}: ${files.length} files`);
