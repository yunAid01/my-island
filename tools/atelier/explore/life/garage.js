// Wheels made for the islands: a scooter and a striped cart from the campus, a bubble car from the city, and its patrol car.
import * as THREE from 'three';
import { landVehicle } from '../../../../src/render/vehicles/land-vehicles.ts';
import { shade } from '../shade.js';
import { carve } from './props.js';

const cream = 0xfff4da, dark = 0x3a3540, steel = 0xb5bdc9, gold = 0xffc84a, leather = 0x9a5b3a, side = Math.PI / 2;
const wheel = (r, w, rim = cream) => (k) => { const disc = (c, q, wide) => { const g = new THREE.CylinderGeometry(q, q, wide, 22); k.put(g, c, 0, 0, 0, { rz: side }); g.dispose(); }; disc(dark, r, w); disc(rim, r * 0.64, w + 0.03); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.box(dark, 0, Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, w + 0.035, r * 0.17, r * 0.17, { rx: a }); } k.pole(gold, 0, 0, 0, r * 0.16, w + 0.06, { rz: side }); };
const lamp = (k, x, y, z, r) => { k.pole(steel, x, y, z, r, 0.07, { rx: side }); k.ball(0xfff3b8, x, y, z + 0.035, r * 0.8, r * 0.8, r * 0.35); };

/** A body on four or two rolling wheels. The front ones turn with the steering. */
function chassis(name, draw, r, w, places, seat, rim) {
  const root = new THREE.Group(), tyre = carve(wheel(r, w, rim), `${name}-wheel`), wheels = places.map(([x, z]) => { const fork = new THREE.Group(), hub = new THREE.Group(); fork.position.set(x, r, z); hub.add(tyre.clone()); fork.add(hub); root.add(fork); return { fork, hub, front: z > 0 }; });
  root.name = `isle-${name}`; root.add(carve(draw, `${name}-body`));
  return { root, seat, phase: () => 0, move(_, far, steer) { for (const { fork, hub, front } of wheels) { hub.rotation.x += far / r; if (front) fork.rotation.y = 0.34 * steer; } } };
}
const scooter = (k) => {
  const mint = 0x6fc3b2; k.box(mint, 0, 0.36, 0.12, 0.42, 0.1, 0.8); k.box(dark, 0, 0.42, 0.2, 0.36, 0.03, 0.58); for (const s of [-1, 1]) k.box(dark, s * 0.36, 0.44, 0.39, 0.34, 0.05, 0.36);   // where the feet rest
  k.ball(mint, 0, 0.52, -0.5, 0.29, 0.3, 0.44); k.box(leather, 0, 0.74, -0.24, 0.44, 0.13, 0.78); k.ball(leather, 0, 0.77, -0.56, 0.22, 0.09, 0.16); k.box(cream, 0, 0.5, -0.93, 0.16, 0.12, 0.05); k.ball(0xef6a5a, 0, 0.62, -0.93, 0.07, 0.05, 0.03);
  k.box(mint, 0, 0.7, 0.62, 0.46, 0.7, 0.08, { rx: -0.22 }); k.box(cream, 0, 0.72, 0.67, 0.16, 0.6, 0.05, { rx: -0.22 }); k.tube(steel, 0.036, [[0, 0.3, 0.76], [0, 1.1, 0.5]]); k.tube(steel, 0.034, [[-0.5, 1.156, 0.472], [0.5, 1.156, 0.472]]); for (const s of [-1, 1]) { k.pole(dark, s * 0.38, 1.156, 0.472, 0.055, 0.24, { rz: side }); k.tube(steel, 0.014, [[s * 0.47, 1.16, 0.48], [s * 0.54, 1.36, 0.53]]); k.ball(steel, s * 0.54, 1.41, 0.53, 0.09, 0.06, 0.03); }
  lamp(k, 0, 1.06, 0.62, 0.12); k.ball(mint, 0, 0.52, 0.8, 0.12, 0.09, 0.3, { rx: 0.25 }); k.tube(steel, 0.02, [[-0.12, 0.98, 0.66], [0, 0.98, 0.94], [0.12, 0.98, 0.66]]); for (let i = 0; i < 4; i++) k.box(i % 2 ? 0xd9a45c : 0xc08a45, 0, 0.84 + i * 0.065, 0.92, 0.4 + i * 0.02, 0.06, 0.28 + i * 0.015); k.box(0xef6a5a, 0.06, 1.1, 0.92, 0.2, 0.1, 0.16); k.box(cream, 0.06, 1.155, 0.92, 0.2, 0.015, 0.05);
};
const cart = (k) => {
  const green = 0x3f8f78; k.box(green, 0, 0.42, 0, 1.36, 0.16, 2.3); k.box(0xd9b98a, 0, 0.51, 0.35, 1.18, 0.03, 0.9); k.box(green, 0, 0.72, 1.0, 1.3, 0.5, 0.3, { rx: -0.16 }); k.box(cream, 0, 0.76, 1.165, 0.9, 0.12, 0.03, { rx: -0.16 }); for (const s of [-1, 1]) { lamp(k, s * 0.48, 0.7, 1.17, 0.12); k.ball(green, s * 0.62, 0.62, 0.86, 0.14, 0.09, 0.4); k.ball(green, s * 0.62, 0.62, -0.84, 0.14, 0.09, 0.4); }
  k.box(green, 0, 0.6, -0.3, 1.24, 0.24, 0.66); k.box(cream, 0, 0.76, -0.12, 1.2, 0.13, 0.62); k.box(cream, 0, 1.1, -0.48, 1.2, 0.52, 0.12, { rx: -0.13 }); k.box(0xd9b98a, 0, 0.62, -0.92, 1.24, 0.3, 0.5); k.box(0x8a5a3a, 0, 0.785, -0.92, 1.1, 0.03, 0.4);
  k.tube(dark, 0.03, [[0, 0.8, 0.86], [0, 1.12, 0.52]]); const g = new THREE.TorusGeometry(0.2, 0.028, 8, 20); k.put(g, dark, 0, 1.13, 0.5, { rx: -0.75 }); g.dispose();
  for (const x of [-0.6, 0.6]) { k.tube(steel, 0.028, [[x, 0.9, 1.0], [x, 2.98, 0.72]]); k.tube(steel, 0.028, [[x, 0.6, -0.98], [x, 2.98, -0.86]]); }
  for (let i = 0; i < 8; i++) { const c = i % 2 ? 0xf0b53c : cream, x = -0.665 + i * 0.19; k.box(c, x, 3.02, -0.06, 0.192, 0.07, 1.98); k.ball(c, x, 2.94, 0.93, 0.095, 0.08, 0.025); k.ball(c, x, 2.94, -1.05, 0.095, 0.08, 0.025); }
};
/** Low bubble of a car, open on top so that you can see who is at the wheel. */
const bubble = (paint, trim) => (k) => {
  k.box(dark, 0, 0.34, 0, 1.2, 0.16, 2.1); k.ball(paint, 0, 0.62, 0.0, 0.76, 0.4, 1.3); k.ball(paint, 0, 0.74, 0.72, 0.6, 0.3, 0.52); k.ball(paint, 0, 0.78, -0.82, 0.62, 0.36, 0.44); for (const s of [-1, 1]) for (const z of [0.76, -0.78]) k.ball(trim, s * 0.62, 0.42, z, 0.17, 0.28, 0.4);
  k.box(leather, 0, 0.62, -0.05, 0.96, 0.18, 0.62); k.box(leather, 0, 0.92, -0.4, 0.96, 0.5, 0.14, { rx: -0.13 }); const g = new THREE.TorusGeometry(0.58, 0.05, 8, 30); k.put(g, trim, 0, 0.94, 0.02, { rx: side }); k.put(g, trim, 0, 0.94, -0.12, { rx: side }); g.dispose();
  k.tube(steel, 0.024, [[-0.5, 0.98, 0.6], [-0.44, 1.38, 0.5], [0, 1.47, 0.52], [0.44, 1.38, 0.5], [0.5, 0.98, 0.6]]); const w = new THREE.TorusGeometry(0.19, 0.026, 8, 20); k.put(w, dark, 0, 1.06, 0.45, { rx: -0.6 }); w.dispose(); k.tube(dark, 0.026, [[0, 0.86, 0.66], [0, 1.05, 0.46]]);
  for (const s of [-1, 1]) { lamp(k, s * 0.34, 0.7, 1.14, 0.13); k.ball(0xef6a5a, s * 0.36, 0.72, -1.17, 0.1, 0.07, 0.04); } k.tube(paint, 0.05, [[-0.3, 0.52, 1.28], [0, 0.48, 1.33], [0.3, 0.52, 1.28]]);
};
const patrol = (k) => {
  bubble(0xfff8ea, 0x3f6fb0)(k); k.ball(0xfff8ea, 0, 1.0, -0.05, 0.6, 0.62, 0.7); k.ball(0x26323a, 0, 1.12, 0.16, 0.5, 0.36, 0.56); for (const s of [-1, 1]) { k.ball(0x26323a, s * 0.16, 1.1, -0.02, 0.46, 0.33, 0.5); k.ball(0x9ff0ff, s * 0.17, 1.17, 0.68, 0.075, 0.1, 0.04); k.ball(0xf59ab8, s * 0.34, 1.02, 0.6, 0.06, 0.035, 0.03); }
  k.box(0x3f6fb0, 0, 1.64, -0.05, 0.5, 0.07, 0.24); k.ball(0xff5a4a, -0.14, 1.74, -0.05, 0.11, 0.11, 0.1); k.ball(0x4a8aff, 0.14, 1.74, -0.05, 0.11, 0.11, 0.1); k.box(0x3f6fb0, 0, 0.62, 0, 1.55, 0.1, 1.1);
};
const four = (x, z) => [[-x, z], [x, z], [-x, -z], [x, -z]], made = new Map();
const make = { scooter: () => chassis('scooter', scooter, 0.29, 0.15, [[0, 0.8], [0, -0.66]], 0.83), cart: () => chassis('cart', cart, 0.31, 0.2, four(0.62, 0.82), 0.86), capsule: () => chassis('capsule', bubble(0x6fc7d9, cream), 0.32, 0.2, four(0.62, 0.77), 0.72, 0xf59ab8), patrol: () => chassis('patrol', patrol, 0.32, 0.2, four(0.62, 0.77), 0.72, 0x3f6fb0) };
export const build = (id) => { const v = (make[id] ?? (() => landVehicle(id)))(); v.root.traverse((o) => { o.castShadow = o.receiveShadow = false; }); v.root.rotation.order = 'YXZ'; const soft = shade(), slim = ['bike', 'motorbike', 'scooter'].includes(id); soft.scale.set(slim ? 0.6 : 1.25, 1, slim ? 1.3 : 1.9); soft.position.y = 0.05; v.root.add(soft); return v; };
/** One of each is kept, because only one is driven at a time. */
export const vehicle = (id) => made.get(id) ?? made.set(id, build(id)).get(id);
