// Who needs what: quest talk in the same speech box as every other chat, marks over the people and places that matter, and the count of things done.
import { active, askOf, goalsOf, progress } from '../../../../src/world/far-isles/life/quests.ts';

export function guide(L) {
  const { people, keep, hud, me } = L, visits = new Set(); let slow = 0, open = [], news = [];
  const day = () => keep.day(), ask = (id) => askOf(keep.log(), L.isle, id, day());
  for (const p of people.all) {
    const chat = p.who.talk; p.who.talk = () => {
      const now = ask(p.who.id); if (!now || p.quiet > L.clock) return chat();
      const { quest, state } = now, pages = (state === 'ready' ? quest.done : state === 'offer' ? quest.ask : '아직 하는 중이구나?|' + progress(keep.log(), quest, day()).goals.filter(({ goal, now: n }) => n < goal.n).map(({ goal, now: n }) => `${goal.text} (${n}/${goal.n})`).join(', ')).split('|'), out = [...pages];
      out.last = state === 'ready' ? '보상 받기' : state === 'offer' ? '맡겨 주세요!' : '다녀올게요'; out.after = () => { p.quiet = L.clock + (state === 'going' ? 25 : 0); if (state === 'offer') accept(quest); if (state === 'ready') reward(quest); }; return out;
    };
  }
  function accept(q) { if (keep.take(q.id)) { hud.toast(`새 부탁: ${q.name}`, 'gold'); refresh(); } }
  function reward(q) { const got = keep.handIn(q.id); if (!got) return; hud.toast(`${q.name} 완료! +${got.miles}마일`, 'gold', 4.5); if (got.gift) { L.gift?.(got.gift); hud.toast(`선물: ${got.gift.name}`, 'gold', 5.5); } L.stars.burst(me.at.x, me.at.y + 2.2, me.at.z, [0xffd84d, 0xf59ab8, 0x63c7e8], 36, 4.5); me.cheer(2.4); refresh(); }
  function refresh() { open = active(keep.log(), L.isle, day()).map((quest) => ({ quest, ...progress(keep.log(), quest, day()) })); hud.quests(open); hud.miles(keep.miles()); }
  refresh();
  return {
    refresh, get open() { return open; },
    /** Says which goals moved, once each. */
    moved(list) { for (const { quest, goal, now, ready } of list ?? []) { if (goal.n < 50 || now === goal.n) news.push(ready ? `${quest.name}: 다 했다! 알려 주러 가자.` : `${goal.text} ${now}/${goal.n}`); } if (list?.length) refresh(); else hud.miles(keep.miles()); },
    step(dt) {
      if (news.length) hud.toast(news.shift()); if ((slow += dt) < 0.4) return; slow = 0; hud.miles(keep.miles());
      for (const { quest } of open) goalsOf(quest, day()).forEach((g) => { if (g.do === 'visit' && g.at && Math.hypot(g.at[0] - me.at.x, -g.at[1] - me.at.z) < 16) L.moved(keep.did({ do: 'visit', id: g.id })); });
    },
    marks() {
      const list = []; for (const p of people.all) { if (!p.body?.root.visible || people.talking === p) continue; const now = ask(p.who.id); if (now && now.state !== 'going') list.push({ x: p.at.x, y: p.at.y + 3.15, z: p.at.z, kind: 'ask', text: now.state === 'ready' ? '!' : '?' }); }
      const first = open.find((q) => !q.ready), goal = first?.goals.find(({ goal: g, now }) => now < g.n && g.at)?.goal; if (goal && !L.busy) { const d = Math.hypot(goal.at[0] - me.at.x, -goal.at[1] - me.at.z); if (d > 26) list.push({ x: goal.at[0], y: me.at.y + 6, z: -goal.at[1], kind: 'goal', text: `${Math.round(d)}m` }); }
      const ready = open.find((q) => q.ready), home = ready && people.all.find((p) => p.who.id === ready.quest.from); if (home) { const x = home.at?.x ?? home.x, z = home.at?.z ?? home.z, d = Math.hypot(x - me.at.x, z - me.at.z); if (d > 40) list.push({ x, y: me.at.y + 6, z, kind: 'goal', text: `${home.who.name} ${Math.round(d)}m` }); }
      return list;
    },
  };
}
