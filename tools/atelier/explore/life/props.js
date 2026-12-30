// Things that stand on an island: built the first time you come near, one mesh each, set down on the ground, hidden again far away.
import * as THREE from 'three';
import { joiner } from '../../../../src/render/parts/house-kit.ts';
import { landing } from '../landing.js';
import { shade } from '../shade.js';

let seed = 4100;
/** One painted mesh from a drawing; k is the same little workshop the houses of 꾸익섬 are made in. */
export function carve(draw, name = 'life-prop') { const k = joiner(++seed); draw(k); const mesh = k.bake(name); mesh.castShadow = false; mesh.receiveShadow = false; return mesh; }

export function props({ scene, ground, walls, sea }) {
  const all = [], soft = shade();
  /** A free flat spot near a point given east and north. */
  const open = (east, north) => landing({ x: east, z: -north }, ground, walls, sea, (q) => all.every((p) => !p.at || Math.hypot(p.at.x - q.x, p.at.z - q.z) > p.r + 1.6));
  /** round: how wide it is to walk into. far: how close you must be to see it. */
  function add({ east, north, yaw = 0, build, r = 0.9, far = 85, at = null, wide = r }) { const p = { x: east, z: -north, yaw, build, r, far, at, wide, body: null, shade: null, gone: false, lost: false }; all.push(p); return p; }
  function settle(p) { p.at ??= open(p.x, -p.z); if (!p.at) p.lost = true; else { let low = p.at.y; for (let i = 0; i < 6; i++) { const a = i * 1.047, y = ground.height(p.at.x + Math.sin(a) * p.wide, p.at.z + Math.cos(a) * p.wide, p.at.y + 1.2); if (y !== undefined && y > p.at.y - 1.5) low = Math.min(low, y); } p.low = low; } return p.at; }
  function show(p) {
    if (!p.at && !settle(p)) return;
    if (!p.body) { p.body = p.build(p); p.shade = soft.clone(); p.shade.scale.setScalar(p.wide * 1.25); scene.add(p.body, p.shade); }
    p.body.position.set(p.at.x, p.at.y, p.at.z); p.body.rotation.y = p.yaw; p.shade.position.set(p.at.x, p.at.y + 0.04, p.at.z);
  }
  return {
    all, add, open, settle,
    /** One new thing a frame at most, so nothing stutters. */
    step(me) {
      let fresh = false;
      for (const p of all) {
        const near = !p.gone && !p.lost && Math.hypot((p.at?.x ?? p.x) - me.x, (p.at?.z ?? p.z) - me.z) < p.far;
        if (near && !p.body && !fresh) { fresh = true; show(p); }
        if (p.body) p.body.visible = p.shade.visible = near;
      }
    },
    /** Nobody walks through a stall. */
    beside(at, room = 0.42) {
      for (const p of all) { if (!p.r || !p.at || p.gone || !p.body?.visible || Math.abs(p.at.y - at.y) > 2) continue; const dx = at.x - p.at.x, dz = at.z - p.at.z, d = Math.hypot(dx, dz), out = p.r + room - d; if (out > 0) { at.x += (d > 0.01 ? dx / d : 1) * out; at.z += (d > 0.01 ? dz / d : 0) * out; const y = ground.height(at.x, at.z, at.y + 1); if (y !== undefined) at.y = y; } }
    },
    hide() { for (const p of all) if (p.body) p.body.visible = p.shade.visible = false; },
  };
}

/** Paper stars and sparks: one small instanced mesh for the whole island. They fall and lie down like real confetti. */
export function confetti(scene, floor) {
  const many = 90, shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.075 : 0.17; shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const mesh = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), many), bits = [], m = new THREE.Object3D(), c = new THREE.Color(); mesh.frustumCulled = false; mesh.count = 0; mesh.name = 'life-confetti'; mesh.setColorAt(0, c);
  return {
    burst(x, y, z, colors, n = 16, force = 3.4) { if (!mesh.parent) scene.add(mesh); const low = floor.height(x, z, y + 0.6) ?? y; for (let i = 0; i < n; i++) { if (bits.length >= many) bits.shift(); const a = Math.random() * 6.283, v = force * (0.4 + Math.random() * 0.6); bits.push({ x, y, z, low: low + 0.03, vx: Math.sin(a) * v * 0.6, vy: v * 1.25, vz: Math.cos(a) * v * 0.6, turn: Math.random() * 6, spin: 4 + Math.random() * 8, age: 0, color: colors[i % colors.length] }); } },
    step(dt) {
      if (!mesh.parent) return; let n = 0;
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; if ((b.age += dt) > 1.9) { bits.splice(i, 1); continue; } b.vy -= 9.8 * dt; b.vx *= 1 - dt * 1.6; b.vz *= 1 - dt * 1.6; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const down = b.y <= b.low; if (down) { b.y = b.low; b.vx = b.vy = b.vz = 0; } else b.turn += b.spin * dt; m.position.set(b.x, b.y, b.z); m.rotation.set(down ? -Math.PI / 2 : b.turn, down ? 0 : b.turn * 0.7, 0); m.scale.setScalar(Math.min(1, (1.9 - b.age) * 3)); m.updateMatrix(); mesh.setMatrixAt(n, m.matrix); mesh.setColorAt(n++, c.set(b.color)); }
      mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    },
  };
}
