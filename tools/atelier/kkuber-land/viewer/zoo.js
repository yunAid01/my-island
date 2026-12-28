// The living animals of 꾸버랜드. The model only marks where each one stands; bodies, coats and movement come from src/render/zoo,
// the same animals that live in the zoo on 꾸익섬.
import * as THREE from 'three';
import { herd, mixed } from '../../../../src/render/zoo/herd.ts';
import { light } from '../../dankook/viewer/cargo.js';
import { near } from '../../explore/near.js';
import { yards } from './yards.js';

const THINGS = /^(tree|bench|lamp|truck|planter|stall)/, bits = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const land = bits(yards.land), shallow = bits(yards.shallow);
const free = (grid, x, z) => { const i = Math.round((x - yards.x) / yards.step), j = Math.round((-z - yards.y) / yards.step), n = j * yards.wide + i; return i >= 0 && j >= 0 && i < yards.wide && j < yards.high && (grid[n >> 3] >> (7 - (n & 7)) & 1) === 1; };

/** Takes the stand-ins out of the model before it is placed, and notes what grows and stands in their yards. */
export function census(root) {
  const spots = [], things = [], at = new THREE.Vector3(), way = new THREE.Vector3(); root.updateMatrixWorld(true);
  root.traverse((o) => {
    const name = o.userData.name; if (!name) return; o.getWorldPosition(at);
    if (name.startsWith('animal-')) { way.setFromMatrixColumn(o.matrixWorld, 0); spots.push({ o, kind: name.slice(7).replace(/\.\d+$/, ''), x: at.x, y: at.y, z: at.z, yaw: Math.atan2(way.x, way.z) }); }
    else if (THINGS.test(name) && at.x > yards.x) things.push({ x: at.x, z: at.z, r: /^truck/.test(name) ? 3.6 : 0.55 });
  });
  for (const s of spots) { s.o.removeFromParent(); delete s.o; }
  return { spots, things };
}
export function zoo({ spots, things }, floor) {
  const earth = near(floor), ground = (x, z) => earth.height(x, z, 1e4) ?? 0, cells = new Map(), cell = (x, z) => `${Math.floor(x / 8)},${Math.floor(z / 8)}`;
  for (const t of things) { const k = cell(t.x, t.z); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(t); }
  const clear = (x, z, wide) => { for (const a of [-8, 0, 8]) for (const b of [-8, 0, 8]) for (const t of cells.get(cell(x + a, z + b)) ?? []) if (Math.hypot(t.x - x, t.z - z) < wide + t.r) return false; return true; };
  /** A straight walk over open grass, or through shallow water, with nothing in the way. */
  const open = (grid) => (x0, z0, x1, z1, wide) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0)) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (!free(grid, x, z) || !clear(x, z, wide)) return false; } return true; };
  const grass = { ground, open: open(land) }, wade = { ground, open: open(shallow) }, seal = spots.find((s) => s.kind === 'seal');
  const pool = seal && { ground, open: () => false, pool: { x: 263, z: 108, rx: 8.2, rz: 4.8, level: seal.y + 0.08 } }, kept = [], room = { elephant: 5, giraffe: 4, rhino: 4 };
  for (const s of spots) {                                  // grown animals need more elbow room than their markers had
    const wide = room[s.kind] ?? 2.6, yard = s.kind === 'seal' ? pool : s.kind === 'flamingo' && !free(land, s.x, s.z) ? wade : grass;
    const fits = (x, z) => yard.open(x, z, x, z, 1) && kept.every((o) => Math.hypot(o.x - x, o.z - z) > Math.max(wide, room[o.kind] ?? 0));
    if (yard === grass && s.kind !== 'panda') for (let r = 0; r < 30; r += 1.5) { const a = r * 2.4, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; if (fits(x, z)) { s.x = x; s.z = z; break; } }
    kept.push({ ...s, yard });
  }
  const animals = herd(mixed(kept), light ? { near: 48, most: 9 } : { near: 85, most: 24 });
  return {
    ...animals,
    /** `me`: the walker, when somebody is out walking. */
    tick(dt, t, eye, me) {
      animals.step(dt, t, eye, me); const push = me && animals.beside(me.x, me.z);      // nobody walks through an elephant
      if (push && clear(me.x + push.x, me.z + push.z, 0.4)) { me.x += push.x; me.z += push.z; }
    },
  };
}
