// Work behind the wheel: dreams to deliver while they are warm, and tired friends to drive home.
import * as THREE from 'three';
import { patrols } from './patrol.js';

const DOORS = [['꾸익 백화점 앞', 80, 157], ['초록타워 앞', -156, 70], ['중앙역 앞 큰길', 122, -62], ['부두 들어가는 길', -385, -30], ['북쪽 아파트 앞', 145, 420], ['남쪽 큰길', 118, -230], ['차고지 옆길', 72, -420], ['동쪽 언덕길', 334, 96], ['포은 다리 앞', -40, 116]];
const RIDERS = ['jiwon', 'yejin', 'min', 'hyoseon', 'hyerin', 'jinju', 'kang', 'park-pup'], NEAR = 7;
export function jobs(L) {
  const { traffic, hud, me, keep, ground, people, scene } = L, lines = Object.entries(traffic.table).filter(([k]) => /^(main-.1|harbour)/.test(k)).map(([, r]) => r.p), chase = L.chase = patrols(L); let job = null, last = -1, clock = 0;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.13, 8, 44).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f })); ring.visible = false; scene.add(ring);
  /** The kerb nearest to a door: where a car may stop. */
  function kerb([name, east, north]) {
    let best = null, d = 1e9; for (const p of lines) for (let i = 1; i < p.length; i++) { const q = p[i], k = Math.hypot(q.x - east, q.z + north); if (k < d) { d = k; const a = p[i - 1], n = Math.hypot(q.x - a.x, q.z - a.z) || 1, dx = (q.x - a.x) / n, dz = (q.z - a.z) / n; best = { name, x: q.x - dz * 1.2, z: q.z + dx * 1.2, out: { x: -dz, z: dx } }; } }
    best.y = ground.height(best.x, best.z, 60) ?? 6.5; return best;
  }
  const doors = DOORS.map(kerb), far = (p) => Math.hypot(p.x - me.at.x, p.z - me.at.z), slow = () => L.driving && Math.abs(L.driving.w.speed) < 1.6;
  const pick = (from, least = 150) => { const list = doors.map((d, i) => [d, i]).filter(([d, i]) => i !== last && Math.hypot(d.x - from.x, d.z - from.z) > least), [d, i] = list[Math.floor(Math.random() * list.length)]; last = i; return d; };
  const aim = (to) => { job.to = to; ring.visible = !!to; if (to) ring.position.set(to.x, to.y + 0.16, to.z); };
  function begin(kind) {
    hud.close(); if (chase.on) return hud.toast('순찰차부터 따돌리고!', 'soft'); job = { kind, bumps: L.driving.bumps, time: 0 };
    if (kind === 'deliver') { const to = pick(me.at), long = far(to); aim(to); job.limit = 22 + long / 6; job.pay = Math.round(30 + long / 9); hud.toast(`따끈한 꿈을 ${to.name}까지!`, 'gold'); return; }
    const free = people.all.filter((p) => RIDERS.includes(p.who.id) && !p.hidden), p = free[Math.floor(Math.random() * free.length)], from = pick(me.at, 60); job.who = p; stand(p, from, 1.9); aim(from); hud.toast(`${p.who.name}: 나 좀 태워 줘! ${from.name}에 있어.`, 'gold', 4);
  }
  /** Sets a friend down on the pavement beside the kerb. */
  function stand(p, at, out) { let q = null; for (const o of [out, out + 1.2, out + 2.4, 0]) { const x = at.x + at.out.x * o, z = at.z + at.out.z * o, y = ground.height(x, z, at.y + 1.2); if (y !== undefined) { q = { x, y, z }; break; } } p.at = q ?? { x: at.x, y: at.y, z: at.z }; p.home = { ...p.at }; p.x = p.at.x; p.z = p.at.z; p.lost = false; p.goal = null; p.busy = true; p.hidden = false; p.speed = 0; p.yaw = Math.atan2(-at.out.x, -at.out.z); }
  function drop(words) { const p = job?.who; if (p) { p.busy = false; p.hidden = false; } job = null; ring.visible = false; hud.gauge(''); if (words) hud.toast(words, 'soft'); }
  function paid(pay, act, words) { const got = keep.earn(pay, { do: act }); L.stars.burst(me.at.x, me.at.y + 1.6, me.at.z, [0xffd84d, 0xf59ab8, 0xffffff], 26, 4); hud.toast(`${words} +${got.miles}마일`, 'gold', 4); drop(); L.moved(got.moved); }
  function step(dt) {
    if (!L.driving) { drop('차에서 내려서 일이 취소됐어요.'); return; } job.time += dt; const { to, kind, who } = job, d = far(to), bumps = L.driving.bumps - job.bumps; ring.rotation.y += dt; ring.scale.setScalar(1 + 0.05 * Math.sin(clock * 4));
    if (kind === 'deliver') {
      const left = job.limit - job.time; hud.gauge(`${to.name} · ${Math.round(d)}m`, left > 0 ? `꿈이 따끈한 시간 ${Math.ceil(left)}초` : '조금 식었지만 아직 달콤해요', Math.max(0, left / job.limit), left < 12);
      if (d < NEAR && slow()) paid(left > 0 ? Math.round(job.pay * (1 + 0.4 * left / job.limit)) : Math.round(job.pay * 0.6), 'deliver', left > 0 ? '따끈하게 배달 완료!' : '배달 완료!'); return;
    }
    if (!job.aboard) { hud.gauge(`${who.who.name} 태우러 가기 · ${Math.round(d)}m`, '노란 동그라미에 멈춰 주세요'); if (d < NEAR && slow()) { job.aboard = true; who.hidden = true; job.bumps = L.driving.bumps; const next = pick(me.at); job.pay = Math.round(45 + far(next) / 8); aim(next); hud.toast(`${who.who.name}: 고마워! ${next.name}까지 부탁해.`, '', 4); } return; }
    hud.gauge(`${to.name} · ${Math.round(d)}m`, bumps ? `${who.who.name}: 으앗, 살살! (${bumps}번 쿵)` : `${who.who.name}: 승차감 최고다!`, Math.max(0, 1 - bumps / 5), bumps > 2);
    if (d < NEAR && slow()) { stand(who, to, 1.9); paid(Math.round(job.pay * Math.max(0.5, 1.2 - bumps * 0.14)), 'taxi', `${who.who.name}: ${bumps ? '덕분에 잘 왔어, 스릴 있었어!' : '완벽한 운전이었어!'}`); }
  }
  L.jobs = { open() {
    if (job || chase.on) { hud.sheet('드라이브', [{ name: '지금 하는 일', lead: '그만두고 자유롭게 달릴까요?', rows: () => [{ name: '그만하기', note: '언제든 다시 시작할 수 있어요.', color: '#ef6a5a', button: '그만하기', go: () => { hud.close(); if (chase.on) chase.stop('순찰차: 다음에 또 놀자! 삐뽀!'); drop('자유 드라이브!'); } }] }]); return; }
    hud.sheet('드라이브', [{ name: '할 일', lead: '운전하면서 할 수 있는 일이에요.', rows: () => [{ name: '꿈 배달', note: '따끈할 때 도착하면 마일을 더 받아요.', color: '#f59ab8', dot: '배달', button: '시작', go: () => begin('deliver') }, { name: '친구 태우러 가기', note: L.driving?.ride.pose === 'bike' || L.driving?.ride.pose === 'motorbike' ? '자동차를 타면 할 수 있어요.' : '부딪히지 않고 부드럽게 달릴수록 좋아해요.', color: '#63b7d8', dot: '택시', button: '시작', off: ['bike', 'motorbike'].includes(L.driving?.ride.pose), go: () => begin('taxi') }, { name: '순찰차 술래잡기', note: '1분 동안 잡히지 않으면 이겨요. 경적을 세 번 울려도 시작돼요.', color: '#3f6fb0', dot: '삐뽀', button: '시작', go: () => { hud.close(); chase.start(); } }] }]);
  } };
  return {
    step(dt, t) { clock = t; if (job) step(dt); chase.step(dt, t); for (const p of people.all) if (p.hidden && p.body) { p.body.root.visible = p.soft.visible = false; } },
    marks: () => [...chase.marks(), ...(job?.to ? [{ x: job.to.x, y: job.to.y + 4, z: job.to.z, kind: 'goal', text: `${Math.round(far(job.to))}m` }] : [])],
    drop, hide() { drop(); chase.stop(); },
  };
}
