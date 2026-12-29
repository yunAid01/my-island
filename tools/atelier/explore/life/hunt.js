// Monsters: a few at a time, near their own haunts. You strike, they reel and pop into paper stars; they strike back, and it costs a heart.
import * as THREE from 'three';
import { foes, restSeconds, think } from '../../../../src/world/far-isles/life/foes.ts';
import { hitStop, quick } from '../../../../src/world/combat/beat.ts';
import { fallLength, reelAt, reelLength } from '../../../../src/world/combat/reel.ts';
import { weaponArm } from '../../../../src/world/combat/swing.ts';
import { caught, newTemper, prowl, prowlPose, startle, temperRules } from '../../../../src/world/combat/temper.ts';
import { coinsFor, spoils } from '../../../../src/render/combat/spoils.ts';
import { reelPose } from '../../../../src/render/combat/reel-pose.ts';
import { stride } from '../follow.js';
import { landing } from '../landing.js';
import { shade } from '../shade.js';
import { duel } from './duel.js';
import { shapes } from './foe-shapes.js';
import { carve } from './props.js';

const SEEN = 62, REACH = { sword: 2.7, spear: 3.3 }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function hunt(L) {
  const { scene, ground, walls, sea, me, hud } = L, soft = shade(), moulds = new Map(), all = [], fight = duel(L);
  const mould = (id) => { let m = moulds.get(id); if (!m) { const { body, foot } = shapes[id]; m = { body: carve(body, 'foe-body'), foot: carve(foot, 'foe-foot') }; moulds.set(id, m); } return m; };
  for (const foe of foes.filter((f) => f.isle === L.isle)) for (let i = 0; i < foe.count; i++) { const [east, north] = foe.near[(i + (foe.rare ? L.keep.day() : 0)) % foe.near.length], a = i * 2.4, r = foe.count > 1 ? 5 + i * 2.2 : 0; all.push({ foe, x: east + Math.sin(a) * r, z: -north + Math.cos(a) * r, at: null, home: null, hp: foe.hp, yaw: a, goal: i, stun: 0, windup: 0, away: 0, body: null, blow: null, temper: newTemper(), mad: false, step: 0, lost: false }); }
  function appear(m) {
    m.home ??= landing({ x: m.x, z: m.z }, ground, walls, sea); if (!m.home) { m.lost = true; return; }
    const { body, foot } = mould(m.foe.id), { hip, wheels } = shapes[m.foe.id]; m.at = { ...m.home }; m.x = m.at.x; m.z = m.at.z; m.hp = m.foe.hp; m.stun = m.windup = 0; m.blow = null; m.mad = false; m.temper = newTemper(L.clock); m.born = 0;
    if (!m.body) { m.body = new THREE.Group(); m.torso = body.clone(); m.feet = wheels ? [] : [-1, 1].map((s) => { const f = foot.clone(); f.position.x = s * hip; return f; }); m.body.add(m.torso, ...m.feet); m.soft = soft.clone(); m.soft.scale.setScalar(m.foe.boss ? 2 : 0.62); scene.add(m.body, m.soft); }
    m.body.userData.out = false; delete m.body.userData.blow;
  }
  let landed = true, began = 0, idle = 0, kind = L.tool === 'spear' ? 'spear' : 'sword', held = L.tool === kind ? kind : '', rival = null, was = false; const heap = spoils(scene, (x, z, y) => ground.height(x, z, y + 1.2) ?? null);
  const alive = (m) => m.at && !m.away && !m.blow?.fatal, close = (m, reach) => alive(m) && Math.abs(m.at.y - me.at.y) < 2.4 && gap(m.at, me.at) < reach + (m.foe.boss ? 1.3 : 0);
  function pop(m) {
    const { foe } = m, won = L.keep.popped(foe.id); m.body.userData.out = true; fight.say('fall');
    const say = () => hud.toast(`${foe.name}${foe.boss ? ' 통과!' : ' 잡았다!'} +${won.miles}마일 · 종이별 ${won.stars}개${won.first ? ' · 첫 만남 보너스' : ''}`, foe.boss || foe.rare ? 'gold' : ''); L.moved(won.moved);
    // Counted already; the coins on the ground only show it.
    heap.drop({ x: m.at.x, y: m.at.y, z: m.at.z }, { coins: coinsFor(won.miles) }, L.clock, say);
  }
  function gone(m) { const { foe } = m; L.stars.burst(m.body.position.x, m.body.position.y + foe.size * 0.5, m.body.position.z, shapes[foe.id].colors, foe.boss ? 60 : 18, foe.boss ? 6 : 3.4); m.away = restSeconds(foe); m.body.visible = m.soft.visible = false; m.blow = null; }
  /** The blow lands on the frame the figure's edge arrives: the figure itself leaves word on the body it reached. */
  function strike(m, { yaw, shove, lift, push }) {
    landed = true; m.hp--; m.mad = true; m.stun = Math.max(m.stun, m.foe.boss ? 0.2 : 0.5); m.windup = 0; startle(m.temper, L.clock); fight.gave();
    m.blow = { at: L.clock, yaw, shove, lift, push, weight: m.foe.boss ? 2.6 : 1, fatal: m.hp <= 0 }; if (m.hp <= 0) pop(m);
  }
  const arm = weaponArm((t) => {
    const aim = all.filter((m) => close(m, 4.2)).sort((a, b) => gap(a, me.at) - gap(b, me.at))[0]; if (aim) me.face(Math.atan2(aim.x - me.at.x, aim.z - me.at.z)); landed = false; began = t; for (const m of all) if (m.body) delete m.body.userData.blow;
  }, () => {}), busy = () => fight.dizzy || !!me.wheel || L.busy;
  /** A press during a swing is kept, so tapping fast strikes blow after blow. */
  function hit() { if (!busy()) arm.press(L.clock); }
  /** Sword, spear, empty hands: whatever was chosen stays in hand, monsters or not. */
  function swap() { if (arm.age(L.clock) >= 0) return; if (!held && idle <= 0) held = kind; else if (kind === 'sword') { kind = 'spear'; held = held && kind; } else { kind = 'sword'; held = held && idle <= 0 ? '' : held && kind; } label(); }
  const label = () => { hud.swap.textContent = !held && idle <= 0 ? '칼 들기' : kind === 'sword' ? '창 들기' : held && idle <= 0 ? '넣기' : '칼 들기'; };
  function mind(m, dt, t, host) {
    const { foe } = m, free = L.busy || me.wheel || host || fight.dizzy, you = free ? { x: 1e6, z: 1e6 } : me.at, wide = foe.boss ? 1.1 : 0, angry = foe.mood === 'bold' || m.mad && foe.mood !== 'shy';
    m.windup = 0; const said = prowl(m.temper, t, m, free ? undefined : you, angry && !free && fight.fair && (!rival || rival === m) && gap(m, me.at) < temperRules.notice - 0.8 + wide), busy = m.temper.phase === 'tell' || m.temper.phase === 'pounce';
    if (busy) { rival = m; const told = m.temper.phase === 'pounce', age = t - m.temper.at; fight.warn(m.temper, temperRules.wide + wide, told ? 1 : age / temperRules.tell, told || age >= temperRules.lock); } else if (rival === m) { rival = null; fight.mark.hide(); }
    if (said === 'bite' && caught(m.temper, me.at, wide) && fight.take(m)) m.hp = Math.min(foe.hp, m.hp + Math.ceil(foe.hp * 0.34));
    if (m.temper.phase !== 'calm') return { go: 0, yaw: busy ? Math.atan2(m.temper.aim.x - m.x, m.temper.aim.z - m.z) : m.yaw };
    const next = think(foe, m, you, dt); return angry && next.go && gap(m, me.at) < 2 + wide ? { ...next, go: 0 } : next;
  }
  function draw(m, go, t) {
    // Feet carry the weight: the body only rises while one of them pushes.
    const s = m.foe.size, w = m.step * (4.6 / Math.max(0.8, s)), walk = go > 0 ? 1 : 0, tall = 1 + 0.02 * Math.sin(t * 3 + m.goal), p = prowlPose(m.temper, t), aim = m.temper.aim, far = Math.hypot(aim.x - m.x, aim.z - m.z), k = p.out * Math.min(temperRules.leap, Math.max(0, far - (m.foe.boss ? 1.7 : 0.55))) / Math.max(0.01, far), side = p.shiver;
    m.body.position.set(m.at.x + (aim.x - m.x) * k + side * Math.cos(m.yaw), m.at.y + p.up, m.at.z + (aim.z - m.z) * k - side * Math.sin(m.yaw)); m.body.rotation.set(0, m.yaw, 0); m.body.rotateX(p.tip); m.body.scale.setScalar(Math.min(1, m.born * 3));
    m.torso.scale.set(1 + (1 - tall) * 0.6 + p.squash * 0.7, tall - p.squash, 1 + (1 - tall) * 0.6 + p.squash * 0.7); m.torso.rotation.set(0, 0, walk * 0.07 * Math.sin(w)); m.torso.position.y = walk * 0.03 * s * Math.abs(Math.sin(w));
    m.feet.forEach((f, i) => { const a = w + i * Math.PI; f.position.z = walk * Math.sin(a) * 0.13 * s; f.position.y = walk * Math.max(0, Math.cos(a)) * 0.09 * s; });
    if (m.blow) reelPose(m.body, reelAt(t - m.blow.at, m.blow), m.blow.yaw); m.soft.position.set(m.body.position.x, m.at.y + 0.04, m.body.position.z);
  }
  hud.swap.onclick = swap;
  return {
    all, hit, swap, get swinging() { return arm.age(L.clock) >= 0; }, get drawn() { return !busy() && (!!held || idle > 0 || arm.age(L.clock) >= 0); }, get down() { return fight.dizzy; },
    step(dt, t) {
      fight.step(dt, t); if (busy()) arm.cancel(); else arm.tick(t);
      const swing = arm.age(t); if (swing >= 0) me.still = true; else if (was && !L.busy) me.still = fight.dizzy; was = swing >= 0;
      if (!landed && was) {
        for (const m of all) if (!landed && m.body?.userData.blow && alive(m)) strike(m, m.body.userData.blow);
        // The figure itself says whom its edge reached; without that word, whoever stands right in front is struck.
        if (!landed && t - began > quick + 0.07) { landed = true; const m = all.filter((o) => close(o, REACH[kind]) && Math.abs(turn(me.yaw, Math.atan2(o.x - me.at.x, o.z - me.at.z))) < 0.9)[0]; if (m) strike(m, { yaw: me.yaw, shove: 0.4, lift: 0.1, push: 0.6 }); }
      }
      heap.tick(t, me.at, 2);
      if (!me.wheel && !L.busy) { const word = fight.news(), tool = held || idle > 0 || swing >= 0 || word.woozy ? kind : ''; me.doing = tool || word.cue ? { ...word, tool, ...(swing >= 0 ? { strike: swing } : {}) } : null; }
      let fresh = false, near = 0; const host = L.people.all.some((p) => p.at && gap(p.at, me.at) < 3.4);   // beside a friend nobody is chased, and the toy hammer stays at hand
      for (const m of all) {
        if (m.lost) continue; if (m.away > 0) { m.away = Math.max(0, m.away - dt); if (m.away) continue; m.at = null; m.x = m.home.x; m.z = m.home.z; }
        const far = gap(m, me.at); if (far > SEEN) { if (m.body) m.body.visible = m.soft.visible = false; continue; }
        if (!m.at) { if (fresh || far < 7 && m.home) continue; fresh = true; appear(m); if (!m.at) continue; }
        const age = m.blow ? t - m.blow.at : 0; if (m.blow && age >= (m.blow.fatal ? fallLength + hitStop : reelLength)) { if (m.blow.fatal) { gone(m); if (rival === m) { rival = null; fight.mark.hide(); } continue; } m.blow = null; }
        m.body.visible = m.soft.visible = true; m.born += dt; if (far < (host ? 4.5 : 13)) near++;
        const { go, yaw } = m.blow?.fatal ? { go: 0, yaw: m.yaw } : mind(m, dt, t, host); m.yaw += turn(m.yaw, yaw) * (1 - Math.exp(-dt * 7));
        if (go) { const p = go * dt, next = stride(m.at, Math.sin(yaw) * p, Math.cos(yaw) * p, ground, walls, sea); if (next) { m.at = next; m.x = next.x; m.z = next.z; m.step += p; } else { m.goal = 0; if (m.foe.mood === 'shy') m.stun = 0.5; } }
        draw(m, go, t);
      }
      if (near) idle = 2.5; else idle = host ? 0 : idle - dt; hud.hit.hidden = hud.swap.hidden = !(held || idle > 0) || !!me.wheel || L.busy; if (!hud.swap.hidden) label();
    },
    marks: () => all.filter((m) => m.body?.visible && m.hp < m.foe.hp && m.hp > 0).map((m) => ({ x: m.at.x, y: m.at.y + m.foe.size * (m.foe.boss ? 1.12 : 1.2) + 0.25, z: m.at.z, kind: 'foe', part: m.hp / m.foe.hp })),
    hide() { fight.hide(); heap.clear(); for (const m of all) if (m.body) m.body.visible = m.soft.visible = false; },
  };
}
