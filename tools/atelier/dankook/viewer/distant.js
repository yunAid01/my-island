// Far trees, flowers and small things: a simpler shape at a distance, nothing at all once they are smaller than a dot.
import * as THREE from 'three';
import { light } from './cargo.js';
import { crowd } from './crowd.js';

const NEAR = light ? 55 : 170, HAZY = light ? 300 : 800, DOT = light ? 0.0045 : 0.0018, plain = new Map(), dots = new Map();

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
function lump(source, near = 0.42) {
  const p = source.attributes.position, step = source.boundingSphere.radius * near, at = new Map(), corners = [], of = [], faces = [];
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v / step)).join();
    if (!at.has(k)) { at.set(k, corners.length); corners.push({ from: [] }); }
    of[i] = at.get(k); corners[of[i]].from.push(i);
  }
  const x = source.index.array, seen = new Set();
  for (let i = 0; i < x.length; i += 3) { const f = [of[x[i]], of[x[i + 1]], of[x[i + 2]]], k = [...f].sort().join(); if (f[0] !== f[1] && f[1] !== f[2] && f[2] !== f[0] && !seen.has(k)) { seen.add(k); faces.push(...f); } }
  return build(source, corners, faces);
}
/** Leaf cards: one in three (or fewer) stays, grown to cover for the others. */
function cards(source, few = 3, grow = 1.65) {
  const p = source.attributes.position, x = source.index.array, up = Array.from({ length: p.count }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < x.length; i += 3) { up[root(x[i + 1])] = root(x[i]); up[root(x[i + 2])] = root(x[i]); }
  const groups = new Map(); for (let i = 0; i < p.count; i++) { const r = root(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); }
  const corners = [], of = new Map(), faces = []; let n = 0;
  for (const list of groups.values()) {
    if (n++ % few) continue;
    const centre = [0, 1, 2].map((k) => list.reduce((s, i) => s + p.getComponent(i, k), 0) / list.length);
    for (const i of list) { of.set(i, corners.length); corners.push({ from: [i], centre, grow }); }
  }
  for (let i = 0; i < x.length; i += 3) if (of.has(x[i])) faces.push(of.get(x[i]), of.get(x[i + 1]), of.get(x[i + 2]));
  return build(source, corners, faces);
}
/** A trunk merged like a lump would shrink to a line and leave its crown hanging in the air: five plain sides instead. Null when it is no trunk. */
function trunk(source) {
  const p = source.attributes.position; let lo = Infinity, hi = -Infinity; for (let i = 0; i < p.count; i++) { lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i)); }
  const slice = (a, b) => { const l = []; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - lo) / (hi - lo); if (t >= a && t <= b) l.push(i); } const n = l.length || 1, x = l.reduce((s, i) => s + p.getX(i), 0) / n, z = l.reduce((s, i) => s + p.getZ(i), 0) / n; return { n: l.length, x, z, r: l.reduce((s, i) => s + Math.hypot(p.getX(i) - x, p.getZ(i) - z), 0) / n }; };
  const foot = slice(0, 0.2), head = slice(0.75, 1); if (!foot.n || !head.n || foot.r > (hi - lo) * 0.18) return null;
  const g = new THREE.BufferGeometry(), at = [], out = [], faces = [], top = Math.min(foot.r * 0.7, head.r);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), j = (i + 1) % 5; at.push(foot.x + c * foot.r, lo, foot.z + s * foot.r, head.x + c * top, lo + (hi - lo) * 0.88, head.z + s * top); out.push(c, 0, s, c, 0, s); faces.push(i * 2, i * 2 + 1, j * 2 + 1, i * 2, j * 2 + 1, j * 2); }
  for (const [name, a] of Object.entries(source.attributes)) { const n = a.itemSize; g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(name === 'position' ? at : name === 'normal' ? out : Array.from({ length: 10 * n }, (_, i) => a.getComponent(0, i % n))), n)); }
  g.setIndex(faces); g.boundingSphere = source.boundingSphere; return g;
}
function simpler(mesh) {
  const g = mesh.geometry, leaf = /^foliage/.test(mesh.material.name), soft = /^(leaf|bark|rock|hedge|rose|bloom|skin)/.test(mesh.material.name);
  if (!g.index || !(leaf || soft) || g.index.count < 180) return g;
  if (!plain.has(g)) { if (!g.boundingSphere) g.computeBoundingSphere(); plain.set(g, leaf ? cards(g) : (/^bark/.test(mesh.material.name) && trunk(g)) || lump(g)); }
  return plain.get(g);
}
/** Farther still: fewer, larger leaf cards, and a dark heart that only has to fill the gaps between them. */
function hazy(mesh, far) {
  const g = mesh.geometry, leaf = /^foliage/.test(mesh.material.name); if (far === g || !(leaf || mesh.material.name === 'leaf-core')) return far;
  if (!dots.has(g)) { const h = leaf ? cards(g, 6, 2.3) : lump(g, 0.8); dots.set(g, h.index.count >= 24 && h.index.count < far.index.count ? h : far); }
  return dots.get(g);
}
export function distant(scene, camera) {
  const cells = []; let next = 0;
  scene.traverse((o) => {
    if (!o.isInstancedMesh || !o.frustumCulled) return;
    if (!o.boundingSphere) o.computeBoundingSphere(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const m = new THREE.Matrix4(); o.getMatrixAt(0, m);
    if (light && /^foliage/.test(o.material.name)) o.castShadow = false;          // the solid heart of the tree still casts one
    const far = simpler(o); cells.push({ mesh: o, full: o.geometry, far, last: hazy(o, far), size: o.geometry.boundingSphere.radius * m.getMaxScaleOnAxis() });
  });
  return () => {
    const now = performance.now(); if (now < next) return; next = now + 200;
    for (const c of cells) {
      const d = c.mesh.boundingSphere.distanceToPoint(camera.position), seen = d < 30 || c.size / d > DOT, mixed = seen && d < NEAR && c.far !== c.full;
      if (mixed) { c.mesh.geometry = c.full; (c.crowd ??= crowd(c.mesh, c.far)).show(camera.position, NEAR + c.size); } else c.crowd?.hide();      // the crowd copies its near shape from the mesh
      c.mesh.visible = seen && !mixed; c.mesh.geometry = c.mesh.boundingSphere.center.distanceTo(camera.position) > HAZY ? c.last : d > NEAR ? c.far : c.full;
    }
  };
}
