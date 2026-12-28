// Walking an island the way you walk 꾸익섬: your own figure and pets, seen from behind and above. Drag turns the view all the way round.
import * as THREE from 'three';
import { cut } from './cut.js';

const WALK = 5.6, RUN = 10.5, UP = 0.62, DOWN = 1.4, BODY = 0.48, HOME_YAW = 28 * Math.PI / 180;
const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** One step over the ground: walls are slid along, water, cliffs and big drops are not entered. */
export function stride(at, dx, dz, floor, solid, sea) {
  const long = Math.hypot(dx, dz); if (!long) return at;
  const go = { x: dx / long, y: 0, z: dz / long }, reach = BODY + long;
  for (const up of [0.75, 1.6]) { const hit = solid.ray({ x: at.x, y: at.y + up, z: at.z }, go, reach); if (hit) return null; }
  const x = at.x + dx, z = at.z + dz, y = floor.height(x, z, at.y + UP + long); if (y === undefined || y < at.y - DOWN || y < sea - 0.1) return null;
  const ahead = floor.height(at.x + go.x * 0.7, at.z + go.z * 0.7, at.y + 1.6); if (ahead !== undefined && ahead - at.y > 0.95) return null;
  return { x, y, z };
}
export function wander(at, dx, dz, floor, solid, sea) {
  const straight = stride(at, dx, dz, floor, solid, sea); if (straight) return straight;
  const long = Math.hypot(dx, dz), hit = solid.ray({ x: at.x, y: at.y + 0.75, z: at.z }, { x: dx / long, y: 0, z: dz / long }, BODY + long);
  if (hit) { const into = dx * hit.x + dz * hit.z, slide = stride(at, dx - hit.x * into, dz - hit.z * into, floor, solid, sea); if (slide) return slide; }
  for (const turned of [0.45, 0.9, 1.25]) for (const s of [1, -1]) {            // an edge or a corner: the nearest way that still goes on
    const c = Math.cos(turned), n = Math.sin(turned) * s, next = stride(at, (dx * c - dz * n) * c, (dx * n + dz * c) * c, floor, solid, sea); if (next) return next;
  }
  return at;
}

export function follow({ camera, canvas, floor, solid, sea, party, push, act }) {
  const at = { x: 0, y: 0, z: 0 }, aim = new THREE.Vector3(), eye = new THREE.Vector3(), way = new THREE.Vector3(), head = new THREE.Vector3(), look = { yaw: HOME_YAW, pitch: 0 };
  let active = false, yaw = 0, reach = 14, shown = 0, wave = 0, drag = null, mate = null;
  canvas.addEventListener('pointerdown', (e) => { if (active && !drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { if (!active || drag?.id !== e.pointerId) return; look.yaw += (e.clientX - drag.x) * 0.0055; look.pitch = THREE.MathUtils.clamp(look.pitch + (e.clientY - drag.y) * 0.004, -0.42, 0.62); drag.x = e.clientX; drag.y = e.clientY; });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, (e) => { if (drag?.id === e.pointerId) drag = null; });
  function frame(dt, hard) {                                // hard: cut straight to the view
    if (mate) { look.yaw += turn(look.yaw, mate.side) * (1 - Math.exp(-dt * 4)); look.pitch += (-0.16 - look.pitch) * (1 - Math.exp(-dt * 4)); }
    const wide = (camera.aspect < 1 ? 16.5 : 14) * (mate ? 0.62 : 1), tilt = 0.44 + look.pitch, k = hard ? 1 : 1 - Math.exp(-dt * 7);
    way.set(at.x, at.y + 1.4, at.z); if (mate) way.lerp(mate.at, 0.5).setY(at.y + (camera.aspect < 1 ? -0.2 : 0.5)); aim.lerp(way, k); way.set(Math.sin(look.yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(look.yaw) * Math.cos(tilt));
    head.copy(aim).setY(Math.max(aim.y, at.y + 1.2));         // measured from chest height: on a tall screen the aim itself lies under the floor
    const wall = solid.big.ray(head, way, wide), ground = floor.ray(head, way, wide), free = Math.max(4.2, Math.min(wide, wall ? wall.t - 0.5 : wide, ground ? ground.t - 0.4 : wide));
    reach = hard || free < reach ? free : reach + (free - reach) * (1 - Math.exp(-dt * 2.2)); eye.copy(aim).addScaledVector(way, reach);
    const low = floor.height(eye.x, eye.z, eye.y + 3); if (low !== undefined) eye.y = Math.max(eye.y, low + 0.5);
    camera.position.copy(eye); camera.lookAt(aim); cut.cutEye.value.copy(eye); cut.cutWho.value.set(at.x, at.y + 1.2, at.z); cut.cutSize.value = 1.95;
  }
  const clear = (x, z) => { const y = floor.height(x, z, at.y + 1.4); return y !== undefined && y > at.y - 1.6 && y > sea - 0.1; };
  const below = (x, z) => floor.height(x, z, at.y + 1.4) ?? at.y;
  const draw = (t, dt, moved) => party.walk({ t, dt, ...at, y: shown, yaw, moved, wave: t < wave, act: act?.(t), clear, floor: below });
  return {
    at, look, get yaw() { return yaw; }, get active() { return active; },
    /** Stand somewhere, facing a way, with the view behind the shoulders. */
    stand(p, face, behind = true) { active = true; Object.assign(at, p); shown = at.y; yaw = face; if (behind) { look.yaw = face + Math.PI; look.pitch = 0; } aim.set(at.x, at.y + 1.4, at.z); frame(0, true); },
    /** A talk is seen from the side, both faces in view: the side with more room, else the nearer one. */
    meet(who) {
      if (!who) { mate = null; return; }
      const line = Math.atan2(who.x - at.x, who.z - at.z), from = { x: (at.x + who.x) / 2, y: at.y + 1.4, z: (at.z + who.z) / 2 };
      const room = (a) => Math.min(9, solid.ray(from, { x: Math.sin(a) * 0.96, y: 0.28, z: Math.cos(a) * 0.96 }, 9)?.t ?? 9) - Math.abs(turn(look.yaw, a)) * 0.4;
      const [side] = [line + 1.25, line - 1.25].sort((a, b) => room(b) - room(a)); mate = { at: who, side }; yaw = line;
    },
    stop() { mate = null; active = false; drag = null; cut.cutSize.value = 0; },
    facing(way) { yaw = way; },
    greet(t) { wave = t + 2.2; },
    step(dt, t) {
      const [sx, sz, fast] = push(dt), hard = Math.min(1, Math.hypot(sx, sz)); let moved = 0;
      if (hard > 0.08) {
        const c = Math.cos(look.yaw), s = Math.sin(look.yaw), n = Math.hypot(sx, sz), pace = (fast ? RUN : WALK) * hard * dt, gx = (sx * c + sz * s) / n * pace, gz = (-sx * s + sz * c) / n * pace;
        const next = wander(at, gx, gz, floor, solid, sea); moved = Math.hypot(next.x - at.x, next.z - at.z); Object.assign(at, next);
        yaw += turn(yaw, Math.atan2(gx, gz)) * (1 - Math.exp(-dt * 12));
      }
      shown += (at.y - shown) * (1 - Math.exp(-dt * 14)); draw(t, dt, moved); frame(dt, false); return moved;
    },
  };
}
