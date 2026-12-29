// Far fewer draw calls: standing things of plain paint that share a square become one mesh that carries its colours in its corners.
// Glass, brick and other special surfaces are joined per material. The originals stay, unseen, for footing and names.
import * as THREE from 'three';
import { owner } from '../../dankook/viewer/placement.js';
import { bundle } from '../../future-city/viewer/bundle.js';

const CELL = 90, SPECIAL = /^(glass|lamp|bulb|letters|foliage|leaf|pool|pond|water|fall|sea|campus)/, WOOD = /^(timber|wood|deck|half-timber|shingle)/;
const paints = [false, true].map((wood) => new THREE.MeshStandardMaterial({ name: wood ? 'timber-paint' : 'paint', vertexColors: true, roughness: 0.85 }));

function pour(list, material) {
  const box = new THREE.Box3(), p = new THREE.Vector3(), turn = new THREE.Matrix3(); let corners = 0, edges = 0;
  for (const m of list) { corners += m.geometry.attributes.position.count; edges += m.geometry.index.count; box.expandByObject(m); }
  const mid = box.getCenter(new THREE.Vector3()), at = new Float32Array(corners * 3), way = new Int8Array(corners * 4), tint = new Uint8Array(corners * 4), index = new Uint32Array(edges); let v = 0, e = 0;
  for (const m of list) {
    const { position, normal } = m.geometry.attributes, x = m.geometry.index, c = m.material.color; turn.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld).sub(mid).toArray(at, (v + i) * 3);
      p.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize(); const k = (v + i) * 4;
      way[k] = p.x * 127; way[k + 1] = p.y * 127; way[k + 2] = p.z * 127; tint[k] = c.r * 255 + 0.5; tint[k + 1] = c.g * 255 + 0.5; tint[k + 2] = c.b * 255 + 0.5; tint[k + 3] = 255;
    }
    for (let i = 0; i < x.count; i++) index[e + i] = x.getX(i) + v;
    v += position.count; e += x.count;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(way, 4), 3, 0, true)); g.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(tint, 4), 3, 0, true));
  const mesh = new THREE.Mesh(g, material); mesh.position.copy(mid); return mesh;
}

/** kinds: owner prefixes that keep to themselves, because each is hidden at its own distance. Returns the meshes made for each of them. */
export function paintbox(scene, solid, moves, dress, kinds) {
  const groups = new Map(), special = new Map(), made = new Map(kinds.map((k) => [k, []])), c = new THREE.Vector3(); paints.forEach(dress);
  for (const m of solid) {
    const name = owner(m); if (m.isInstancedMesh || !m.geometry.index || moves.test(name) || m.material.transparent) continue;
    const kind = kinds.find((k) => name.startsWith(k)) ?? '', mat = m.material.name;
    if (m.material.map || SPECIAL.test(mat) || m.matrixWorld.determinant() < 0) { if (!special.has(kind)) special.set(kind, []); special.get(kind).push(m); continue; }
    m.geometry.computeBoundingBox(); m.geometry.boundingBox.getCenter(c).applyMatrix4(m.matrixWorld);
    const key = [kind, WOOD.test(mat), m.castShadow, Math.round(c.x / CELL), Math.round(c.z / CELL)].join('/');
    if (!groups.has(key)) groups.set(key, { kind, wood: WOOD.test(mat), list: [] }); groups.get(key).list.push(m);
  }
  for (const { kind, wood, list } of groups.values()) {
    const mesh = pour(list, paints[+wood]); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = true; mesh.userData.name = 'paintbox'; mesh.updateMatrixWorld(); scene.add(mesh); made.get(kind)?.push(mesh);
    for (const m of list) { m.visible = false; m.geometry.deleteAttribute('normal'); }          // footing needs only the corners
  }
  for (const [kind, list] of special) { const n = scene.children.length; bundle(scene, list); made.get(kind)?.push(...scene.children.slice(n), ...list.filter((m) => m.visible)); }
  return made;
}
