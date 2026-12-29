// Fewer draw calls: standing things that share a material and a square of the map (larger on phones) are drawn as one mesh. The originals stay, unseen, for footing and names.
import * as THREE from 'three';
import { light } from '../../dankook/viewer/cargo.js';

const CELL = light ? 160 : 100, FULL = 32767;

function join(list) {
  const box = new THREE.Box3(), p = new THREE.Vector3(), turn = new THREE.Matrix3(), first = list[0].geometry.attributes; let corners = 0, edges = 0;
  for (const m of list) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); corners += m.geometry.attributes.position.count; edges += m.geometry.index.count; }
  const mid = box.getCenter(new THREE.Vector3()), size = box.getSize(p), half = Math.max(size.x, size.y, size.z) / 2 || 1;
  const at = new Int16Array(corners * 4), way = new Int8Array(corners * 4), index = new Uint32Array(edges), more = Object.entries(first).filter(([n]) => n !== 'position' && n !== 'normal').map(([n, a]) => [n, a, new a.array.constructor(corners * a.itemSize)]);
  let v = 0, e = 0;
  for (const m of list) {
    const { attributes: a, index: x } = m.geometry; turn.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < a.position.count; i++) {
      p.fromBufferAttribute(a.position, i).applyMatrix4(m.matrixWorld).sub(mid).multiplyScalar(FULL / half); at.set([Math.round(p.x), Math.round(p.y), Math.round(p.z)], (v + i) * 4);
      p.fromBufferAttribute(a.normal, i).applyMatrix3(turn).normalize().multiplyScalar(127); way.set([Math.round(p.x), Math.round(p.y), Math.round(p.z)], (v + i) * 4);
      for (const [n, b, out] of more) for (let k = 0; k < b.itemSize; k++) out[(v + i) * b.itemSize + k] = b.normalized ? THREE.MathUtils.normalize(a[n].getComponent(i, k), out) : a[n].getComponent(i, k);
    }
    for (let i = 0; i < x.count; i++) index[e + i] = x.getX(i) + v;
    v += a.position.count; e += x.count;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(at, 4), 3, 0, true)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(way, 4), 3, 0, true));
  for (const [n, b, out] of more) g.setAttribute(n, new THREE.BufferAttribute(out, b.itemSize, b.normalized));
  g.setIndex(new THREE.BufferAttribute(index, 1)); const mesh = new THREE.Mesh(g, list[0].material); mesh.position.copy(mid); mesh.scale.setScalar(half); return mesh;
}

/** meshes: single, unmoving meshes. Returns how many draw calls they need now. */
export function bundle(scene, meshes) {
  const groups = new Map(), c = new THREE.Vector3(); let calls = 0;
  for (const m of meshes) {
    if (!m.geometry.index || m.matrixWorld.determinant() < 0) { calls++; continue; }
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); c.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);
    const kind = Object.entries(m.geometry.attributes).map(([n, a]) => `${n}${a.itemSize}${a.array.constructor.name}${a.normalized}`).sort().join(), key = [m.material.uuid, m.castShadow, kind, Math.round(c.x / CELL), Math.round(c.z / CELL)].join('/');
    if (!groups.has(key)) groups.set(key, []); groups.get(key).push(m);
  }
  for (const list of groups.values()) {
    calls++; if (list.length < 2) continue;
    const mesh = join(list); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = true; mesh.userData.name = 'bundle'; mesh.updateMatrixWorld(); scene.add(mesh); for (const m of list) m.visible = false;
  }
  return calls;
}
