// The buses of the city: wait at a stop, see yours pull in, sit by the window or up front, ring the bell and get off where you like.
import * as THREE from 'three';

const SEAT = { x: -0.6, y: 2.15, z: 0.78 }, FRONT = { x: 0.31, y: 2.2, z: -0.1 }, PAINT = { 24: '#e2a52f', 40: '#e2a52f', '720-3': '#5a9f66', 700: '#d8503f', 20: '#b89d6c' }, VIEWS = ['창가 자리', '맨 앞자리', '밖에서 보기'];
export function bus(L) {
  const { traffic, hud, me, keep, ground, walls, sea } = L, stops = traffic.stops ?? [], units = [...traffic.units.values()].filter((u) => u.line), box = hud.box, fwd = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3(), at = new THREE.Vector3(); let ride = null, wait = null, clock = 0;
  const names = [...new Set(units.map((u) => u.line))], turn = document.createElement('button'); turn.dataset.keep = ''; turn.hidden = true; box.querySelector('.do').prepend(turn);
  const title = (line) => line === '20' ? '마을버스 20번' : /^[\d-]+$/.test(line) ? `${line}번 버스` : line, far = (s, p) => Math.hypot(s.at[0] - p.x, -s.at[1] - p.z), stops1 = new Map();
  /** Where along its route a bus stands for a stop. */
  function mark(u, s) {
    const key = u.route + s.name + s.at; if (stops1.has(key)) return stops1.get(key); const t = traffic.table[u.route], p = new THREE.Vector3(); let best = null, d = 14;
    for (const [m] of t.stops ?? []) if (t.pose(m, p) && far(s, p) < d) { d = far(s, p); best = m; } if (best === null) for (let m = 0; m < t.long; m += 2) if (t.pose(m, p) && far(s, p) < d) { d = far(s, p); best = m; } stops1.set(key, best); return best;
  }
  const slow = (u) => Math.abs(u.speed ?? 9) < 0.35, serve = (s) => names.filter((n) => units.some((u) => u.line === n && mark(u, s) !== null));
  /** The bus of a line that needs the fewest metres to this stop. */
  function next(line, s) { let best = null, d = 1e9; for (const u of units) { if (u.line !== line || u.held) continue; const m = mark(u, s); if (m === null || u.s === undefined) continue; const long = traffic.table[u.route].long, gap = ((m - (u.s - u.back)) % long + long) % long; if (gap < d) { d = gap; best = u; } } return best && { u: best, gap: d, m: mark(best, s) }; }
  /** Nobody waits long: a bus still out of sight is sent on to the last corner before the stop. */
  function hurry({ u, gap, m }) { const t = traffic.table[u.route], from = m - 75; if (gap < 90 || u.seen || from < 0) return; const p = new THREE.Vector3(); if (!t.pose(from, p)) return; const free = [...traffic.units.values()].every((o) => o === u || !o.matrix.elements[5] || Math.hypot(o.matrix.elements[12] - p.x, o.matrix.elements[14] - p.z) > (o.line ? 26 : 13)); if (!free) return; const when = (to) => { let k = 0; while (k < t.total && t.where(k) < to) k += 0.25; return k; }; u.phase += (when(from + u.back) - u.k) / t.total; }
  function choose(s) { hud.sheet(`${s.name} 정류장`, [{ name: '버스', lead: '타고 싶은 버스를 고르면 곧 들어와요.', rows: () => serve(s).map((line) => ({ name: title(line), note: '창가에 앉아 도시를 구경해요. 내릴 때는 벨을 눌러요.', color: PAINT[line] ?? '#3f9a8c', dot: line.slice(0, 5), button: '기다리기', go: () => { const n = next(line, s); hud.close(); if (!n) return hud.toast('지금은 오는 버스가 없어요.', 'soft'); hurry(n); wait = { u: n.u, s, line, since: clock }; hud.toast(`${title(line)}가 오고 있어요!`, 'gold'); } })) }]); }
  function board(u) { wait = null; ride = { u, view: 0, bell: false, passed: 0, still: true, last: null }; L.busy = true; hud.busy(true); turn.hidden = false; turn.textContent = VIEWS[1]; me.doing = { hidden: true }; me.wheel = follow; me.shot = shot; me.cutTo = true; me.look.pitch = 0; settle(); me.look.yaw = Math.atan2(fwd.x, fwd.z) + Math.PI - 1.1; hud.toast(`삑! ${title(u.line)}에 탔어요.`, 'gold'); }
  function off(words) { const { u } = ride; ride = null; me.wheel = me.shot = me.doing = null; me.cutTo = false; L.busy = false; hud.busy(false); hud.gauge(''); turn.hidden = true; let to = null; for (const [side, along] of [[1, 2], [1, 0], [1, -2], [1, 4], [-1, 2], [-1, -2]]) for (const out of [3.2, 4.2, 2.3]) { if (to) break; const x = at.x + right.x * side * out + fwd.x * along, z = at.z + right.z * side * out + fwd.z * along, y = ground.height(x, z, at.y + 1.6); if (y !== undefined && y > sea && Math.abs(y - at.y) < 1.2 && !walls.ray({ x, y: y + 0.8, z }, { x: right.x * side, y: 0, z: right.z * side }, 0.5)) to = { x, y, z }; } u.held = false; me.stand(to ?? { x: at.x, y: ground.height(at.x, at.z, at.y + 1) ?? at.y, z: at.z }, Math.atan2(right.x, right.z)); if (to) me.look.yaw = Math.atan2(to.x - at.x, to.z - at.z) + 0.5; if (words) hud.toast(words, 'gold'); }
  function settle() { const m = ride.u.matrix; if (m.elements[5]) { m.extractBasis(fwd, up, right); at.setFromMatrixPosition(m); } }
  function follow() { const was = Math.atan2(fwd.x, fwd.z); settle(); me.look.yaw += Math.atan2(Math.sin(Math.atan2(fwd.x, fwd.z) - was), Math.cos(Math.atan2(fwd.x, fwd.z) - was)); return { x: at.x, y: at.y, z: at.z, yaw: me.look.yaw - Math.PI }; }
  function shot(eye, aim) {
    const { yaw, pitch } = me.look, half = ride.u.long / 2; if (ride.view === 2) { const r = Math.min(17, half + 9); eye.copy(at).add(aim.set(Math.sin(yaw) * r, 6.5 + pitch * 8, Math.cos(yaw) * r)); aim.copy(at); aim.y += 1.6; const w = walls.big.ray({ x: at.x, y: at.y + 4.2, z: at.z }, { x: Math.sin(yaw), y: 0.2, z: Math.cos(yaw) }, r); if (w) eye.lerp(aim, 1 - Math.max(0.35, (w.t - 0.6) / r)); return true; }
    const seat = ride.view ? { ...FRONT, ...ride.u.front, x: ride.u.front?.x ?? half - 1.6 } : { ...SEAT, ...ride.u.seat }; eye.copy(at).addScaledVector(fwd, seat.x).addScaledVector(up, seat.y).addScaledVector(right, seat.z); aim.set(-Math.sin(yaw), -pitch * 0.9 - 0.04, -Math.cos(yaw)).add(eye); return true;
  }
  turn.onclick = () => { if (!ride) return; ride.view = (ride.view + 1) % 3; turn.textContent = VIEWS[(ride.view + 1) % 3]; me.look.yaw = Math.atan2(fwd.x, fwd.z) + Math.PI + [-1.1, 0, 0.5][ride.view]; me.look.pitch = 0; };
  function ring() { if (!ride) return; if (slow(ride.u)) return off('버스에서 내렸어요.'); if (ride.bell) return off('급하게 내렸어요. 조심조심!'); ride.bell = true; hud.toast('삐! 다음 정류장에서 내려요.', '', 1.8); }
  return {
    get on() { return !!ride; },
    offer() {
      if (ride || !units.length) return null; const here = units.filter((u) => !u.held && slow(u) && u.matrix.elements[5] && Math.hypot(u.matrix.elements[12] - me.at.x, u.matrix.elements[14] - me.at.z) < u.long / 2 + 3.6)[0];
      if (here && stops.some((s) => far(s, me.at) < 16)) return { label: `${here.line} 타기`, far: 0.4, go: () => board(here) }; const s = stops.filter((q) => far(q, me.at) < 8).sort((a, b) => far(a, me.at) - far(b, me.at))[0]; return s && !wait ? { label: '버스 기다리기', far: far(s, me.at) * 0.8, go: () => choose(s) } : null;
    },
    key(code) { if (!ride) return false; if (code === 'KeyE') ring(); else if (code === 'Escape') off('버스에서 내렸어요.'); else if (code === 'KeyC') turn.click(); return true; },
    marks: () => wait && wait.u.matrix.elements[5] ? [{ x: wait.u.matrix.elements[12], y: wait.u.matrix.elements[13] + 4.4, z: wait.u.matrix.elements[14], kind: 'goal', text: wait.line }] : ride ? [] : stops.filter((s) => far(s, me.at) < 34).filter((s, i, a) => a.findIndex((q) => q.name === s.name && Math.hypot(q.at[0] - s.at[0], q.at[1] - s.at[1]) < 4) === i).map((s) => ({ x: s.at[0], y: (ground.height(s.at[0], -s.at[1], me.at.y + 3) ?? me.at.y) + 3.4, z: -s.at[1], kind: 'soft', text: s.name })),
    step(dt, t) {
      clock = t; for (const u of units) { if (u.was !== undefined && u.s !== undefined) u.speed = (u.s - u.was) / Math.max(dt, 1e-3); u.was = u.s; }
      if (wait && (clock - wait.since > 90 || far(wait.s, me.at) > 40)) wait = null; if (!ride) return;
      const { u } = ride; if (!u.matrix.elements[5]) return off('종점이에요! 모두 내려 주세요.'); const stop = slow(u), here = stops.filter((s) => s.line === u.line || s.lines?.includes(u.line)).map((s) => ({ s, d: far(s, at) })).sort((a, b) => a.d - b.d)[0];
      if (stop && !ride.still && here?.d < 16 && ride.last !== here.s.name) { ride.last = here.s.name; ride.passed++; L.moved(keep.did({ do: 'bus' })); if (ride.bell) return off(`${here.s.name}에 내렸어요.`); hud.toast(`${here.s.name}입니다.`, '', 2.4); } if (!stop) ride.still = false;
      hud.gauge(title(u.line), ride.bell ? '다음 정류장에서 내려요 · 한 번 더 누르면 바로 내리기' : `밀어서 둘러보기 · E ${stop ? '내리기' : '벨 누르기'}`); hud.act.hidden = false; hud.act.dataset.keep = ''; hud.offers({ label: stop || ride.bell ? '내리기' : '벨 누르기', go: ring });
    },
    hide() { if (ride) off(); wait = null; },
  };
}
