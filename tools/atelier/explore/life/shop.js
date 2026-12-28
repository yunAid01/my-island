// The island's own shop: clothes, pet clothes, furniture and, in the city, hair. Whatever you pick is worn right there, seen from the front, before you pay.
import { carve } from './props.js';
import { barberStand, giftStall } from './shop-shapes.js';
import { number } from './hud.js';
import { tackleRows } from './tackle-box.js';

const TABS = { tackle: ['낚시', '여기서만 파는 낚시 장비예요. 산 장비는 바로 손에 들어요.'], cloth: ['옷', '옷을 누르면 바로 입어 볼 수 있어요.'], pet: ['펫 옷', '한 벌 사면 친구들이 다 같이 입어요.'], room: ['가구', '산 가구는 집 보관함으로 보내 드려요.'], hair: ['머리', '이발사 싹둑이 예쁘게 잘라 줘요.'], dye: ['염색', '지금 머리 그대로 색만 바꿔요.'] };
const PLACES = {
  dankook: [{ at: [-22, 106], yaw: -2.3, title: '단국섬 기념품점', label: '기념품점 구경', build: giftStall([0x2f5fae, 0xfff6e2], 0xf2b632), kinds: ['cloth', 'tackle', 'pet', 'room'] }],
  'future-city': [{ at: [66, 124], yaw: Math.PI, title: '꾸익 백화점', label: '백화점 구경', build: giftStall([0x3f9a8c, 0xfff6e2], 0xff7a9c), kinds: ['cloth', 'tackle', 'pet', 'room', 'hair', 'dye'] },
    { at: [482.8, -434.6], yaw: 0.9, title: '싹둑 이발소', label: '머리 하기', build: barberStand, kinds: ['hair', 'dye'] }],
};
export function shop(L) {
  const { me, hud, keep, props, camera } = L, desk = keep.shop, places = desk ? (PLACES[L.isle] ?? []) : []; let open = null, spin = 0, turning = false;
  for (const p of places) p.prop = props.add({ east: p.at[0], north: p.at[1], yaw: p.yaw, r: 1.35, wide: 1.25, far: 95, build: () => carve(p.build) });
  const hosts = new Map(), host = (kind, key) => { const id = kind + key; let h = hosts.get(id); if (!h) { h = document.createElement('i'); h.className = 'dot'; hosts.set(id, h); } return h; };
  function enter(place) {
    const kinds = place.kinds.filter((k) => k === 'tackle' || desk.cards(k).length); let words = '', chosen = '';
    const tackles = tackleRows.of(L.isle), row = (kind) => (c) => {
      const pic = kind !== 'dye' && c.key !== 'own', own = c.owned && kind !== 'room', price = c.miles ? `${number(c.miles)}마일` : c.gift ? '선물 받기' : '바꾸기';
      return { name: c.name, note: c.note, host: pic ? host(kind, c.key) : null, color: `#${c.color.toString(16).padStart(6, '0')}`, lit: chosen === kind + c.key, button: c.worn ? (kind === 'cloth' ? '입는 중' : '지금 머리') : own ? '입기' : price, off: c.worn,
        pick: () => { chosen = kind + c.key; words = ''; desk.fit(kind, c.key); },
        go: () => { const r = desk.buy(kind, c.key); words = r.words; if (!r.ok) { hud.toast(r.words, 'soft'); return; } desk.off(); chosen = ''; me.cheer(1.6); hud.toast(r.words, 'gold'); hud.miles(keep.miles()); L.stars.burst(me.at.x, me.at.y + 2.3, me.at.z, [0xffe88a, 0xf59ab8, 0x9fe0d0], 14, 2.6); if (c.miles) L.moved(keep.did({ do: 'buy', id: c.key })); } };
    };
    const show = (kind) => () => { chosen = words = ''; desk.off(); open.kind = kind; if (kind === 'tackle') { desk.photos(kind, tackles.map((t) => [t.id, host(kind, t.id)])); return; } const cards = desk.cards(kind); if (kind !== 'dye') desk.photos(kind, cards.filter((c) => c.key !== 'own').map((c) => [c.key, host(kind, c.key)])); };
    open = { place, kind: kinds[0], yaw: Math.atan2(me.at.x - place.prop.at.x, me.at.z - place.prop.at.z) }; me.face(open.yaw); me.still = true; me.shot = view; spin = 0; turning = false; hud.box.classList.add('shopping'); show(kinds[0])();
    hud.sheet(place.title, kinds.map((k) => ({ name: TABS[k][0], enter: show(k), lead: () => words || `${TABS[k][1]} · 지금 ${number(keep.miles())}마일${k === 'tackle' ? `, 종이별 ${keep.stars()}개` : ''}`, rows: () => k === 'tackle' ? tackleRows(L, (id) => host(k, id)) : desk.cards(k).map(row(k)) })), leave, true);
    const b = document.createElement('button'); b.textContent = '돌아 보기'; b.onclick = () => { turning = !turning; }; hud.box.querySelector('.sheet header h2').after(b); // see the back as well
  }
  function leave() { open = null; desk?.off(); me.still = false; me.shot = null; hud.box.classList.remove('shopping'); }
  /** From the front, with the figure in the part of the picture the list leaves free. */
  function view(eye, aim) {
    const tall = camera.aspect < 1, back = tall ? 7.2 : open.kind === 'pet' ? 6 : 4.9, a = open.yaw + spin, s = Math.sin(a), c = Math.cos(a), side = tall ? 0 : 1.15, low = tall ? -0.55 : open.kind === 'pet' ? 0.95 : 1.15;
    aim.set(me.at.x + c * side, me.at.y + low, me.at.z - s * side); eye.set(aim.x + s * back, me.at.y + low + (tall ? 1.9 : 0.75), aim.z + c * back); const w = L.walls.ray({ x: aim.x, y: me.at.y + 1.3, z: aim.z }, { x: s, y: 0, z: c }, back + 0.3); if (w) eye.lerp(aim, 1 - Math.max(2.6, w.t - 0.3) / back); return true;
  }
  L.gift = (gift) => { if (gift.kind === 'cloth' && desk?.present(gift.id)) me.cheer(2.4); };
  return {
    offer() { if (open) return null; const best = places.filter((p) => p.prop.at).map((p) => ({ p, far: Math.hypot(p.prop.at.x - me.at.x, p.prop.at.z - me.at.z) })).filter((o) => o.far < 3.7).sort((a, b) => a.far - b.far)[0]; return best ? { label: best.p.label, far: best.far * 0.7, go: () => enter(best.p) } : null; },
    marks() { return open ? [] : places.filter((p) => p.prop.body?.visible && Math.hypot(p.prop.at.x - me.at.x, p.prop.at.z - me.at.z) < 48).map((p) => ({ x: p.prop.at.x, y: p.prop.at.y + 3.3, z: p.prop.at.z, kind: 'soft', text: p.title })); },
    /** Pets come out to the front while their own rail is open. */
    step(dt) {
      if (!open) return; if (turning) spin += dt * 1.8; if (open.kind !== 'pet') return;
      const s = Math.sin(open.yaw), c = Math.cos(open.yaw); L.figure.parent.children.filter((o) => o.visible && o.name.startsWith('travel-pet')).forEach((o, i) => { const side = 1.05 - i * 0.95 + (i > 1 ? -0.35 : 0), out = 1.15 + (i === 1 ? 0.35 : 0), x = me.at.x + s * out + c * side, z = me.at.z + c * out - s * side; o.position.set(x, L.ground.height(x, z, me.at.y + 1) ?? me.at.y, z); o.rotation.y = open.yaw; });
    }, hide() { if (open) leave(); },
  };
}
