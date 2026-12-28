// The station at the end of the sea line: rails just over the water, a platform against the island's jetty, and the train that brings you in.
import * as THREE from 'three';
import { kit, signTexture } from '../../../src/render/city-kit.ts';
import { carGap, carLength, cityTrain } from '../../../src/render/city-train.ts';
import { catenary, track } from '../../../src/render/journey-country.ts';

const BIG = 1.75, CAR = (carLength + carGap) * BIG, RAIL = 0.42 * BIG, HALF = 17, NEAR = 1.55, BACK = 7.5, PACE = 22, BRAKE = 5;
const cream = 0xfff1dc, teal = 0x367f82, ink = 0x2f4a5c, stone = 0xcdc4b2, wood = 0x9a6a48;
const STEP = 3.4;                                           // and to walk out through the gate
export const ROLL = 8.4;                                    // seconds from the first sight of the train to a stand
const left = (t) => { const s = Math.max(0, ROLL - t), b = PACE / BRAKE; return s < b ? BRAKE * s * s / 2 : PACE * PACE / BRAKE / 2 + PACE * (s - b); };

function platform(k, lamps, slab, name, root) {
  slab.box(stone, 0, -0.35, (NEAR + BACK) / 2, HALF * 2, 0.7, BACK - NEAR); slab.box(stone, 0, -0.48, BACK + 0.35, 9.4, 0.44, 0.7);
  k.box(0xbab09c, 0, -1, (NEAR + BACK) / 2 + 0.1, HALF * 2 - 0.5, 0.7, BACK - NEAR - 0.5);
  for (let x = -HALF + 1.5; x < HALF; x += 4.6) for (const z of [2.3, 6.8]) k.cyl(0xa69d8b, x, -5, z, 0.42, 8.6, 10);
  for (let x = -HALF + 0.3; x < HALF; x += 0.62) k.box(0xffd36a, x, 0.012, NEAR + 0.62, 0.52, 0.024, 0.4);
  k.box(0xf6efe0, 0, 0.012, NEAR + 0.12, HALF * 2, 0.03, 0.2);
  // Canopy on turned posts, its ridge along the line, a warm lamp under every bay.
  for (const s of [-1, 1]) for (const x of [-10.5, -5.4, 5.4, 10.5]) { k.cyl(0xb5ab98, x, 0.14, 4.6 + s * 1.5, 0.24, 0.28, 12); k.cyl(cream, x, 1.8, 4.6 + s * 1.5, 0.13, 3.3, 12, 0.8); k.box(wood, x, 3.42, 4.6 + s * 0.8, 0.12, 0.14, 1.7, 0, s * 0.5); }
  for (const s of [-1, 1]) { k.box(wood, 0, 3.4, 4.6 + s * 1.5, 22.4, 0.2, 0.18); k.box(teal, 0, 4.02, 4.6 + s * 1.25, 23.6, 0.12, 2.9, 0, s * 0.36); k.box(cream, 0, 3.5, 4.6 + s * 2.6, 23.7, 0.18, 0.1); }
  k.box(0x2b6769, 0, 4.52, 4.6, 23.7, 0.16, 0.34);
  for (const x of [-7.9, -2.6, 2.6, 7.9]) { k.cyl(ink, x, 3.55, 4.6, 0.02, 0.8, 6); k.cyl(ink, x, 3.16, 4.6, 0.24, 0.12, 12, 0.3); lamps.ball(0xfff1c2, x, 3.02, 4.6, 0.15, 0.13, 0.15, 10); }
  for (const x of [-8, 8]) { for (let i = 0; i < 3; i++) k.box(wood, x, 0.5, 6.1 + i * 0.17, 2.2, 0.06, 0.13); for (const y of [0.76, 0.98]) k.box(wood, x, y, 6.62, 2.2, 0.15, 0.05); for (const s of [-1, 1]) k.box(ink, x + s * 0.9, 0.28, 6.3, 0.07, 0.56, 0.56); }
  for (const x of [-12.6, -5.6, 5.6, 12.6]) { k.cyl(0xb86a48, x, 0.3, 6.7, 0.42, 0.6, 14); k.cyl(0xc97a56, x, 0.6, 6.7, 0.47, 0.1, 14); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.09 * Math.sqrt(i) + 0.03; k.ball([0xf27e8a, 0xfff4e2, 0x6fae62][i % 3], x + Math.cos(a) * r * 1.3, 0.78 + 0.05 * (i % 2), 6.7 + Math.sin(a) * r * 1.3, 0.13, 0.12, 0.13, 7); } }
  // Railing round the sea sides, open where the jetty begins.
  const rail = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6)); for (let i = 0; i <= n; i++) k.box(cream, x0 + (x1 - x0) * i / n, 0.55, z0 + (z1 - z0) * i / n, 0.1, 1.1, 0.1); for (const y of [0.5, 1.08]) k.box(y > 1 ? wood : cream, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.1, 0.08, Math.abs(z1 - z0) + 0.1); };
  for (const s of [-1, 1]) { rail(s * 4.7, BACK - 0.15, s * (HALF - 0.1), BACK - 0.15); rail(s * (HALF - 0.1), NEAR + 0.9, s * (HALF - 0.1), BACK - 0.15); k.cyl(ink, s * 15, 1.7, 6.6, 0.07, 3.4, 8); k.cyl(ink, s * 15, 3.42, 6.6, 0.26, 0.12, 12, 0.3); lamps.ball(0xfff1c2, s * 15, 3.26, 6.6, 0.18, 0.18, 0.18, 10); }
  // The gate to the island.
  for (const s of [-1, 1]) { k.box(0xb5ab98, s * 4.5, 0.2, BACK, 0.8, 0.4, 0.8); k.box(cream, s * 4.5, 2, BACK, 0.46, 3.4, 0.46); k.box(teal, s * 4.5, 3.76, BACK, 0.66, 0.14, 0.66); }
  k.box(cream, 0, 3.5, BACK, 9.2, 0.18, 0.3); k.box(teal, 0, 4.42, BACK, 5.4, 0.14, 0.4);
  const board = (text, w, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 5), new THREE.MeshStandardMaterial({ map: signTexture(text, '#fff4d7', '#334b55', 5), roughness: 0.7 })); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); };
  k.box(ink, 0, 4, BACK, 4.5, 0.94, 0.1); board(`${name}역`, 4.2, 0, 4, BACK - 0.06, Math.PI); board(`어서 와요 · ${name}`, 4.2, 0, 4, BACK - 0.07 + 0.14, 0);
  for (const s of [-1, 1]) { k.box(ink, s * 7.9, 2.62, 4.6, 3.1, 0.68, 0.07); for (const q of [-1.3, 1.3]) k.box(ink, s * 7.9 + q, 3.2, 4.6, 0.04, 0.6, 0.04); board(`${name}역`, 2.9, s * 7.9, 2.62, 4.55, Math.PI); board(`${name}역`, 2.9, s * 7.9, 2.62, 4.65, 0); }
}
function doorway() {                                        // two leaves slide apart over a lit cabin
  const root = new THREE.Group(), inside = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.62), new THREE.MeshBasicMaterial({ color: 0xffe2ae })); inside.position.z = 0.859; root.add(inside);
  const leaves = [-1, 1].map((s) => { const m = kit(); m.box(0xdfe4e1, 0, 0, 0, 0.47, 1.68, 0.03); m.box(0x34546a, 0, 0.3, 0.012, 0.34, 0.7, 0.02); const leaf = m.mesh('stop-door'); leaf.position.z = 0.868; root.add(leaf); return [leaf, s]; });
  const open = (u) => { inside.scale.x = Math.max(0.001, u); inside.visible = u > 0.01; for (const [m, s] of leaves) m.position.x = s * (0.24 + 0.46 * u); }; open(0);
  return { root, open };
}

/** at: middle of the platform's back edge; way: from the island out to sea; side: metres to the right of someone walking ashore; from: the side the train comes from. */
export function seaStop({ scene, dress, name, at, way, side: aside, deck, from }) {
  const root = new THREE.Group(), out = new THREE.Vector3(way[0], 0, -way[1]).normalize(), z = out.clone().negate(), x = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), z), y = deck + 0.3;
  root.matrixAutoUpdate = false; root.matrix.makeBasis(x, new THREE.Vector3(0, 1, 0), z).setPosition(at[0] + out.x * BACK - x.x * aside, y, -at[1] + out.z * BACK - x.z * aside); root.name = 'sea-stop'; scene.add(root);
  const k = kit(), lamps = kit(), slab = kit(), line = kit(), rail = -0.83 * BIG, low = rail - RAIL;     // the carriage floor is level with the platform
  platform(k, lamps, slab, name, root);
  const x0 = from > 0 ? -24 : -330, x1 = from > 0 ? 330 : 24;
  track(line, x0 / BIG, x1 / BIG); catenary(line, x0 / BIG + 4, x1 / BIG - 14);
  k.box(0xb9b09e, (x0 + x1) / 2, low - 0.3, 0, x1 - x0, 0.6, 5.4); for (let u = x0 + 3; u < x1; u += 9) for (const s of [-1.7, 1.7]) k.cyl(0xa69d8b, u, low - 4.4, s, 0.5, 8, 10);
  const end = -from * 21; k.box(0xc8563f, end, rail + 0.75, 0, 0.5, 0.5, 2.9); for (const s of [-1, 1]) k.box(ink, end, rail + 0.1, s * 1.1, 0.4, 1.3, 0.3); lamps.ball(0xff7a5e, end, rail + 1.2, 0, 0.16, 0.16, 0.16, 8);
  const plain = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }), bulb = plain(); bulb.name = 'lamp';
  const floor = slab.mesh('stop-floor', plain()), body = k.mesh('stop-body', plain()), rails = line.mesh('stop-line', plain()); rails.scale.setScalar(BIG); rails.position.y = low; root.add(floor, body, rails, lamps.mesh('stop-lamps', bulb));
  const train = new THREE.Group(), cars = cityTrain(3, 1, name), door = doorway(), side = from > 0 ? -1 : 1;             // the wide window always looks out to sea
  cars.rotation.y = from > 0 ? Math.PI : 0; if (from < 0) { cars.scale.z = -1; cars.traverse((o) => { if (o.name === 'city-train-board') o.scale.x = -1; }); }
  cars.position.x = side * (carLength + carGap); door.root.position.set(-from * 1.56, 1.45, 0); train.add(cars, door.root); train.scale.setScalar(BIG); train.position.y = rail; root.add(train);
  root.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; if (o.material.isMeshStandardMaterial) dress(o.material); }); train.traverse((o) => { o.castShadow = false; }); root.updateMatrixWorld(true);
  const world = (a, b, c) => new THREE.Vector3(a, b, c).applyMatrix4(root.matrix), exit = -from * 1.56 * BIG, stand = { from: world(exit, 0, 1), to: world(0, -0.3, 9.4) }, ahead = world(aside, 0, BACK + 40), face = Math.atan2(ahead.x - stand.to.x, ahead.z - stand.to.z);
  const eye = new THREE.Vector3(), aim = new THREE.Vector3();
  function shot(t) {
    const d = from * left(t), u = Math.min(1, t / 4.6);
    if (t < 4.6) { eye.set(d - from * (16 - 9 * u), 6.5 - 1.6 * u, -19 - 5 * u); aim.set(d - from * (3 + 2 * u), 2.6, 4); }
    else if (t < ROLL + 0.5) { const v = (t - 4.6) / (ROLL - 4.1); eye.set(-from * (13.4 - 1.2 * v), 2.15, 5.5 - 0.3 * v); aim.set(from * (6 - 5 * v), 1.55, 1.2); }
    else { const v = Math.min(1, (t - ROLL - 0.5) / (STEP + 1)), e = v * v * (3 - 2 * v); eye.set(exit + from * (3.4 + 1.6 * e), 1.9 + 0.3 * e, 7 + 6.6 * e); aim.set(exit * (1 - e), 1.15, 1.6 + 6.4 * e); }
    return { eye: eye.applyMatrix4(root.matrix), aim: aim.applyMatrix4(root.matrix) };
  }
  train.position.x = from * left(0);
  return { title: `${name}역`, floor: [floor], solid: [body], face, spot: stand.to, door: stand.from, long: ROLL + STEP + 1.4, shot,
    /** The traveller's own part: hidden aboard, then down to the platform. */
    act(t) {
      train.position.x = from * left(t); door.open(THREE.MathUtils.smoothstep(t, ROLL + 0.5, ROLL + 1.2)); const u = THREE.MathUtils.clamp((t - ROLL - 1.1) / STEP, 0, 1);
      if (t < ROLL + 0.8) return null;
      const at = stand.from.clone().lerp(stand.to, u); at.y = u * 8.4 + 1 < BACK ? y : u * 8.4 + 1 < BACK + 0.7 ? y - 0.14 : y - 0.3; return { at, face: Math.atan2(stand.to.x - stand.from.x, stand.to.z - stand.from.z), walking: u > 0 && u < 1 };
    } };
}
