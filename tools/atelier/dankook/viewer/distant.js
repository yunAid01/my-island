// Far trees, flowers and small things: a simpler shape at a distance, nothing at all once they are smaller than a dot.
import * as THREE from 'three';
import { light } from './cargo.js';

const NEAR = light ? 55 : 170, DOT = light ? 0.0045 : 0.0018, plain = new Map();

function build(source, corners, faces) {                  // corners: lists of old vertices that become one, with an optional push outward
  const g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(source.attributes)) {
    const n = a.itemSize, out = new Float32Array(corners.length * n), mean = name === 'position' || name === 'normal';
    corners.forEach(({ from, centre, grow }, i) => {
      const use = mean ? from : from.slice(0, 1);
      for (let k = 0; k < n; k++) { let v = 0; for (const j of use) v += a.getComponent(j, k); v /= use.length; out[i * n + k] = name === 'position' && centre ? centre[k] + (v - centre[k]) * grow : v; }
    });
    g.setAttribute(name, new THREE.BufferAttribute(out, n));
  }
  g.normalizeNormals(); g.setIndex(faces); g.boundingSphere = source.boundingSphere; return g;
}
/** Solid shapes: corners that sit close together merge into one. */
function lump(source) {
  const p = source.attributes.position, step = source.boundingSphere.radius * 0.42, at = new Map(), corners = [], of = [], faces = [];
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v / step)).join();
    if (!at.has(k)) { at.set(k, corners.length); corners.push({ from: [] }); }
    of[i] = at.get(k); corners[of[i]].from.push(i);
  }
  const x = source.index.array, seen = new Set();
  for (let i = 0; i < x.length; i += 3) { const f = [of[x[i]], of[x[i + 1]], of[x[i + 2]]], k = [...f].sort().join(); if (f[0] !== f[1] && f[1] !== f[2] && f[2] !== f[0] && !seen.has(k)) { seen.add(k); faces.push(...f); } }
  return build(source, corners, faces);
}
/** Leaf cards: one in three stays, grown to cover for the others. */
function cards(source) {
  const p = source.attributes.position, x = source.index.array, up = Array.from({ length: p.count }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < x.length; i += 3) { up[root(x[i + 1])] = root(x[i]); up[root(x[i + 2])] = root(x[i]); }
  const groups = new Map(); for (let i = 0; i < p.count; i++) { const r = root(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); }
  const corners = [], of = new Map(), faces = []; let n = 0;
  for (const list of groups.values()) {
    if (n++ % 3) continue;
    const centre = [0, 1, 2].map((k) => list.reduce((s, i) => s + p.getComponent(i, k), 0) / list.length);
    for (const i of list) { of.set(i, corners.length); corners.push({ from: [i], centre, grow: 1.65 }); }
  }
  for (let i = 0; i < x.length; i += 3) if (of.has(x[i])) faces.push(of.get(x[i]), of.get(x[i + 1]), of.get(x[i + 2]));
  return build(source, corners, faces);
}
function simpler(mesh) {
  const g = mesh.geometry, leaf = /^foliage/.test(mesh.material.name), soft = /^(leaf|bark|rock|hedge|rose|bloom|skin)/.test(mesh.material.name);
  if (!g.index || !(leaf || soft) || g.index.count < 180) return g;
  if (!plain.has(g)) { if (!g.boundingSphere) g.computeBoundingSphere(); plain.set(g, leaf ? cards(g) : lump(g)); }
  return plain.get(g);
}
export function distant(scene, camera) {
  const cells = []; let next = 0;
  scene.traverse((o) => {
    if (!o.isInstancedMesh || !o.frustumCulled) return;
    if (!o.boundingSphere) o.computeBoundingSphere(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const m = new THREE.Matrix4(); o.getMatrixAt(0, m);
    if (light && /^foliage/.test(o.material.name)) o.castShadow = false;          // the solid heart of the tree still casts one
    cells.push({ mesh: o, full: o.geometry, far: simpler(o), size: o.geometry.boundingSphere.radius * m.getMaxScaleOnAxis() });
  });
  return () => {
    const now = performance.now(); if (now < next) return; next = now + 200;
    for (const c of cells) { const d = c.mesh.boundingSphere.distanceToPoint(camera.position); c.mesh.visible = d < 30 || c.size / d > DOT; c.mesh.geometry = d > NEAR ? c.far : c.full; }
  };
}
