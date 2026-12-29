// Take a seat on the island's rides: queue, sit down, look around, get off where you got on (or at the other station).
import * as THREE from 'three';
import { trip } from '../../../dankook/viewer/cargo.js';
import { cut } from '../../../explore/cut.js';
import { ridePanel } from './panel.js';
import { RIDES } from './rides.js';
import { rideView } from './view.js';

const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y), LEVEL = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

/** Null without a traveller: a model opened by itself has nobody to seat. */
export function boarding({ camera, canvas, walk, motion, roots, things }) {
  if (!walk.me || !trip?.party) return null;
  const view = rideView(camera, canvas), seat = new THREE.Vector3(), facing = new THREE.Quaternion(), sit = new THREE.Quaternion(), scale = new THREE.Vector3(), spot = new THREE.Vector3(), party = trip.party.root;
  let now = null, near = null, still = 0;
  const flat = (p, [x, y]) => Math.hypot(p.x - x, p.z + y), start = (o) => o.userData.name, where = (o) => o.getWorldPosition(spot);
  const panel = ridePanel(RIDES, {
    board: () => near && board(near), off: () => leave(), swap() { view.swap(); panel.riding(true, view.own); },
    go(ride) { queue(ride); board(ride); },
  });
  /** Stand beside a ride, never under it: the first open spot on a ring round it. */
  function queue({ at: [x, y], reach, lap, far }) {
    const ring = lap || far ? 7 : reach - 3.5;
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4; walk.start({ x: x + Math.sin(a) * ring, y: 0, z: -y + Math.cos(a) * ring }); const d = flat(walk.me.at, [x, y]); if (d < reach - 0.5 && d > ring - 2.5) return;
    }
  }
  function seatOf({ car: [name, which] }) {
    if (typeof which === 'number') return motion.roots(name)[which];
    const all = roots.filter((o) => start(o).startsWith(name)), rank = which === 'lowest' ? (o) => where(o).y : (o) => where(o).distanceTo(walk.me.at);
    return all.map((o) => [rank(o), o]).sort((a, b) => a[0] - b[0])[0]?.[1];
  }
  function board(ride) {
    if (now || !walk.me.active) return;
    const { x, y, z } = walk.me.at, back = !!ride.far && flat(walk.me.at, ride.far) < flat(walk.me.at, ride.at);
    if (ride.lap) motion.call(ride.lap); if (ride.shuttle) motion.call('shuttle', back); motion.tick(0); for (const o of roots) o.updateMatrixWorld(true);
    const car = seatOf(ride); if (!car) return;
    sit.setFromAxisAngle(UP, Math.atan2(ride.face[0], -ride.face[1])); if (ride.id === 'wheel') motion.hurry(4);
    now = { ride, car, home: { x, y, z }, yaw: walk.me.yaw, begun: motion.state[ride.lap]?.s ?? 0, goal: ride.far && (back ? ride.at : ride.far) };
    place(); view.start();
    if (!ride.chase) { const centre = ride.round ? spot.set(ride.at[0], seat.y, -ride.at[1]) : spot.copy(seat); centre.y += 1; view.pick(centre, ride.round ?? 0, { ...ride, facing }, things); } panel.riding(true, false); near = null; panel.near(null); walk.me.stop();
  }
  /** Back on your own feet. arrived: at the far station instead of where you got on. */
  function leave(arrived = false) {
    if (!now) return;
    const { home, yaw, goal } = now, figure = party.children[0]; now = null; motion.hurry(1); view.stop(); panel.riding(false);
    figure.visible = true; figure.scale.setScalar(1); figure.rotation.set(0, 0, 0);
    if (arrived) walk.start({ x: goal[0], y: 0, z: -goal[1] }); else walk.me.stand(home, yaw);
  }
  function place() {
    const { car, ride } = now; car.matrixWorld.decompose(seat, facing, scale); seat.copy(v3(ride.seat).applyMatrix4(car.matrixWorld)); facing.multiply(sit);
  }
  return {
    get on() { return !!now; }, get ride() { return now?.ride.id; }, seat, rides: RIDES, board: (id) => board(RIDES.find((r) => r.id === id)), queue: (id) => queue(RIDES.find((r) => r.id === id)), leave,
    /** Leaving the walk for the view from the sky. */
    hide() { leave(); panel.shut(); panel.near(null); },
    step(dt, t) {
      if (!now) {
        if ((still += dt) < 0.25) return false; still = 0;
        near = walk.me.active && !panel.open ? RIDES.map((r) => [Math.min(flat(walk.me.at, r.at), r.far ? flat(walk.me.at, r.far) : Infinity) - r.reach, r]).sort((a, b) => a[0] - b[0]).find(([d]) => d < 0)?.[1] ?? null : null;
        panel.near(near); return false;
      }
      place(); const { ride } = now, figure = party.children[0];
      trip.party.walk({ t, dt, x: seat.x, y: seat.y, z: seat.z, yaw: 0, moved: 0, wave: false, clear: () => true, floor: () => seat.y });
      trip.party.basics.sit?.(t, LEVEL); for (const o of party.children) if (o !== figure) o.visible = false;      // the pets wait at the queue
      figure.position.copy(seat); figure.quaternion.copy(facing); figure.scale.setScalar(ride.size); figure.visible = !view.own;
      view.frame(dt, { ...ride, at: seat, facing }); cut.cutEye.value.copy(camera.position); cut.cutWho.value.copy(seat).y += 0.8; cut.cutSize.value = view.own ? 0 : 1.5;      // trees and roofs open up round the rider
      walk.people?.step(dt, t, now.home, false);
      if (ride.lap && motion.state[ride.lap].s - now.begun > motion.long(ride.lap) - 1) leave();
      else if (now.goal && flat(seat, now.goal) < 7) leave(true);
      return true;
    },
  };
}
