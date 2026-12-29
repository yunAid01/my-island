// A Blender island (.glb in .local-only) -> small brotli parts in assets/islands that the game can carry.
// Setup once: npm --prefix tools/atelier/pack install --no-package-lock
// Use: node tools/atelier/pack/pack.mjs dankook [model.glb]
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { brotliCompressSync, constants } from 'node:zlib';
import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, quantize, reorder, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const [, , id, given] = process.argv;
const PART = id === 'future-city' ? 4_300_000 : 4_000_000;  // the host refuses replies over 4.5 MB, and an island may have ten parts
if (!['dankook', 'kkuber-land', 'future-city'].includes(id)) throw Error('Name one island: dankook, kkuber-land or future-city');
const folder = `.local-only/${id}/`, out = 'assets/islands/';
const step = (accessor, unit) => { const a = accessor?.getArray(); if (a instanceof Float32Array) { for (let i = 0; i < a.length; i++) a[i] = Math.round(a[i] * unit) / unit; accessor.setArray(a); } };

await MeshoptEncoder.ready;
const io = new NodeIO().setLogger(new Logger(Logger.Verbosity.ERROR)).registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(given || `${folder}${id}.glb`), root = doc.getRoot();
if (id === 'kkuber-land') { const scene = root.getDefaultScene() || root.listScenes()[0]; scene.setExtras({ ...scene.getExtras(), rides: await readFile(`${folder}rides.json`, 'utf8') }); }
// A 2 mm grid cannot be seen (4 mm on the largest island), and equal low bits pack well. Positions stay floats: the sea reads them.
const fine = id === 'future-city' ? 256 : 512;
for (const mesh of root.listMeshes()) for (const part of mesh.listPrimitives()) { step(part.getAttribute('POSITION'), fine); step(part.getAttribute('TEXCOORD_0'), fine * 2); }
// Thousands of placed things: a millimetre and a hundredth of a degree are enough, and the name is needed once.
const cut = (list, unit) => list.map((v) => Math.round(v * unit) / unit);
if (id === 'future-city') for (const node of root.listNodes()) {
  node.setTranslation(cut(node.getTranslation(), 1e3)).setRotation(cut(node.getRotation(), 1e4)).setScale(cut(node.getScale(), 1e3));
  const { used, ...facts } = node.getExtras(); if (facts.name) { node.setName(''); facts.name = facts.name.replace(/^((?:tree|lamp|road|mover)-.*)\.\d+$/, '$1'); } node.setExtras(facts);
}
// Materials keep their names, because the viewer picks shaders by name.
await doc.transform(dedup({ keepUniqueNames: true }), prune({ keepExtras: true, keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 82 }),
  weld(), reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ pattern: /^NORMAL/, quantizeNormal: 8 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const bytes = Buffer.from(await io.writeBinary(doc));

await mkdir(out, { recursive: true });
for (const name of await readdir(out)) if (name.startsWith(`${id}.`)) await unlink(out + name);
let sent = 0;
for (let i = 0, at = 0; at < bytes.length; i++, at += PART) {
  const small = brotliCompressSync(bytes.subarray(at, at + PART), { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24 } });
  sent += small.length; await writeFile(`${out}${id}.${i}.br`, small);
}
console.log(`${id}: ${(bytes.length / 1e6).toFixed(1)} MB, sent as ${(sent / 1e6).toFixed(1)} MB`);
