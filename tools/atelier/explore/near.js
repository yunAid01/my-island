// Quick answers about what is close by: the ground under a foot, the wall ahead. Triangles are kept in 12 m squares,
// and a tree or lamp that is repeated a thousand times is only worked out in the squares someone walks into.
import * as THREE from 'three';

const CELL = 12, BIG = 900;
const key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;

export function near(meshes) {
  const squares = new Map(), large = [], v = new THREE.Vector3(), ball = new THREE.Sphere();
  const square = (k) => { let s = squares.get(k); if (!s) squares.set(k, s = { things: [], some: [], flat: null }); return s; };
  const spread = (x0, x1, z0, z1, put) => { for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) put(square(`${i},${j}`)); };
  /** Every triangle of one placed shape: nine numbers in world space. */
  function each(geometry, matrix, take, one = -1) {
    const p = geometry.attributes.position, x = geometry.index, n = one < 0 ? x ? x.count : p.count : one + 3, t = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = Math.max(0, one); i < n; i += 3) {
      for (let c = 0; c < 3; c++) { v.fromBufferAttribute(p, x ? x.getX(i + c) : i + c).applyMatrix4(matrix); t[c * 3] = v.x; t[c * 3 + 1] = v.y; t[c * 3 + 2] = v.z; }
      take(t, i);
    }
  }
  function add(mesh) {
    const g = mesh.geometry, count = (g.index ? g.index.count : g.attributes.position.count) / 3; mesh.updateWorldMatrix(true, false);
    if (!mesh.isInstancedMesh && count > BIG) {
      const id = large.push([g, mesh.matrixWorld]) - 1;
      each(g, mesh.matrixWorld, (t, i) => spread(Math.min(t[0], t[3], t[6]), Math.max(t[0], t[3], t[6]), Math.min(t[2], t[5], t[8]), Math.max(t[2], t[5], t[8]), (s) => s.some.push(id, i)));
      return;
    }
    if (!g.boundingSphere) g.computeBoundingSphere();
    for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
      const matrix = new THREE.Matrix4(); if (mesh.isInstancedMesh) mesh.getMatrixAt(i, matrix); matrix.premultiply(mesh.matrixWorld);
      ball.copy(g.boundingSphere).applyMatrix4(matrix); const { center: c, radius: r } = ball;
      spread(c.x - r, c.x + r, c.z - r, c.z + r, (s) => s.things.push([g, matrix]));
    }
  }
  for (const m of meshes) add(m);
  function faces(k) {
    const s = squares.get(k); if (!s) return null;
    if (!s.flat) {
      const [i, j] = k.split(',').map(Number), x0 = i * CELL, z0 = j * CELL, all = [], keep = (t) => all.push(Float32Array.from(t));
      for (let n = 0; n < s.some.length; n += 2) each(...large[s.some[n]], keep, s.some[n + 1]);
      for (const [g, m] of s.things) each(g, m, (t) => { if (Math.max(t[0], t[3], t[6]) >= x0 && Math.min(t[0], t[3], t[6]) <= x0 + CELL && Math.max(t[2], t[5], t[8]) >= z0 && Math.min(t[2], t[5], t[8]) <= z0 + CELL) keep(t); });
      s.flat = new Float32Array(all.length * 9); all.forEach((f, n) => s.flat.set(f, n * 9)); s.things = s.some = null;
    }
    return s.flat;
  }
  return {
    /** Highest walkable surface under (x, z) that is not above `from`. */
    height(x, z, from) {
      const f = faces(key(x, z)); let best;
      if (f) for (let i = 0; i < f.length; i += 9) {
        const ax = f[i], az = f[i + 2], bx = f[i + 3] - ax, bz = f[i + 5] - az, cx = f[i + 6] - ax, cz = f[i + 8] - az, d = bx * cz - cx * bz;
        if (Math.abs(d) < 1e-9) continue;
        const px = x - ax, pz = z - az, u = (px * cz - cx * pz) / d, w = (bx * pz - px * bz) / d; if (u < -1e-6 || w < -1e-6 || u + w > 1 + 1e-6) continue;
        const y = f[i + 1] + u * (f[i + 4] - f[i + 1]) + w * (f[i + 7] - f[i + 1]); if (y <= from && (best === undefined || y > best)) best = y;
      }
      return best;
    },
    /** First thing along a ray: its distance and the way its surface faces, or null. */
    ray(o, d, far) {
      let best = null, last = ''; const step = CELL / 3;
      for (let s = 0; s <= far + step; s += step) {
        const k = key(o.x + d.x * Math.min(s, far), o.z + d.z * Math.min(s, far)); if (k === last) continue; last = k;
        const f = faces(k); if (!f) continue;
        for (let i = 0; i < f.length; i += 9) {
          const ax = f[i], ay = f[i + 1], az = f[i + 2], ex = f[i + 3] - ax, ey = f[i + 4] - ay, ez = f[i + 5] - az, gx = f[i + 6] - ax, gy = f[i + 7] - ay, gz = f[i + 8] - az;
          const px = d.y * gz - d.z * gy, py = d.z * gx - d.x * gz, pz = d.x * gy - d.y * gx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-9) continue;
          const tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
          const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, w = (d.x * qx + d.y * qy + d.z * qz) / det; if (w < 0 || u + w > 1) continue;
          const t = (gx * qx + gy * qy + gz * qz) / det; if (t < 0 || t > far || best && t >= best.t) continue;
          const nx = ey * gz - ez * gy, nz = ex * gy - ey * gx, side = nx * d.x + nz * d.z > 0 ? -1 : 1, long = Math.hypot(nx, nz) || 1; best = { t, x: nx / long * side, z: nz / long * side };
        }
      }
      return best;
    },
  };
}
