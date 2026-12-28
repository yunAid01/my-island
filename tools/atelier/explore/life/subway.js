// Riding the city's own train: a window seat over the viaduct, through the tunnel in the hill, and back to the station on the other line.
import * as THREE from 'three';
import { cabin } from './cabin.js';

const SQUARE = { x: 58, z: 36 }, FLOOR = 1.12, CAR = 3;
export function subway(L) {
  const { traffic, tune, hud, me, keep, ground } = L, rails = ['rail-0', 'rail-1'], units = rails.map((r) => [...traffic.units.values()].filter((u) => u.route === r).sort((a, b) => a.back - b.back)[CAR]), box = hud.box; let ride = null, room = null;
  /** When the train stands at the platform and when it goes in and out of the hills. */
  const plan = rails.map((r, i) => { const t = traffic.table[r], back = units[i].back; let stand = 0, leave = 0, held = -1; for (let k = 0; k < t.total; k += 0.25) { const s = t.where(k), next = t.where(k + 0.25); if (s < t.long && next - s < 0.012 && s > 200) { if (held < 0) { held = 0; stand = k; } leave = k; }} const at = (s) => { let k = 0; while (k < t.total && t.where(k) - back < s) k += 0.25; return k; }; return { stand, leave, out: at(t.long - 62), into: at(62) }; });
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#12181c;opacity:0;transition:opacity .45s;pointer-events:none'; box.prepend(veil);
  const turn = document.createElement('button'); turn.textContent = '밖에서 보기'; turn.dataset.keep = ''; turn.hidden = true; turn.onclick = () => { if (!ride) return; ride.outside = !ride.outside; turn.textContent = ride.outside ? '창가에 앉기' : '밖에서 보기'; me.cutTo = true; }; box.querySelector('.do').prepend(turn);
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), at = new THREE.Vector3();
  function begin(first) { hud.close(); room ??= cabin(); L.scene.add(room); ride = { legs: [first, 1 - first], leg: 0, clock: plan[first].leave - 3.5, outside: false, fade: 0.5, side: first ? -1 : 1 }; L.busy = true; hud.busy(true); hud.offers(null); turn.hidden = false; turn.textContent = '밖에서 보기'; me.doing = { hidden: true }; me.wheel = follow; me.shot = shot; me.cutTo = true; me.look.pitch = 0; veil.style.opacity = 1; tune(ride.clock); hud.toast('띠리리! 열차가 출발합니다.', 'gold'); aimOut = true; }
  let aimOut = false;
  function end(words) { room.removeFromParent(); ride = null; for (const u of units) u.off = false; me.wheel = me.shot = me.doing = null; me.cutTo = false; L.busy = false; hud.busy(false); hud.gauge(''); turn.hidden = true; veil.style.opacity = 0; const y = ground.height(SQUARE.x, SQUARE.z, 9) ?? 6.7; me.stand({ x: SQUARE.x, y, z: SQUARE.z }, 2); if (words) hud.toast(words, 'gold'); }
  /** You go where the carriage goes, so light and scenery keep up with you. */
  function follow() { const m = units[ride.legs[ride.leg]].matrix; if (m.elements[5]) { m.extractBasis(fwd, up, right); at.setFromMatrixPosition(m); } const yaw = Math.atan2(fwd.x, fwd.z); if (aimOut) { aimOut = false; me.look.yaw = yaw + Math.PI + ride.side * 1.15; } return { x: at.x, y: at.y + FLOOR, z: at.z, yaw: me.look.yaw - Math.PI }; }
  function shot(eye, aim) {
    const car = units[ride.legs[ride.leg]]; room.visible = car.off = !ride.outside; car.matrix.decompose(room.position, room.quaternion, room.scale);
    if (ride.outside) { eye.copy(at).addScaledVector(right, -ride.side * 30).addScaledVector(fwd, -26); eye.y += 13; aim.copy(at).addScaledVector(fwd, 12); aim.y += 1; return true; }
    const { yaw, pitch } = me.look; eye.copy(at).addScaledVector(right, -ride.side * 0.82).addScaledVector(fwd, -0.9); eye.y += FLOOR + 1.2; aim.set(-Math.sin(yaw), -pitch * 0.9 - 0.06, -Math.cos(yaw)).add(eye); return true;
  }
  const choose = () => hud.sheet('미래도시 순환 열차', [{ name: '타는 곳', lead: '창가에 앉아 도시를 한 바퀴 돌아요. 밀어서 둘러보고, 언제든 내릴 수 있어요.', rows: () => [['남쪽 한 바퀴', '하천과 차고지를 지나 언덕 터널까지', '#3f9a8c', 0], ['북쪽 한 바퀴', '백화점과 아파트를 지나 산 아래 터널까지', '#e9a83a', 1]].map(([name, note, color, i]) => ({ name, note, color, dot: i ? '북' : '남', button: '타기', go: () => begin(i) })) }]);
  return {
    get on() { return !!ride; },
    offer: (near) => { const d = near(50, -31); return d < 5 ? { label: '지하철 타기', far: 1, go: choose } : null; },
    key(code) { if (!ride) return false; if (code === 'KeyE' || code === 'Escape') end('중앙역에 내렸어요.'); else if (code === 'KeyC') turn.click(); return true; },
    step(dt, t) {
      if (!ride) return; room.sway(t); ride.clock += dt; tune(ride.clock); const now = plan[ride.legs[ride.leg]]; if (ride.fade > 0 && (ride.fade -= dt) <= 0) veil.style.opacity = 0;
      const last = ride.leg === 1, left = last ? now.stand - ride.clock : 1; hud.gauge(ride.leg ? '다음 역은 미래도시 중앙역입니다' : '미래도시 순환 열차', '밀어서 둘러보기 · E 내리기'); hud.act.hidden = false; hud.act.dataset.keep = ''; hud.offers({ label: '내리기', go: () => end('중앙역에 내렸어요.') });
      if (!last && ride.clock > now.out - 0.5) veil.style.opacity = 1;
      if (!last && ride.clock > now.out) { units[ride.legs[0]].off = false; ride.leg = 1; ride.clock = plan[ride.legs[1]].into; ride.side *= -1; ride.fade = 0.5; tune(ride.clock); aimOut = true; }
      else if (last && left < -1.5) { end('미래도시 한 바퀴, 잘 다녀왔어요!'); L.moved(keep.did({ do: 'subway' })); }
    },
    hide() { if (ride) end(); },
  };
}
