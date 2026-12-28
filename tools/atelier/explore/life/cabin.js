// The inside of a carriage, seen only from your seat: floor, benches, window posts, and straps from the rail. x runs forward, z to the right.
import * as THREE from 'three';
import { carve } from './props.js';

const pearl = 0xf4ecdc, mint = 0x6fb7a5, seat = 0x3f8f9a, steel = 0xb9c1c8, wood = 0xc99a62;
export function cabin(long = 9, half = 1.42, floor = 1.12, top = 3.32) {
  const root = new THREE.Group(), h = top - floor;
  root.add(carve((k) => {
    k.box(wood, 0, floor - 0.04, 0, long, 0.08, half * 2, undefined, 0); k.box(pearl, 0, top + 0.03, 0, long, 0.06, half * 2, undefined, 0); for (const z of [-0.55, 0.55]) k.box(0xfff6d0, 0, top - 0.01, z, long - 0.6, 0.03, 0.2, undefined, 0);
    for (const s of [-1, 1]) {
      const z = s * half; k.box(pearl, 0, floor + 0.4, z, long, 0.8, 0.07, undefined, 0); k.box(mint, 0, floor + 0.83, z - s * 0.03, long, 0.07, 0.13, undefined, 0); k.box(pearl, 0, top - 0.17, z, long, 0.36, 0.07, undefined, 0);
      for (let x = -long / 2; x <= long / 2 + 0.01; x += long / 4) k.box(pearl, x, floor + h / 2, z, 0.15, h, 0.09, undefined, 0);
      for (const x of [-long / 4, long / 4]) { k.box(seat, x, floor + 0.42, s * (half - 0.27), long / 2 - 0.7, 0.14, 0.46, undefined, 0); k.box(seat, x, floor + 0.7, s * (half - 0.08), long / 2 - 0.7, 0.32, 0.1, undefined, 0); k.box(pearl, x, floor + 0.18, s * (half - 0.2), long / 2 - 0.8, 0.36, 0.28, undefined, 0); }
      k.pole(steel, 0, top - 0.34, s * 0.72, 0.018, long - 0.3, { rz: Math.PI / 2 }); for (const x of [-long / 2 + 0.4, 0, long / 2 - 0.4]) { k.pole(steel, x, top - 0.17, s * 0.72, 0.016, 0.36); k.pole(steel, x, floor + h / 2, s * (half - 0.52), 0.02, h); }
    }
    for (const s of [-1, 1]) { k.box(pearl, s * long / 2, floor + h / 2, 0, 0.07, h, half * 2, undefined, 0); k.box(mint, s * (long / 2 - 0.05), floor + 0.98, 0, 0.05, 1.94, 0.84, undefined, 0); k.box(0x9fd4dc, s * (long / 2 - 0.08), floor + 1.35, 0, 0.03, 0.8, 0.5, undefined, 0); }
  }, 'cabin'));
  const strap = carve((k) => { k.box(0x7a5a45, 0, -0.12, 0, 0.03, 0.24, 0.012); const g = new THREE.TorusGeometry(0.075, 0.014, 8, 18); k.put(g, 0xfff4da, 0, -0.31, 0); g.dispose(); }, 'strap'), straps = new THREE.InstancedMesh(strap.geometry, strap.material, 24), m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(), axis = new THREE.Vector3(1, 0, 0); straps.frustumCulled = false; root.add(straps);
  /** Straps hang straight down and lean a little when the carriage sways. */
  root.sway = (t) => { for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1; q.setFromAxisAngle(axis, 0.05 * Math.sin(t * 2.1 + i * 0.4)); straps.setMatrixAt(i, m.compose(at.set(-long / 2 + 0.7 + (i >> 1) * (long - 1.4) / 11, top - 0.36, s * 0.72), q, one)); } straps.instanceMatrix.needsUpdate = true; }; root.sway(0);
  return root;
}
