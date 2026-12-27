// kkuber-land.glb + rides.json + viewer/ -> one self-contained HTML in .local-only/kkuber-land. Run make.py first.
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { retoned } from './viewer/tone.mjs';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const out = here('../../../.local-only/kkuber-land/');
const pack = (bytes) => gzipSync(bytes, { level: 9 }).toString('base64');
const script = await build({ entryPoints: [here('viewer/main.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, plugins: [retoned] });
const page = await readFile(here('viewer/page.html'), 'utf8'), rides = await readFile(`${out}rides.json`, 'utf8'), model = pack(await readFile(`${out}kkuber-land.glb`));
const done = page.replace('%MODEL%', () => model).replace('%RIDES%', () => rides).replace('%SCRIPT%', () => script.outputFiles[0].text.replaceAll('</script', '<\\/script'));
await writeFile(`${out}kkuber-land.html`, done);
console.log(`kkuber-land.html ${(done.length / 1e6).toFixed(1)} MB`);
