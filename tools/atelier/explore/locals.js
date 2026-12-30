// The people you meet: friends out for the day and the island's own residents. Each keeps near one place, strolls a little, turns to you and talks.
import { stride } from './follow.js';
import { landing } from './landing.js';
import { shade } from './shade.js';
import { struck } from './basics/struck.js';

const SEEN = 95, HELLO = 4.2, TALK = 3.1, ROOM = 1.05;
const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function company({ scene, list, floor, solid, sea }) {
  const spot = shade(), taken = [];
  const all = list.map((who, i) => ({ who, i, x: who.at[0], z: -who.at[1], at: null, home: null, yaw: i * 2.4, goal: null, wait: 2 + i % 5, speed: 0, body: null, soft: null, lost: false }));
  /** Their own open bit of ground, never on top of somebody else. */
  function settle(p) {
    const at = landing({ x: p.x, z: p.z }, floor, solid, sea, (q) => taken.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 2.6));
    if (!at) { p.lost = true; return; }
    p.home = at; p.at = { ...at }; taken.push(p.at);
  }
  function appear(p) {
    p.body = p.who.figure(); p.soft = spot.clone(); p.body.root.traverse((o) => { o.castShadow = false; }); scene.add(p.body.root, p.soft);
  }
  /** Pick a point near home and walk to it; anything in the way ends the stroll. */
  function stroll(p, dt, me) {
    p.speed = 0; if (!p.who.roam) return;
    if (!p.goal) { if ((p.wait -= dt) > 0) return; const a = Math.random() * 6.283, r = p.who.roam * (0.35 + 0.65 * Math.random()); p.goal = { x: p.home.x + Math.sin(a) * r, z: p.home.z + Math.cos(a) * r, left: 14 }; }
    const dx = p.goal.x - p.at.x, dz = p.goal.z - p.at.z, far = Math.hypot(dx, dz), go = p.who.pace * dt, next = far > 0.3 && (p.goal.left -= dt) > 0 && stride(p.at, dx / far * go, dz / far * go, floor, solid, sea);
    const crowd = next && (Math.hypot(me.x - next.x, me.z - next.z) < 1.6 || all.some((o) => o !== p && o.at && Math.hypot(o.at.x - next.x, o.at.z - next.z) < 1.4));
    if (!next || crowd) { p.goal = null; p.wait = 4 + Math.random() * 9; return; }
    Object.assign(p.at, next); p.speed = p.who.pace; p.yaw += turn(p.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 8));
  }
  let talking = null;
  return {
    get talking() { return talking; }, all,
    talk(p) { talking = p; if (p) p.goal = null; },
    /** Moves everybody on; answers with whoever is close enough to talk to. */
    step(dt, t, me, speaking) {
      let close = null, best = TALK, fresh = false;
      for (const p of all) {
        const far = Math.hypot((p.at?.x ?? p.x) - me.x, (p.at?.z ?? p.z) - me.z), seen = !p.lost && far < SEEN;
        if (seen && !p.body && !fresh) { fresh = true; if (!p.home) settle(p); if (p.home) appear(p); }         // one new face a frame
        if (!p.body) continue;
        p.body.root.visible = p.soft.visible = seen; if (!seen) continue;
        if (p.busy) { p.body.root.position.set(p.at.x, p.at.y, p.at.z); p.body.root.rotation.y = p.yaw; p.soft.position.set(p.at.x, p.at.y + 0.04, p.at.z); p.body.move({ t, dt, speed: p.speed, greet: false, speaking: false, run: true }); continue; }
        const near = far < HELLO && Math.abs(p.at.y - me.y) < 2.5, mine = talking === p;
        if (mine || near) { p.speed = 0; p.goal = null; if (mine || !p.who.still) p.yaw += turn(p.yaw, Math.atan2(me.x - p.at.x, me.z - p.at.z)) * (1 - Math.exp(-dt * 7)); } else if (!p.hit) stroll(p, dt, me);
        p.body.root.position.set(p.at.x, p.at.y, p.at.z); p.body.root.rotation.set(0, p.yaw, 0); p.soft.position.set(p.at.x, p.at.y + 0.04, p.at.z);
        p.body.move({ t, dt, speed: p.speed, greet: near && !mine && !p.who.still, speaking: mine && speaking }); struck(p, t);
        if (near && far < best) { best = far; close = p; }
      }
      return close;
    },
    /** Nobody walks through anybody: the nearest free point beside whoever is in the way. */
    beside(at) {
      for (const p of all) {
        if (p.busy || !p.body?.root.visible || Math.abs(p.at.y - at.y) > 2) continue;
        const dx = at.x - p.at.x, dz = at.z - p.at.z, d = Math.hypot(dx, dz); if (d >= ROOM) continue;
        // Prefer the shortest step. Check both sides when two residents share the gap.
        const angle = Math.atan2(dz, dx);
        for (let i = 0; i < 16; i++) {
          const a = angle + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8;
          const x = ROOM * Math.cos(a) - dx, z = ROOM * Math.sin(a) - dz;
          if (Math.hypot(x, z) > ROOM + .01) continue;
          const next = stride(at, x, z, floor, solid, sea);
          if (!next || all.some(o => !o.busy && o.body?.root.visible && Math.abs(o.at.y-next.y)<=2 && Math.hypot(o.at.x-next.x,o.at.z-next.z)<ROOM-1e-6)) continue;
          Object.assign(at, next);
          return;
        }
      }
    },
    show(yes) { if (!yes) { talking = null; for (const p of all) if (p.body) p.body.root.visible = p.soft.visible = false; } },
  };
}
