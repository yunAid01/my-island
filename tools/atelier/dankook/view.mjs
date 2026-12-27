// dankook.glb + viewer/ -> one self-contained HTML in .local-only/dankook. Run build.py first.
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const out = here('../../../.local-only/dankook/');
const script = await build({ entryPoints: [here('viewer/main.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false });
const model = gzipSync(await readFile(`${out}dankook.glb`), { level: 9 }).toString('base64');
const page = await readFile(here('viewer/page.html'), 'utf8');
const html = page.replace('%MODEL%', () => model).replace('%SCRIPT%', () => script.outputFiles[0].text.replaceAll('</script', '<\\/script'));
await writeFile(`${out}dankook-campus.html`, html);
console.log(`dankook-campus.html ${(html.length / 1e6).toFixed(1)} MB`);
