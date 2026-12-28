// Trains, cars, buses, pods and drones. Every route gets one timetable: speed limit, gentle braking into slow places and stops.
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

/** Distance along the route for each quarter second, from a speed curve that never brakes harder than `a`. */
export function timetable(r) {
  const p = r.line.map(([x, y, z]) => new THREE.Vector3(x, z, -y)), at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + p[i].distanceTo(p[i - 1]));
  const long = at.at(-1), n = Math.ceil(long), a = r.a || 1.6, v = new Float64Array(n + 1).fill(r.v), stops = r.stop || [], tail = r.kind === 'rail' ? 122 : 0;
  for (const [s, reach, slow] of r.slow || []) for (let i = Math.max(0, s - reach | 0); i <= Math.min(n, s + reach); i++) v[i] = Math.min(v[i], slow);
  for (const [s] of stops) v[Math.round(s)] = 0.05;
  for (let i = 1; i <= n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * a)); for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * a));
  const time = [0]; for (let i = 1; i <= n + tail; i++) time.push(time[i - 1] + 2 / ((v[Math.min(i, n)] + v[Math.min(i - 1, n)])) + (stops.find(([s]) => Math.round(s) === i - 1)?.[1] || 0));
  const total = r.period || time.at(-1) + (r.kind === 'rail' ? 14 : 0);
  return { total, long, at, p, stops,
    where(t) { t = ((t % total) + total) % total; let lo = 0, hi = time.length - 1; if (t >= time[hi]) return hi; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (time[m] <= t) lo = m; else hi = m; } const gap = time[hi] - time[lo], held = stops.find(([s]) => Math.round(s) === lo)?.[1] || 0, move = gap - held; return lo + Math.max(0, Math.min(1, (t - time[lo] - held) / move)); },
    pose(s, out) { if (r.loop) s = ((s % long) + long) % long; if (s < 0 || s > long) return false; let lo = 0, hi = at.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] <= s) lo = m; else hi = m; } return out.lerpVectors(p[lo], p[hi], (s - at[lo]) / (at[hi] - at[lo] || 1)); } };
}

export function movers(scene, routes, parts, pads) {
  const table = Object.fromEntries(Object.entries(routes).map(([k, r]) => [k, timetable(r)])), sets = new Map(), units = new Map(), hide = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const m of parts) {                 // m: mesh with userData-carrying owner {route, phase, back, flip, id}
    const k = `${m.geometry.uuid}/${m.material.uuid}`, s = sets.get(k) || { geometry: m.geometry, material: m.material, who: [] }; s.who.push(m.unit); sets.set(k, s); units.set(m.unit.id, m.unit);
  }
  for (const s of sets.values()) { s.mesh = new THREE.InstancedMesh(s.geometry, s.material, s.who.length); s.mesh.frustumCulled = false; s.mesh.receiveShadow = true; scene.add(s.mesh); }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), view = new THREE.Frustum(), lens = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 14);
  const flights = pads.length > 1 ? [0, 1, 2, 3].map((i) => ({ i, from: pads[i % pads.length], to: pads[(i + 1) % pads.length] })) : [];
  function fly(u, t) {                     // straight up, across above every roof, straight down, then a rest on the pad
    const f = flights[u.fly % flights.length], high = 128 + f.i * 4, flat = f.from.distanceTo(a.copy(f.to).setY(f.from.y)), up1 = (high - f.from.y) / 5, over = flat / 14, down = (high - f.to.y) / 4, rest = 18, loop = up1 + over + down + rest;
    const lap = Math.floor((t + f.i * 23) / loop); let k = (t + f.i * 23) - lap * loop; const [s, e] = lap % 2 ? [f.to, f.from] : [f.from, f.to], rise = (high - s.y) / 5, fall = (high - e.y) / 4, ease = (x) => x * x * (3 - 2 * x);
    if (k < rise) c.set(s.x, s.y + (high - s.y) * ease(k / rise), s.z); else if ((k -= rise) < over) c.lerpVectors(s, e, ease(k / over)).setY(high); else if ((k -= over) < fall) c.set(e.x, high + (e.y - high) * ease(k / fall), e.z); else c.copy(e);
    u.matrix.makeRotationY(Math.atan2(-(e.z - s.z), e.x - s.x)).setPosition(c);
  }
  return {
    count: units.size, table, units,
    /** Bus stops: name, line number and the place on the road where the middle of the bus halts, in [east, north] metres. */
    stops: Object.entries(routes).flatMap(([route, r]) => (r.halts || []).map((h) => ({ ...h, route }))),
    /** Only what the camera can see goes to the graphics card. */
    tick(t, camera) {
      for (const u of units.values()) {
        if (u.held) continue; if (u.fly !== undefined) { fly(u, t); continue; }
        const r = table[u.route], s = (u.s = r.where(u.k = t - (u.lag || 0) + u.phase * r.total)) - u.back, half = u.long / 2 - 1.4;
        if (!r.pose(s + half, a) || !r.pose(s - half, b)) { u.matrix.copy(hide); continue; }
        c.addVectors(a, b).multiplyScalar(0.5); a.sub(b).normalize(); if (u.flip) a.negate(); side.crossVectors(a, UP).normalize(); up.crossVectors(side, a); u.matrix.makeBasis(a, up, side).setPosition(c); u.at = c.clone();
      }
      if (camera) { camera.updateMatrixWorld(); view.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); }
      for (const u of units.values()) { ball.center.setFromMatrixPosition(u.matrix); u.seen = !u.off && u.matrix.elements[15] && u.matrix.elements[5] && (!camera || view.intersectsSphere(ball)); }
      for (const s of sets.values()) { let n = 0; for (const u of s.who) if (u.seen) s.mesh.setMatrixAt(n++, u.matrix); s.mesh.count = n; s.mesh.visible = n > 0; if (n) s.mesh.instanceMatrix.needsUpdate = true; }
    },
  };
}
