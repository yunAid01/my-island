// Everything that moves: trains and gondolas along rides.json, wheel, carousel, spinners, swings, the cliff railway.
import * as THREE from 'three';

const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y), UP = new THREE.Vector3(0, 1, 0), OUT = new THREE.Vector3(0, 0, 1);
export const MOVES = /^(car-|horse-|wheel-(rotor|cabin)|spin-|swing-|incline-)/;

/** One train: the head runs with the speed table, the other cars follow at a fixed distance. */
function train(ride, cars) {
  const n = ride.p.length, p = ride.p.map(v3), u = ride.u.map(v3), step = ride.long / n, still = /cable/.test(ride.name); let s = ride.shift || 0, rest = still ? 0 : 4;
  const at = (d, list, out) => { const f = (((d % ride.long) + ride.long) % ride.long) / step, i = Math.floor(f) % n; return out.copy(list[i]).lerp(list[(i + 1) % n], f - Math.floor(f)); };
  const speed = (d) => { const f = (((d % ride.long) + ride.long) % ride.long) / step, i = Math.floor(f) % n; return ride.v[i] + (ride.v[(i + 1) % n] - ride.v[i]) * (f - Math.floor(f)); };
  const a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(), t = new THREE.Vector3(), r = new THREE.Vector3(), m = new THREE.Matrix4(); const length = (ride.cars - 1) * ride.gap;
  const run = (dt) => {
    if (rest > 0) rest -= dt; else { const before = s; s += Math.min(speed(s - length / 2), still ? 9 : Math.max(1.2, (s % ride.long) * 0.5 + 1.2)) * dt; if (ride.wait && Math.floor(s / ride.long) > Math.floor(before / ride.long)) { s = Math.round(s / ride.long) * ride.long; rest = ride.wait; } }
    cars.forEach((o, i) => {
      const d = s - i * ride.gap; at(d - 0.4, p, a); at(d + 0.4, p, b); t.subVectors(b, a).normalize(); at(d, u, up); up.addScaledVector(t, -up.dot(t)).normalize(); r.crossVectors(t, up);
      o.position.copy(a.lerp(b, 0.5)).addScaledVector(up, ride.up || 0); o.quaternion.setFromRotationMatrix(m.makeBasis(r.negate(), up, t));
    });
    return { s, speed: rest > 0 ? 0 : speed(s - length / 2) };
  };
  /** Bring the train in and hold it a moment, so somebody can sit down. */
  run.call = () => { s = Math.round(s / ride.long) * ride.long; rest = 3; };
  return run;
}

export function movers(roots, rides) {
  const named = (name) => roots.filter((o) => o.userData.name.replace(/\.\d+$/, '') === name).sort((a, b) => a.userData.name < b.userData.name ? -1 : 1), steps = [], calls = {}, state = {};
  let time = 0, turned = 0, haul = 0, pace = 1; const base = new Map(roots.map((o) => [o, { p: o.position.clone(), q: o.quaternion.clone() }])), q = new THREE.Quaternion();
  for (const ride of rides) {
    if (ride.p) { const run = train(ride, [...(ride.lead ? named(ride.lead) : []), ...named(ride.name)]); calls[ride.name] = run.call; steps.push((dt) => { state[ride.name] = run(dt); }); }
    if (ride.name === 'spin') { const [o] = named(ride.object); steps.push(() => { o.quaternion.copy(base.get(o).q).multiply(q.setFromAxisAngle(UP, time * ride.speed)); }); }
    if (ride.name === 'swing') { const [o] = named(ride.object); steps.push(() => { const big = Math.min(1, time / 20); o.quaternion.copy(base.get(o).q).multiply(q.setFromAxisAngle(OUT, ride.angle * big * Math.sin(time * ride.speed))); }); }
    if (ride.name === 'wheel') {
      const [rotor] = named('wheel-rotor'), cabins = roots.filter((o) => 'spin' in o.userData), c = v3(ride.at), along = new THREE.Vector3(Math.cos(ride.turn), 0, -Math.sin(ride.turn));
      steps.push((dt) => { const a = turned += dt * 0.014 * pace; state.wheel = a; rotor.quaternion.copy(base.get(rotor).q).multiply(q.setFromAxisAngle(OUT, a)); for (const o of cabins) { const w = o.userData.spin + a; o.position.copy(c).addScaledVector(along, Math.cos(w) * ride.radius).addScaledVector(UP, Math.sin(w) * ride.radius); } });
    }
    if (ride.name === 'carousel') {
      const c = v3(ride.at), [deck] = named('spin-carousel'), horses = roots.filter((o) => o.userData.round === 'carousel');
      steps.push(() => { const a = time * ride.speed; state.carousel = a; q.setFromAxisAngle(UP, a); deck.quaternion.copy(base.get(deck).q).premultiply(q); horses.forEach((o, i) => { const b = base.get(o); o.position.copy(b.p).sub(c).applyQuaternion(q).add(c); o.position.y += 0.22 * Math.sin(time * 2.1 + i * 1.7); o.quaternion.copy(b.q).premultiply(q); }); });
    }
    if (ride.name === 'shuttle') {
      const cars = ride.cars.map(([name, a, b]) => ({ o: named(name)[0], a: v3(a), b: v3(b) }));
      calls.shuttle = (low) => { haul = low ? 55 : 0; };
      steps.push((dt) => { haul += dt; state.shuttle = haul; const w = (haul % 110) / 55, k = THREE.MathUtils.smootherstep(w < 1 ? w : 2 - w, 0.08, 0.92); cars.forEach((c, i) => c.o.position.lerpVectors(c.a, c.b, i ? 1 - k : k)); });
    }
  }
  return {
    state, roots: named, long: (name) => rides.find((r) => r.name === name).long,
    /** Trains come to their platform, the cliff car to its top or bottom station. */
    call(name, low) { calls[name]?.(low); },
    /** The big wheel takes over seven minutes a turn: quicker while somebody rides it. */
    hurry(times) { pace = times; },
    tick(dt) { time += dt; for (const run of steps) run(dt); },
  };
}
