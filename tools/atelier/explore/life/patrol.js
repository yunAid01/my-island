// Tag with the patrol cars. They only ever drive where you have driven, so they never cut through a wall, and all that is at stake is a paper ticket.
import { build } from './garage.js';

const TIME = 60, START = 26;
export function patrols(L) {
  const { me, hud, keep, scene } = L, trail = []; let cars = null, on = false, time = 0, close = 0, clock = 0;
  const place = (c) => { let i = c.i; while (i < trail.length - 2 && trail[i + 1].s < c.s) i++; c.i = i; const a = trail[i], b = trail[Math.min(i + 1, trail.length - 1)], u = Math.max(0, Math.min(1, (c.s - a.s) / (b.s - a.s || 1))); const mix = (k) => a[k] + (b[k] - a[k]) * u; return { x: mix('x'), y: mix('y'), z: mix('z'), tilt: mix('tilt'), yaw: a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * u }; };
  function stop(words, won) { if (!on) return; on = false; for (const c of cars) c.body.root.removeFromParent(); hud.gauge(''); if (words) hud.toast(words, won ? 'gold' : 'soft', 4); if (won) L.stars.burst(me.at.x, me.at.y + 2, me.at.z, [0x4a8aff, 0xff5a4a, 0xffd84d], 34, 5); }
  return {
    get on() { return on; }, stop,
    start() {
      if (on || !L.driving) return; const end = trail.at(-1)?.s ?? 0; if (end - (trail[0]?.s ?? 0) < START + 12) { hud.toast('순찰차가 아직 못 봤어요. 조금 달린 다음에 울려 봐요!', 'soft'); return; }
      cars ??= [build('patrol'), build('patrol')].map((body) => ({ body, s: 0, v: 0, i: 0 })); cars.forEach((c, i) => { c.s = Math.max(trail[0].s, end - START - i * 9); c.v = 6; c.i = 0; scene.add(c.body.root); }); on = true; time = 0; close = 0; hud.toast('삐뽀삐뽀! 술래잡기 시작!', 'gold');
    },
    step(dt, t) {
      clock = t; const d = L.driving; if (!d) { trail.length = 0; if (on) stop('차에서 내려서 술래잡기가 끝났어요.'); return; }
      const end = trail.at(-1), { x, y, z, yaw, tilt } = d.w, far = end ? Math.hypot(x - end.x, z - end.z) : 9; if (far > 0.6) { trail.push({ x, y, z, yaw, tilt, s: (end?.s ?? 0) + (end ? far : 0) }); if (trail.length > 420) { trail.shift(); if (on) for (const c of cars) c.i = Math.max(0, c.i - 1); } }
      if (!on || trail.length < 3) return; time += dt; const nose = trail.at(-1).s;
      cars.forEach((c, i) => { const ahead = i ? cars[i - 1].s : nose, gap = ahead - c.s, top = Math.min(d.ride.top * 0.86, 11 + time * 0.13) + (gap > 45 ? 3 : 0), want = gap < 4.6 ? 0 : Math.min(top, (gap - 4) * 1.5); c.v += Math.max(-dt * 14, Math.min(dt * 6, want - c.v)); const go = Math.max(0, c.v * dt); c.s += go; const p = place(c); c.body.root.position.set(p.x, p.y, p.z); c.body.root.rotation.set(-p.tilt, p.yaw, 0); c.body.move(dt, go, 0); });
      const gap = nose - cars[0].s; close = gap < 6.2 && Math.abs(d.w.speed) < 7 ? close + dt : Math.max(0, close - dt * 2); hud.gauge(gap < 10 ? '바로 뒤에 있다! 달려!' : '삐뽀삐뽀! 순찰차가 쫓아와요', `${Math.ceil(TIME - time)}초만 버티면 이겨요`, Math.max(0, 1 - time / TIME), gap < 10);
      if (close > 1.3) { const lost = keep.fine(20); stop(`잡혔다! 순찰차가 웃으며 딱지를 줬어요. ${lost ? `-${lost}마일` : ''}`); return; }
      if (time >= TIME) { stop('따돌렸다! 순찰차가 박수를 보내요.', true); const won = keep.earn(120, { do: 'chase' }); hud.toast(`술래잡기 승리! +${won.miles}마일`, 'gold', 4); L.moved(won.moved); }
    },
    marks: () => on ? cars.map((c) => ({ x: c.body.root.position.x, y: c.body.root.position.y + 2.6, z: c.body.root.position.z, kind: 'ask', text: Math.floor(clock * 4) % 2 ? '삐' : '뽀' })) : [],
  };
}
