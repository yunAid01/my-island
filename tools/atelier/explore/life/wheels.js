// At the wheel: your own bike or car anywhere, and in the city any car that comes along. One place moves the vehicle, its rider and the view.
import { parked, roll } from '../../../../src/world/far-isles/life/drive.ts';
import { rides } from '../../../../src/world/far-isles/life/rides.ts';
import { vehicle } from './garage.js';
import { street } from './street.js';

const SHARED = { id: 'shared', name: '거리에서 빌린 차', top: 22, pull: 8.5, turn: 1.5, long: 4.5, wide: 1.85, shared: true };
export function wheels(L) {
  const { me, hud, keep, ground, walls, sea, people, scene, traffic } = L, box = hud.box, road = traffic && street(L), left = new Set(), world = { height: ground.height, ray: walls.ray, sea };
  const speed = document.createElement('div'); speed.className = 'speed'; box.append(speed); const extra = (text, go) => { const b = document.createElement('button'); b.textContent = text; b.dataset.wheel = b.dataset.keep = ''; b.onclick = go; box.querySelector('.do').prepend(b); return b; };
  const call = document.createElement('button'); call.textContent = '탈것'; call.dataset.garage = ''; hud.bag.append(call); let now = null, clock = 0, metres = 0, blows = [];
  const folk = (x, z, r) => { let least = 99; for (const p of people.all) if (p.at && p.body?.root.visible && !p.hidden) least = Math.min(least, Math.hypot(p.at.x - x, p.at.z - z) - r - 0.55); for (const m of L.foes.all) if (m.at && m.body?.visible) least = Math.min(least, Math.hypot(m.at.x - x, m.at.z - z) - r - m.foe.size * 0.4); return least; };
  /** Three rings along the car stand for its whole length. */
  const room = (x, z, yaw, r, y) => { let least = 99; for (const q of [-1, 0, 1]) { const px = x + Math.sin(yaw) * q * r.long * 0.34, pz = z + Math.cos(yaw) * q * r.long * 0.34; least = Math.min(least, folk(px, pz, r.wide * 0.5), road ? road.room(px, y, pz, r.wide * 0.5) : 99); } return least; };
  function enter(ride, place, unit) {
    now = { ride, w: parked(place.x, place.y, place.z, place.yaw), unit, body: unit ? null : vehicle(ride.id), bumps: 0 }; if (unit) { unit.held = unit.mine = true; left.delete(unit); } else scene.add(now.body.root);
    L.driving = now; me.reach = ride.shared ? 11.5 : ride.long > 2.4 ? 11 : 10; me.wheel = steer; me.doing = null; me.look.yaw = place.yaw + Math.PI; me.look.pitch = -0.16; box.classList.add('driving'); hud.offers(null); draw();
    hud.toast(unit ? '빌린 차 출발! 천천히, 안전하게.' : `${ride.name} 출발!`, '', 2); hud.toast(matchMedia('(pointer: coarse)').matches ? '스틱 위아래로 가속과 후진, 좌우로 방향' : 'W·S 가속과 후진, A·D 방향, 스페이스 브레이크, H 경적', 'soft', 4.5);
  }
  function draw() {
    const { w, body, unit, ride } = now, s = Math.sin(w.yaw), c = Math.cos(w.yaw), up = Math.cos(w.tilt), rise = Math.sin(w.tilt);
    if (unit) unit.matrix.set(s * up, -s * rise, -c, w.x, rise, up, 0, w.y + 0.03, c * up, -c * rise, s, w.z, 0, 0, 0, 1); else { body.root.position.set(w.x, w.y, w.z); body.root.rotation.set(-w.tilt, w.yaw, 0); }
    me.doing = unit ? { hidden: true } : { ride: { pose: ride.pose, seat: ride.seat || body.seat, phase: body.phase(), steer: -w.steer, tilt: w.tilt } };
  }
  const held = new Set(); addEventListener('keydown', (e) => held.add(e.code)); addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear());
  function steer(sx, sz, dt) {
    const { w, ride } = now, free = !hud.open && !now.stop, was = w.far, space = room(w.x, w.z, w.yaw, ride, w.y), gas = free && Math.abs(sz) > 0.12 ? -Math.max(-1, Math.min(1, sz)) : 0, hit = roll(w, ride, gas, free ? Math.max(-1, Math.min(1, sx)) : 0, held.has('Space') || !free, dt, world, (x, z, yaw) => { const next = room(x, z, yaw, ride, w.y); return next < 0 && next < space; });
    if (hit > 4 && clock - (now.hit ?? -9) > 0.8) { now.hit = clock; now.bumps++; L.stars.burst(w.x + Math.sin(w.yaw) * ride.long / 2, w.y + 0.8, w.z + Math.cos(w.yaw) * ride.long / 2, [0xffe88a, 0xffffff], 6, 2.4); if (ride.shared) hud.toast(now.bumps === 1 ? '쿵! 빌린 차니까 살살 몰자.' : '쿵! 범퍼가 튼튼해서 다행이다.', 'soft', 1.8); }
    const gone = w.far - was; now.body?.move(dt, gone, -w.steer); metres += Math.abs(gone); if (metres > 25) { const n = Math.floor(metres); metres -= n; L.moved(keep.did({ do: 'drive', n })); } draw(); return w;
  }
  /** Out on the side where there is ground to stand on. */
  function leave(words) {
    if (!now) return; const { w, ride, unit, body } = now, out = ride.wide / 2 + 0.75; let to = null;
    for (const [s, f] of [[1, 0], [-1, 0], [1, 0.8], [-1, 0.8], [1, -0.8], [-1, -0.8]]) { const x = w.x + Math.cos(w.yaw) * s * out + Math.sin(w.yaw) * f * ride.long / 2, z = w.z - Math.sin(w.yaw) * s * out + Math.cos(w.yaw) * f * ride.long / 2, y = ground.height(x, z, w.y + 1); if (y !== undefined && Math.abs(y - w.y) < 0.9 && !walls.ray({ x: w.x, y: w.y + 1, z: w.z }, { x: (x - w.x) / out, y: 0, z: (z - w.z) / out }, out + 0.5)) { to = { x, y, z }; break; } }
    if (unit) { unit.mine = false; if (to) left.add(unit); else unit.held = false; } else body.root.removeFromParent(); to ??= { x: w.x, y: w.y, z: w.z }; now = L.driving = null; me.wheel = null; me.reach = undefined; me.doing = null; box.classList.remove('driving'); me.look.pitch = 0; me.stand(to, w.yaw, false); if (words) hud.toast(words, 'soft', 2.2);
  }
  function take(unit) { const e = unit.matrix.elements; enter({ ...SHARED, long: unit.long, wide: unit.long < 4.2 ? 1.9 : 1.85 }, { ...road.at(unit), yaw: Math.atan2(e[0], e[2]) }, unit); }
  function mount(ride) { hud.close(); const y = me.at.y, yaw = me.yaw, tight = [1, -1].some((q) => { const h = ground.height(me.at.x + Math.sin(yaw) * q * ride.long / 2, me.at.z + Math.cos(yaw) * q * ride.long / 2, y + 1.1); return h === undefined || Math.abs(h - y) > 0.8; }) || walls.ray({ x: me.at.x, y: y + 0.7, z: me.at.z }, { x: Math.sin(yaw), y: 0, z: Math.cos(yaw) }, ride.long / 2 + 0.3); if (tight || L.busy) { hud.toast('여기는 좁아요. 조금 더 넓은 데서 타 봐요.', 'soft'); return; } enter(ride, { x: me.at.x, y, z: me.at.z, yaw }); }
  function list() {
    const mine = rides.filter((r) => keep.owns(r.id)), shop = rides.filter((r) => r.isle === L.isle && !keep.owns(r.id)), row = (r) => ({ name: r.name, note: `${r.note} 최고 시속 ${Math.round(r.top * 3.6)}km`, color: r.isle ? '#6fc3b2' : '#e9a83a', dot: r.isle ? '섬' : '꾸익' });
    hud.sheet('탈것', [{ name: '타기', lead: '타고 내리기는 V, 경적은 H예요.', rows: () => mine.map((r) => ({ ...row(r), button: '타기', go: () => mount(r) })) }, ...(shop.length ? [{ name: '새로 사기', lead: '한 번 사면 어느 섬에서나 탈 수 있어요.', rows: () => shop.map((r) => ({ ...row(r), name: `${r.name} · ${r.miles}마일`, button: keep.owns(r.id) ? '샀어요' : '사기', off: keep.owns(r.id) || keep.miles() < r.miles || keep.locked(), go: () => { if (keep.buyRide(r.id)) { hud.toast(`${r.name}, 이제 내 거!`, 'gold'); L.moved([]); hud.close(); list(); } } })) }] : [])]);
  }
  function horn() { if (!now) return; L.toot?.(); blows = [...blows.filter((t) => clock - t < 4), clock]; hud.toast('빵빵!', '', 0.9); if (blows.length >= 3 && road) { blows = []; L.chase?.start(); } }
  const toggle = () => { if (now) { if (Math.abs(now.w.speed) > 5) hud.toast('멈춘 다음에 내려요.', 'soft', 1.6); else leave(); } else if (!L.busy && !me.still) list(); };
  call.onclick = toggle; extra('경적', horn); const work = road && extra('할 일', () => L.jobs?.open());
  return {
    road, enter, leave, horn, get on() { return !!now; },
    offer() {
      if (now) return Math.abs(now.w.speed) < 5 ? { label: '내리기', far: 1.5, go: () => leave() } : null; if (!road) return null;
      const mine = [...left].filter((u) => road.far(u) < 4.2)[0]; if (mine) return { label: '차 타기', far: 1.2, go: () => take(mine) };
      const close = road.near(2.4); if (close && close.pace < 0.12) return { label: '차 뺏어 타기', far: 0.8, go: () => { take(close); } };
      const next = !(L.waved > clock) && road.coming(); return next ? { label: '차 세우기', far: 2.4, go: () => { next.wave = 9; L.waved = clock + 5; me.greet(clock); hud.toast('손을 들었더니 차가 멈춰 준다!', '', 2.4); } } : null;
    },
    key(code) { if (code === 'KeyV') { toggle(); return true; } if (!now) return false; if (code === 'KeyH') horn(); else if (code === 'KeyJ') work?.click(); else if (code === 'KeyE') { if (Math.abs(now.w.speed) < 5) leave(); } else if (code === 'Escape') return false; return ['KeyH', 'KeyJ', 'KeyE', 'Space', 'KeyR', 'KeyF'].includes(code); },
    step(dt, t) {
      clock = t; call.textContent = now ? '내리기' : '탈것';
      if (now) { const text = `${Math.round(Math.abs(now.w.speed) * 3.6)}`; if (speed.dataset.n !== text) { speed.dataset.n = text; speed.innerHTML = `${text} <small>km/h</small>`; } }
      if (road) { road.step(dt, [now ? { x: now.w.x, y: now.w.y, z: now.w.z, r: now.ride.wide * 0.6, push: true } : { ...me.at, r: me.wheel ? -9 : 0.5 }, ...[...left].map((u) => ({ ...road.at(u), r: 1 })), ...L.foes.all.filter((m) => m.at && m.body?.visible).map((m) => ({ ...m.at, r: m.foe.size * 0.4 }))]); for (const u of left) if (road.far(u) > 130) { left.delete(u); u.held = false; } }
    },
    marks: () => [...left].filter((u) => road.far(u) < 60).map((u) => ({ ...road.at(u), y: road.at(u).y + 2.4, kind: 'soft', text: '내 차' })),
    hide() { leave(); },
  };
}
