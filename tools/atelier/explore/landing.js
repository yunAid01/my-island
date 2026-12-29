import { stride } from './follow.js';

/** The nearest open spot round a point: ground underfoot, sky above, room to turn. */
export function landing(p, floor, solid, sea, fits = () => true) {
  for (let r = 0; r < 90; r += 3) for (let i = 0, n = r ? Math.ceil(r * 1.4) : 1; i < n; i++) {
    const a = i / n * Math.PI * 2, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, y = floor.height(x, z, 1e4); if (y === undefined || y < sea + 0.4) continue;
    const at = { x, y, z }; if (!fits(at) || solid.ray({ x, y: y + 0.4, z }, { x: 0, y: 1, z: 0 }, 60)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dz]) => stride(at, dx * 0.9, dz * 0.9, floor, solid, sea))) return at;
  }
  return null;
}
