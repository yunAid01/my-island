// DKRC at 대운동장: the three of them wait by the track, and once you join, everybody runs together at your side.
import { along, breath, lane, lapLength, paces, runners } from '../../../../src/world/far-isles/life/track.ts';

const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), LINES = ['하나, 둘! 하나, 둘!', '숨은 코로, 웃음은 입으로!', '좋아, 간격 딱 좋다!', '바람 좋다! 오늘 뛰길 잘했지?', '끝나고 학식 먹으러 가자!', '어깨 힘 빼고, 멀리 보고!'], SLOT = [[2.6, -1.25], [-2.4, -1.1], [-2.2, 1.25], [4.9, 0.2], [-4.8, 0.3], [2.4, 1.35]];
export function crewRun(L) {
  const { me, hud, people, ground, keep } = L, start = lane(6), crew = people.all.filter((p) => runners.includes(p.who.id)); let run = null, clock = 0, gather = false;
  const team = () => [...crew, ...people.all.filter((p) => !crew.includes(p) && ['jiwon', 'yejin', 'jinju', 'hyerin', 'kang'].includes(p.who.id)).slice(0, 2)];
  const put = (p, s, out, pace, dt) => { const q = lane(s, out), x = q.x, z = -q.y, y = ground.height(x, z, me.at.y + 3) ?? me.at.y; p.at ??= { x, y, z }; const far = Math.hypot(x - p.at.x, z - p.at.z), go = far > 30 ? 1 : Math.min(1, dt * 5); p.at.x += (x - p.at.x) * go; p.at.z += (z - p.at.z) * go; p.at.y += (y - p.at.y) * go; p.speed = pace; p.yaw += turn(p.yaw, q.heading + Math.PI / 2) * (1 - Math.exp(-dt * 8)); };
  function choose() {
    hud.sheet('DKRC 단체 러닝', [{ name: '오늘의 러닝', lead: '대운동장 트랙을 다 같이 달려요. 무리 옆에서 발을 맞추면 숨이 차지 않아요.', rows: () => paces.map((p, i) => { const best = keep.log()[`time.run-${p.id}`]; return { name: `${p.name} · ${p.laps}바퀴`, note: `시속 ${(p.speed * 3.6).toFixed(0)}km · 완주 ${p.miles}마일${best ? ` · 최고 ${(best / 10).toFixed(1)}초` : ''}`, color: ['#5fae6b', '#e9a83a', '#e25a4b'][i], dot: ['느긋', '보통', '빡세'][i], button: '출발!', go: () => { hud.close(); begin(p); } }; }) }]);
  }
  function begin(pace) { const s = 6; run = { pace, s, mine: s, laps: 0, air: 1, wait: 3, time: 0, say: 0, line: 0, team: team(), last: along(start.x, start.y).s }; for (const p of run.team) p.busy = true; const at = lane(s, 0), z = -at.y; me.stand({ x: at.x, z, y: ground.height(at.x, z, me.at.y + 4) ?? me.at.y }, at.heading + Math.PI / 2); L.busy = true; hud.busy(true); hud.offers(null); hud.toast(pace.line, 'gold'); me.still = true; }
  function end(words, won) { for (const p of run.team) { p.busy = false; p.speed = 0; if (p.at) p.home = { ...p.at }; } run = null; me.still = false; me.pace = 0; L.busy = false; hud.busy(false); hud.gauge(''); hud.toast(words, won ? 'gold' : 'soft', 4); if (won) me.cheer(2.4); }
  return {
    get on() { return !!run; },
    offer(near) { const d = near(start.x, start.y); return d < 11 ? { label: 'DKRC 같이 뛰기', far: Math.min(d, 2), go: choose } : null; },
    key(code) { if (!run) return false; if (code === 'Escape') { end('오늘은 여기까지! 물 마시고 쉬자.'); return true; } return ['KeyE', 'KeyF'].includes(code); },
    step(dt, t) {
      clock = t; const close = Math.hypot(start.x - me.at.x, -start.y - me.at.z) < 60;
      if (!run) { if (close !== gather) { gather = close; for (const [i, p] of crew.entries()) if (close && p.at) p.busy = false; } if (close) crew.forEach((p, i) => { if (!p.met && p.body) { p.met = true; const q = lane(3 + i * 2.2, 2.6 + (i % 2) * 0.6); const y = ground.height(q.x, -q.y, me.at.y + 6); if (y !== undefined) { p.at = { x: q.x, y, z: -q.y }; p.home = { ...p.at }; } } }); return; }
      const { pace } = run;
      if (run.wait > 0) { const was = Math.ceil(run.wait); run.wait -= dt; run.team.forEach((p, i) => put(p, run.s + SLOT[i][0], SLOT[i][1], 0, dt)); hud.gauge(run.wait > 0 ? `${Math.ceil(run.wait)}` : '출발!', `${pace.name} ${pace.laps}바퀴 · 무리 옆에서 같이 달려요`); if (run.wait <= 0) me.still = false; return; }
      run.time += dt; run.s += pace.speed * dt; const at = along(me.at.x, -me.at.z); let step = at.s - run.last; if (step > lapLength / 2) step -= lapLength; if (step < -lapLength / 2) step += lapLength; run.last = at.s; run.mine += step;
      const gap = run.mine - run.s, off = Math.max(0, Math.abs(at.out) - 5.5); run.air = breath(run.air, Math.abs(gap) + off * 2, dt); me.pace = pace.speed * (gap < -1.5 ? 1 + 0.22 * run.air : gap > 2 ? 0.9 : 1);
      run.team.forEach((p, i) => { const sway = Math.sin(t * 0.5 + i * 2) * 0.35; put(p, run.s + SLOT[i][0] + sway * 1.6, SLOT[i][1] + sway * 0.3, pace.speed, dt); });
      const laps = Math.floor((run.s - 6) / lapLength), mine = Math.floor((run.mine - 6) / lapLength); if (mine > run.laps) { run.laps = mine; const moved = keep.did({ do: 'lap' }); L.moved(moved); if (run.laps < pace.laps) hud.toast(`${run.laps}바퀴 완주! 남은 바퀴 ${pace.laps - run.laps}`); }
      if ((run.say -= dt) < 0) { run.say = 9; const who = run.team[run.line % run.team.length]; hud.toast(`${who.who.name}: ${LINES[run.line++ % LINES.length]}`, 'soft', 3); }
      hud.gauge(gap < -7 ? '무리가 앞서가요! 조금만 더!' : gap > 7 ? '너무 앞섰어요. 속도를 맞춰요!' : off ? '트랙 안쪽으로 붙어요!' : '좋아요, 발이 딱 맞아요!', `${Math.min(pace.laps, mine + 1)}/${pace.laps}바퀴 · ${run.time.toFixed(0)}초`, run.air, run.air < 0.35);
      if (run.laps >= pace.laps) { const r = keep.timed(`run-${pace.id}`, run.time, Math.round(pace.miles * (0.7 + 0.3 * run.air)), { do: 'run' }); L.stars.burst(me.at.x, me.at.y + 2.2, me.at.z, [0xffd84d, 0x3f9a8c, 0xffffff], 40, 5); end(`완주! ${run.time.toFixed(1)}초 · +${r.miles}마일${r.record ? ' · 최고 기록!' : ''}`, true); return; }
      if (run.air <= 0 || Math.abs(gap) > 60) end('숨이 찼어요. 걸으면서 회복하고 다시 뛰어요!');
    },
    hide() { if (run) end('다음에 이어서 뛰자!'); },
  };
}
