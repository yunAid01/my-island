// The city's cars are polite: they brake for whoever is in the road, queue behind each other, back off when you are stuck nose to nose, and stop when you raise a hand.
const GAP = 4.5, SIGHT = 34;
export function street({ traffic, me }) {
  const lanes = new Map(), units = [...traffic.units.values()].filter((u) => u.route && !u.route.startsWith('rail')); for (const u of units) { u.pace = 1; u.lag = 0; if (!lanes.has(u.route)) lanes.set(u.route, []); lanes.get(u.route).push(u); }
  const big = units.filter((u) => u.line), here = (u) => u.matrix.elements[5] !== 0, at = (u) => ({ x: u.matrix.elements[12], y: u.matrix.elements[13], z: u.matrix.elements[14] });
  /** Metres ahead of its bumper and to its side, for anything standing at x, z. */
  function seen(u, x, z) { const e = u.matrix.elements, dx = x - e[12], dz = z - e[14]; return { ahead: dx * e[0] + dz * e[2] - u.long / 2, across: Math.abs(dx * e[2] - dz * e[0]) }; }
  const far = (u) => Math.hypot(u.matrix.elements[12] - me.at.x, u.matrix.elements[14] - me.at.z), level = (u) => Math.abs(u.matrix.elements[13] - me.at.y) < 3;
  return {
    units, at, far,
    /** The nearest car that can be reached from where you stand. */
    near(reach) { let best = null, d = reach; for (const u of units) if (here(u) && level(u) && !u.held && u.long < 5) { const s = seen(u, me.at.x, me.at.z), k = Math.hypot(Math.max(0, Math.abs(s.ahead + u.long / 2) - u.long / 2), Math.max(0, s.across - 0.95)); if (k < d) { d = k; best = u; } } return best; },
    /** The next car that would come past, to be waved down. */
    coming() { let best = null, d = 30; for (const u of units) if (here(u) && level(u) && !u.held && u.long < 5) { const s = seen(u, me.at.x, me.at.z); if (s.ahead > 1 && s.ahead < d && s.across < 9) { d = s.ahead; best = u; } } return best; },
    /** How much room is left round a place before it touches a car: below zero, they overlap. */
    room(x, y, z, r) { let least = 99; for (const u of units) { const e = u.matrix.elements; if (u.mine || !here(u) || Math.abs(e[13] - y) > 2.6 || Math.abs(e[12] - x) > 16 || Math.abs(e[14] - z) > 16) continue; const s = seen(u, x, z); least = Math.min(least, Math.hypot(Math.max(0, Math.abs(s.ahead + u.long / 2) - u.long / 2), Math.max(0, s.across - 1.05)) - r); } return least; },
    step(dt, blocks) {
      for (const list of lanes.values()) {
        const line = list.filter((u) => !u.held && u.s !== undefined).sort((a, b) => a.s - b.s);
        line.forEach((u, i) => {
          let want = u.lag > 0.2 ? 1.25 : 1; const front = line[i + 1]; if (front && here(front)) { const gap = front.s - u.s - (front.long + u.long) / 2; if (gap < GAP - 1.5) want = -0.4; else if (gap < GAP) want = Math.min(front.pace * 0.9, want); else if (gap < 14) want = Math.min(want, Math.max(1, front.pace)); }
          if (here(u) && far(u) < 110) for (const b of blocks) { if (Math.abs(b.y - u.matrix.elements[13]) > 3) continue; const s = seen(u, b.x, b.z); if (s.ahead > -u.long * 0.7 && s.ahead < SIGHT && s.across < 1.15 + b.r) want = Math.min(want, b.push && s.ahead - b.r < 2.6 && s.ahead > 0 ? -0.5 : Math.max(0, (s.ahead - b.r - 2.2) / 14)); }
          if (here(u) && far(u) < 160) for (const o of big) { if (o === u || o.route === u.route || !here(o)) continue; const a = u.matrix.elements, e = o.matrix.elements; if (a[0] * e[0] + a[2] * e[2] < 0.6) continue; const s = seen(u, e[12], e[14]), room = s.ahead - o.long / 2; if (s.ahead > 1 && room < 16 && s.across < 1.9) want = Math.min(want, Math.max(0, (room - 2.4) / 10)); } // whoever comes second to a stop waits behind the bus
          if (u.wave > 0) { u.wave -= dt; want = 0; }
          u.pace += Math.max(-dt * 1.5, Math.min(dt * 0.7, want - u.pace)); if (want === 0 && Math.abs(u.pace) < 0.02) u.pace = 0; u.lag = Math.max(0, u.lag + dt * (1 - u.pace));
        });
      }
    },
  };
}
