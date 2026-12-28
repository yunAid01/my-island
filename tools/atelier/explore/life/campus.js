// 단국섬's own pleasures: a tray at the student canteen, keepsakes that hold a memory, and the dash before class.
import { meals, menuOf } from '../../../../src/world/far-isles/life/meals.ts';
import { memories } from '../../../../src/world/far-isles/life/memories.ts';
import { carve } from './props.js';
import { flag, keepsakes, parasolTable, trayCart } from './campus-shapes.js';

const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
export function campus(L) {
  const { hud, keep, me, props } = L; let clock = 0;
  // 학식: today's three trays, eaten at a table in the sun.
  const cart = props.add({ east: -30, north: 98, yaw: -2.3, r: 1.25, wide: 1.2, build: () => carve(trayCart) }); for (const [i, [e, n]] of [[-37, 99], [-29, 108]].entries()) props.add({ east: e, north: n, yaw: i, r: 1.05, wide: 1, build: () => carve(parasolTable(i ? 0xef6a5a : 0x3f9a8c)) });
  function menu() {
    hud.sheet('혜당관 학생식당', [{ name: '오늘의 학식', lead: '먹고 나면 한동안 발걸음이 가벼워져요.', rows: () => menuOf(keep.day()).map((m) => ({ name: `${m.name} · ${m.miles}마일`, note: `${m.note} ${m.seconds}초 동안 ${Math.round((m.boost - 1) * 100)}% 빨라져요.`, color: `linear-gradient(135deg, ${hex(m.colors[0])} 45%, ${hex(m.colors[1])} 45% 72%, ${hex(m.colors[2])} 72%)`, button: '잘 먹겠습니다', off: keep.miles() < m.miles, go: () => eat(m) })) },
      { name: '먹어 본 메뉴', lead: `${meals.filter((m) => keep.log()[`meal.${m.id}`]).length}/${meals.length}가지를 먹어 봤어요. 식단은 날마다 바뀌어요.`, rows: () => meals.map((m) => { const n = keep.log()[`meal.${m.id}`]; return { name: n ? m.name : '아직 못 먹어 본 메뉴', note: n ? `${n}번 먹었어요. ${m.note}` : '식단에 나오는 날을 기다려 봐요.', color: hex(m.colors[0]), dot: n ? '' : '?', dim: !n }; }) }]);
  }
  let meal = null;
  function eat(m) { const moved = keep.eat(m.id); if (!moved) return; hud.close(); meal = { m, since: clock }; L.busy = true; me.still = true; hud.busy(true); hud.offers(null); hud.gauge('냠냠냠…', m.name); L.moved(moved); }
  // Memories: a small thing on a stone, waiting for whoever remembers it.
  for (const m of memories) m.prop = props.add({ east: m.at[0], north: m.at[1], yaw: 0.4, r: 0.45, wide: 0.42, far: 70, build: () => carve(keepsakes[m.thing]) });
  function remember(m) {
    const got = keep.found(m.id), left = memories.filter((k) => !keep.log()[`mem.${k.id}`]).length; if (got) { const { x, y, z } = m.prop.at; L.stars.burst(x, y + 1, z, [0xffe88a, 0xf59ab8, 0xffffff], 22, 3); hud.toast(`추억을 찾았다! +${got.miles}마일`, 'gold'); L.moved(got.moved); }
    hud.sheet(m.title, [{ name: '추억', lead: m.text, rows: () => [{ name: m.name, note: got?.all ? '여덟 개의 추억을 모두 찾았어요. 앨범은 섬 수첩에서 언제든 펼쳐 볼 수 있어요.' : left ? `아직 ${left}개의 추억이 캠퍼스 어딘가에서 기다려요.` : '추억 앨범 완성!', color: '#f2a65a', dot: '앨범', lit: true }] }]);
  }
  // 강의 시작 3분 전: flags planted from the gate to the library; pass them in order.
  const COURSE = [[-232, 374], [-206, 326], [-186, 288], [-160, 250], [-140, 212], [-116, 174], [-88, 140], [-56, 112]], flags = COURSE.map(([e, n], i) => { const p = props.add({ east: e, north: n, r: 0, wide: 0.3, far: 130, build: () => carve(flag(i === 7 ? 0xef6a5a : 0xffc23a)) }); return p; }); let dash = null;
  function go() { const p = props.settle(flags[0]); if (!p) return; me.stand({ ...p }, Math.atan2(COURSE[1][0] - COURSE[0][0], -(COURSE[1][1] - COURSE[0][1]))); dash = { next: 1, time: -3 }; me.still = true; hud.offers(null); }
  return {
    get on() { return !!(dash || meal); },
    offer(near) {
      if (dash) return null; const list = [{ d: near(-30, 98), reach: 3.6, label: '학식 먹기', go: menu }, { d: near(...COURSE[0]), reach: 4.5, label: '지각 달리기', go }];
      for (const m of memories) if (m.prop.at) list.push({ d: Math.hypot(m.prop.at.x - me.at.x, m.prop.at.z - me.at.z), reach: 2.3, label: keep.log()[`mem.${m.id}`] ? '추억 다시 보기' : '살펴보기', go: () => remember(m) });
      const best = list.filter((o) => o.d < o.reach).sort((a, b) => a.d - b.d)[0]; return best ? { label: best.label, far: best.d * 0.6, go: best.go } : null;
    },
    key(code) { if (code === 'Escape' && dash) { dash = null; me.still = false; hud.gauge(''); return true; } return !!meal; },
    step(dt, t) {
      clock = t;
      if (meal) { const age = t - meal.since; me.doing = { snack: { kind: 'orange', age: Math.min(3.2, age) } }; if (age > 3.2) { const { m } = meal; meal = null; me.doing = null; me.still = false; L.busy = false; hud.busy(false); hud.gauge(''); L.feast = { boost: m.boost, until: t + m.seconds }; me.boost = m.boost; me.cheer(1.6); hud.toast(`잘 먹었습니다! ${m.seconds}초 동안 발걸음이 가벼워요.`, 'gold'); } }
      if (dash) {
        const was = dash.time; dash.time += dt; if (dash.time < 0) { hud.gauge(`${Math.ceil(-dash.time)}`, '깃발을 차례대로 지나 도서관까지!'); return; } if (was < 0) me.still = false;
        const goal = props.settle(flags[dash.next]); if (!goal || Math.hypot(goal.x - me.at.x, goal.z - me.at.z) < 4.2) { if (goal) L.stars.burst(goal.x, goal.y + 1.8, goal.z, [0xffc23a, 0xffffff], 8, 2.4); dash.next++; }
        if (dash.next >= flags.length) { const r = keep.timed('dash', dash.time, dash.time < 45 ? 120 : dash.time < 70 ? 80 : 50, { do: 'dash' }); hud.toast(`${dash.time < 60 ? '안 늦었다!' : '아슬아슬하게 도착!'} ${dash.time.toFixed(1)}초 · +${r.miles}마일${r.record ? ' · 최고 기록!' : ''}`, 'gold', 4.5); L.moved(r.moved); dash = null; hud.gauge(''); me.cheer(2); return; }
        hud.gauge(`${dash.time.toFixed(1)}초`, `깃발 ${dash.next}/${flags.length - 1} · Shift나 달리기 버튼으로 전력 질주`); if (dash.time > 180) { dash = null; hud.gauge(''); hud.toast('수업이 끝나 버렸다…', 'soft'); }
      }
    },
    marks() {
      if (dash) { const p = flags[dash.next]?.at; return p ? [{ x: p.x, y: p.y + 3.4, z: p.z, kind: 'goal', text: `${Math.round(Math.hypot(p.x - me.at.x, p.z - me.at.z))}m` }] : []; }
      return memories.filter((m) => m.prop.body?.visible && !keep.log()[`mem.${m.id}`] && Math.hypot(m.prop.at.x - me.at.x, m.prop.at.z - me.at.z) < 26).map((m) => ({ x: m.prop.at.x, y: m.prop.at.y + 1.75, z: m.prop.at.z, kind: 'soft', text: '추억' }));
    },
    hide() { dash = null; if (meal) { meal = null; me.doing = null; me.still = false; L.busy = false; hud.busy(false); } hud.gauge(''); },
  };
}
