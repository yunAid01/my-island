// How somebody takes a hit: a tap tips them over, a full swing squashes them flat, and stars go round their head.
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0), axis = new THREE.Vector3(), tip = new THREE.Quaternion(), step = THREE.MathUtils.smoothstep;
/** Poses `root` for this moment; answers how hard it shows (0 to 1), and clears the hit when it is over. */
export function struck(p, t) {
  const root = p.body.root, usual = (p.usual ??= root.scale.clone()); if (!p.hit) return 0;
  const age = t - p.hit.from, { strong, away, long } = p.hit; root.scale.copy(usual);
  if (age >= long) { p.hit = null; return 0; }
  const hit = Math.sin(Math.PI * Math.max(0, age) / long), flat = strong * (0.81 * step(hit, 0.2, 0.91) - 0.09 * Math.sin(hit * Math.PI * 3)), fall = hit ** 0.65 * (1 - strong);
  root.scale.set(usual.x * (1 + 0.46 * flat), usual.y * (1 - flat), usual.z * (1 + 0.38 * flat)); root.position.y += 0.42 * fall * fall;
  axis.set(Math.cos(away), 0, -Math.sin(away)); tip.setFromAxisAngle(axis, 1.34 * fall); root.quaternion.setFromAxisAngle(UP, p.yaw).premultiply(tip);
  (p.crown ??= new THREE.Vector3()).set(0, 1.55 * root.scale.y, 0).applyQuaternion(root.quaternion).add(root.position); return hit;       // where the head is now: the stars stay over it
}
export function stars() {
  const five = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.072 : 0.17; five[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } five.closePath();
  const ring = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(five, { depth: 0.035, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: '#ffc633' }), 6), m = new THREE.Matrix4();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ring.setMatrixAt(i, m.makeRotationY(a).setPosition(0.68 * Math.sin(a), i % 2 ? 0.07 : 0, 0.68 * Math.cos(a))); }
  ring.visible = false; ring.name = 'dizzy-stars'; ring.frustumCulled = false; return ring;
}
