// Rods, floats, reels and bait of the islands: a rail in the shop, and the box you carry with you.
import { tackles, wornTackle } from '../../../../src/world/far-isles/life/gear.ts';
import { number } from './hud.js';

const SLOT = { rod: '낚싯대', float: '찌', reel: '릴', bait: '미끼' }, hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
const good = (t) => [t.window && `잘 맞는 칸 +${Math.round(t.window * 100)}%`, t.rare && `희귀 +${Math.round(t.rare * 100)}%`, t.quick && `입질 ${Math.round(t.quick * 100)}% 빠르게`, t.calm && `물고기 힘 -${Math.round(t.calm * 100)}%`].filter(Boolean).join(' · ');
/** Everything this island sells. What you own is taken in hand with the same button. */
export function tackleRows(L, host) {
  const { keep, hud } = L, log = keep.log();
  return tackles.filter((t) => t.isle === L.isle).map((t) => {
    const n = keep.left(t.id), bait = t.slot === 'bait', worn = wornTackle(log, t.slot) === t, own = n > 0 && !bait, short = t.stars ? keep.stars() < t.cost : keep.miles() < t.cost;
    return { name: `${t.name}${bait && n ? ` · ${n}개 있음` : ''}`, note: `${SLOT[t.slot]} · ${t.note} ${good(t)}`, host: host(t.id), color: hex(t.paint[0]), lit: worn, button: own ? (worn ? '쓰는 중' : '쓰기') : `${t.stars ? '종이별 ' : ''}${number(t.cost)}${t.stars ? '개' : '마일'}`, off: own && worn,
      go: () => {
        if (own) { keep.putOn(t.slot, t.id); return; } if (short) { hud.toast(t.stars ? '종이별이 모자라요. 몬스터를 잡으면 나와요.' : '마일이 모자라요.', 'soft'); return; }
        if (!keep.getTackle(t.id)) { hud.toast('지금은 살 수 없어요.', 'soft'); return; } hud.toast(bait ? `${t.name} ${t.packs}개를 챙겼어요!` : `${t.name}, 이제 내 장비예요!`, 'gold'); hud.miles(keep.miles()); L.stars.burst(L.me.at.x, L.me.at.y + 2.3, L.me.at.z, [t.paint[0], t.paint[1], 0xfff3b0], 14, 2.6); L.moved(keep.did({ do: 'buy', id: t.id }));
      } };
  });
}
tackleRows.of = (isle) => tackles.filter((t) => t.isle === isle);
/** What is in the box, from either island. Taking a piece off brings back the gear from home. */
tackleRows.mine = ({ keep }) => {
  const log = keep.log(), rows = tackles.filter((t) => keep.left(t.id)).map((t) => { const worn = wornTackle(log, t.slot) === t; return { name: `${t.name}${t.slot === 'bait' ? ` ${keep.left(t.id)}개` : ''}`, note: `${SLOT[t.slot]} · ${good(t)}`, color: hex(t.paint[0]), dot: SLOT[t.slot].slice(-2), lit: worn, button: worn ? '빼기' : '쓰기', go: () => keep.putOn(t.slot, worn ? undefined : t.id) }; });
  return rows.length ? rows : [{ name: '아직 비어 있어요', note: '섬 상점의 낚시 칸에서 이 섬에만 있는 장비를 팔아요. 그전까지는 꾸익섬 장비를 써요.', color: '#cbbd9f', dot: '상자', dim: true }];
};
