// Fishing on the islands with the very rod, float and nibbling shadow of 꾸익섬, but with fish that live only here.
import { angling } from '../../../../src/render/fishing/angling/angling.ts';
import { lurking } from '../../../../src/render/fishing/angling/lurking.ts';
import { castCamera } from '../../../../src/render/fishing/angling/fishing-view.ts';
import { heldGear } from '../../../../src/render/island-ride/life/isle-tackle.ts';
import { Nibbles, temperOf } from '../../../../src/world/fishing/encounter/nibbles.ts';
import { bite } from '../../../../src/world/far-isles/life/fish.ts';
import { waterAhead } from './waters.js';

const RANK = { common: '', rare: '희귀! ', legend: '전설!! ' }, CAUGHT = 3.6, MISS = 2.1;
export function angle(L) {
  const { me, hud, ground, walls, sea, camera } = L; let rod = null, now = null, clock = 0, dry = 0, spot = null, look = 0; const lurk = lurking();
  const water = () => (spot = waterAhead(L.isle, ground, walls, sea, me.at, me.yaw));
  const actor = L.figure, set = (phase) => { now.phase = phase; now.since = clock; };
  function end() { rod?.(actor, 'idle', 0, 0, 0); me.doing = null; me.still = false; me.shot = null; now = null; L.busy = false; hud.busy(false); hud.gauge(''); hud.offers(null); }
  function cast() {
    if (!water()) return; rod ??= angling(L.scene); me.face(spot.yaw); me.still = true; L.busy = true; hud.busy(true);
    const hour = L.keep.hour(), boons = L.keep.boons(), fish = bite(L.isle, spot.water, hour >= 19 || hour < 6, dry, Math.random, spot.spot, boons.rare), { rank } = fish.kind;
    now = { phase: 'cast', since: clock, spot: { ...spot }, gear: heldGear(L.keep.log(), L.keep.gear()), fish, line: new Nibbles(clock, Math.random(), temperOf(rank !== 'common', rank === 'legend'), { hold: 0.25 + boons.window, aim: 0.06, hurry: boons.quick * 0.6, calm: 0.15 + boons.calm * 3 }) }; me.shot = view; hud.offers({ label: '기다리는 중', go: press }); hud.act.dataset.keep = '';
  }
  function miss(words = '앗, 놓쳤다!') { set('miss'); dry++; hud.toast(words, 'soft'); hud.gauge(''); hud.offers(null); }
  function land() {
    const { kind, cm } = now.fish, news = L.keep.caught(kind.id, cm); set('caught'); dry = kind.rank === 'common' ? dry + 1 : 0; hud.offers(null); L.stars.burst(me.at.x, me.at.y + 2.4, me.at.z, kind.rank === 'common' ? [0x9fe0ee, 0xffffff] : [0xffd84d, 0xfff3b0, 0xf59ab8], kind.rank === 'legend' ? 60 : 18);
    hud.gauge(`${RANK[kind.rank]}${kind.name} ${cm}cm`, kind.note); hud.toast(news.fresh ? '처음 만난 물고기! 도감에 적었다.' : news.record ? '내 최고 기록 갱신!' : '아이스박스에 담았다.', news.fresh || news.record ? 'gold' : ''); L.moved(news.moved);
  }
  function press() {
    if (!now || now.phase === 'caught' || now.phase === 'miss' || now.phase === 'cast' && clock - now.since <= 0.4) return;
    const r = now.line.strike(clock); if (r !== 'caught') { miss(r === 'early' ? '너무 일찍 당겼다!' : undefined); return; }
    const used = L.keep.baited(); if (used && !used.left) hud.toast(`${used.t.name}를 다 썼어요. 상점에서 더 살 수 있어요.`, 'soft'); land();
  }
  const shotOf = () => ({ x: me.at.x, y: me.at.y, z: me.at.z, yaw: now.spot.yaw, water: now.spot.level, distance: now.spot.far });
  function view(eye, aim) { castCamera(shotOf(), camera.aspect, eye, aim, 1); if (now?.phase === 'caught') show(eye, aim); const low = ground.height(eye.x, eye.z, eye.y + 2); if (low !== undefined) eye.y = Math.max(eye.y, low + 0.6); return true; }
  // The catch is held at the chest, so the view comes down in front of it.
  function show(eye, aim) {
    const u = Math.min(1, (clock - now.since) / 0.9), k = u * u * (3 - 2 * u), a = now.spot.yaw + Math.PI + 0.32, mix = (from, to) => from + (to - from) * k;
    eye.set(mix(eye.x, me.at.x + Math.sin(a) * 4.4), mix(eye.y, me.at.y + 1.75), mix(eye.z, me.at.z + Math.cos(a) * 4.4)); aim.set(mix(aim.x, me.at.x), mix(aim.y, me.at.y + 1.05), mix(aim.z, me.at.z));
  }
  return {
    get on() { return !!now; }, press,
    offer() { if (now) return null; if (clock - look > 0.25) { look = clock; water(); } return spot && !me.wheel ? { label: '낚시', far: 2.4, go: cast } : null; },
    key(code) { if (!now) return false; if (code === 'Escape' && now.phase !== 'caught') { end(); return true; } if (code === 'Space' || code === 'KeyE' || code === 'KeyF' || code === 'Enter') { press(); return true; } return true; },
    step(dt, t) {
      clock = t; if (!now) return; let s = t - now.since;
      if (now.phase === 'cast' && s >= 0.7) { set('wait'); s = 0; hud.gauge('찌가 풍덩 잠기면 당기기!', now.spot.name ?? (now.spot.water === 'sea' ? '바다 낚시' : '민물 낚시')); }
      if (now.phase === 'wait' && clock >= now.line.bite) { set('bite'); s = 0; hud.gauge('왔다! 지금 당기기!'); hud.offers({ label: '당기기!', go: press }); }
      if (now.phase === 'bite' && s > now.line.window) { miss('미끼만 먹고 갔다…'); s = 0; }
      if (now.phase === 'caught' && s > CAUGHT || now.phase === 'miss' && s > MISS) { end(); return; }
      const { level, far } = now.spot, kind = now.fish.kind, distance = far; me.doing = { cast: { phase: now.phase, seconds: s, distance, level, net: false } };
      if (now.phase === 'caught') { me.face(now.spot.yaw + Math.min(1, s / 0.9) * Math.PI); }
      now.late = () => rod(actor, now.phase, s, level, kind.color ?? 0xffffff, distance, kind.name, false, undefined, now.gear, undefined, lurk(now.phase === 'wait' || now.phase === 'bite' ? now.line : null, kind.name, now.phase, s, t));
    },
    /** After the figure has moved, so the rod never trails a frame behind the hands. */
    after() { now?.late?.(); },
    hide() { if (now) end(); },
  };
}
