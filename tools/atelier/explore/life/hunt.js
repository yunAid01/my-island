// Monsters: a few at a time, near their own haunts. You swing, they pop into paper stars, and nobody gets hurt.
import * as THREE from 'three';
import { foes, restSeconds, think } from '../../../../src/world/far-isles/life/foes.ts';
import { stride } from '../follow.js';
import { landing } from '../landing.js';
import { shade } from '../shade.js';
import { shapes } from './foe-shapes.js';
import { carve } from './props.js';

const SEEN = 62, SWING = 0.52, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function hunt(L) {
  const { scene, ground, walls, sea, me, hud } = L, soft = shade(), moulds = new Map(), all = [];
  const mould = (id) => { let m = moulds.get(id); if (!m) { const { body, foot } = shapes[id]; m = { body: carve(body, 'foe-body'), foot: carve(foot, 'foe-foot') }; moulds.set(id, m); } return m; };
  for (const foe of foes.filter((f) => f.isle === L.isle)) for (let i = 0; i < foe.count; i++) { const [east, north] = foe.near[(i + (foe.rare ? L.keep.day() : 0)) % foe.near.length], a = i * 2.4, r = foe.count > 1 ? 5 + i * 2.2 : 0; all.push({ foe, x: east + Math.sin(a) * r, z: -north + Math.cos(a) * r, at: null, home: null, hp: foe.hp, yaw: a, goal: i, stun: 0, windup: 0, away: 0, body: null, hurt: 9, step: 0, lost: false }); }
  function appear(m) {
    m.home ??= landing({ x: m.x, z: m.z }, ground, walls, sea); if (!m.home) { m.lost = true; return; }
    const { body, foot } = mould(m.foe.id), { hip, wheels } = shapes[m.foe.id]; m.at = { ...m.home }; m.x = m.at.x; m.z = m.at.z; m.hp = m.foe.hp; m.stun = m.windup = 0; m.hurt = 9; m.born = 0;
    if (!m.body) { m.body = new THREE.Group(); m.torso = body.clone(); m.feet = wheels ? [] : [-1, 1].map((s) => { const f = foot.clone(); f.position.x = s * hip; return f; }); m.body.add(m.torso, ...m.feet); m.soft = soft.clone(); m.soft.scale.setScalar(m.foe.boss ? 2 : 0.62); scene.add(m.body, m.soft); }
  }
  let swing = -1, landed = false, down = 0, calm = 0, idle = 0;
  const close = (m, reach) => m.at && !m.away && Math.abs(m.at.y - me.at.y) < 2.4 && Math.hypot(m.at.x - me.at.x, m.at.z - me.at.z) < reach + (m.foe.boss ? 1.3 : 0);
  function pop(m) {
    const { foe } = m; L.stars.burst(m.at.x, m.at.y + foe.size * 0.6, m.at.z, shapes[foe.id].colors, foe.boss ? 60 : 18, foe.boss ? 6 : 3.4); m.away = restSeconds(foe); m.body.visible = m.soft.visible = false;
    const won = L.keep.popped(foe.id); hud.toast(`${foe.name}${foe.boss ? ' 통과!' : ' 잡았다!'} +${won.miles}마일 · 종이별 ${won.stars}개${won.first ? ' · 첫 만남 보너스' : ''}`, foe.boss || foe.rare ? 'gold' : ''); L.moved(won.moved);
  }
  function strike() {
    const target = all.filter((m) => close(m, 2.7)).sort((a, b) => Math.hypot(a.x - me.at.x, a.z - me.at.z) - Math.hypot(b.x - me.at.x, b.z - me.at.z))[0]; landed = true; if (!target) return;
    target.hp--; target.hurt = 0; target.stun = Math.max(target.stun, target.foe.boss ? 0.25 : 0.55); target.windup = 0; L.stars.burst(target.x, target.at.y + target.foe.size * 0.7, target.z, [0xfff3b0, 0xffffff], 5, 2);
    if (target.hp <= 0) pop(target); else if (!target.foe.boss) { const d = Math.atan2(target.x - me.at.x, target.z - me.at.z), next = stride(target.at, Math.sin(d) * 0.7, Math.cos(d) * 0.7, ground, walls, sea); if (next) { target.at = next; target.x = next.x; target.z = next.z; } }
  }
  return {
    all, get swinging() { return swing >= 0; }, get down() { return down > 0; },
    hit() { if (swing >= 0 || down > 0 || me.wheel || L.busy) return; const aim = all.filter((m) => close(m, 3.6)).sort((a, b) => a.hp - b.hp)[0]; if (aim) me.face(Math.atan2(aim.x - me.at.x, aim.z - me.at.z)); swing = 0; landed = false; },
    step(dt, t) {
      calm = Math.max(0, calm - dt);
      if (swing >= 0) { swing += dt; if (!landed && swing > 0.24) strike(); if (swing > SWING) swing = -1; }
      if (down > 0) { down -= dt; if (down <= 0) { me.still = false; me.doing = null; hud.toast('툭툭 털고 일어났다!', 'soft', 1.6); } }
      if (!me.wheel && !L.busy) me.doing = swing >= 0 ? { strike: swing } : down > 0 ? { cast: { phase: 'miss', seconds: 0.95, distance: 1, level: 0, net: false } } : idle > 0 ? { tool: 'sword' } : null;
      let fresh = false, near = 0; const host = L.people.all.some((p) => p.at && Math.hypot(p.at.x - me.at.x, p.at.z - me.at.z) < 3.4);   // beside a friend nobody is chased, and the toy hammer stays at hand
      for (const m of all) {
        if (m.lost) continue; if (m.away > 0) { m.away -= dt; if (m.away > 0) continue; m.at = null; m.x = m.home.x; m.z = m.home.z; }
        const far = Math.hypot(m.x - me.at.x, m.z - me.at.z); if (far > SEEN) { if (m.body) m.body.visible = m.soft.visible = false; continue; }
        if (!m.at) { if (fresh || far < 7 && m.home) continue; fresh = true; appear(m); if (!m.at) continue; }
        m.body.visible = m.soft.visible = true; m.hurt += dt; m.born += dt; if (far < (host ? 4.5 : 13)) near++;
        const { go, yaw, bump } = think(m.foe, m, L.busy || me.wheel || host || down > 0 ? { x: 1e6, z: 1e6 } : me.at, dt); m.yaw += turn(m.yaw, yaw) * (1 - Math.exp(-dt * 7));
        if (go) { const p = go * dt, next = stride(m.at, Math.sin(yaw) * p, Math.cos(yaw) * p, ground, walls, sea); if (next) { m.at = next; m.x = next.x; m.z = next.z; m.step += p; } else { m.goal = 0; if (m.foe.mood === 'shy') m.stun = 0.5; } }
        if (bump && !calm && down <= 0) { down = 1.5; calm = 3.5; me.still = true; swing = -1; L.stars.burst(me.at.x, me.at.y + 1.6, me.at.z, [0xffe88a], 6, 2); hud.toast(m.foe.boss ? '쿵! 크게 휘두를 땐 옆으로 피하자.' : '꽈당! 엉덩방아를 찧었다.', 'soft'); }
        // Feet carry the weight: the body only rises while one of them pushes.
        const s = m.foe.size, w = m.step * (4.6 / Math.max(0.8, s)), walk = go > 0 ? 1 : 0, wound = m.windup > 0 ? Math.min(1, m.windup / 0.6) : 0, squash = Math.exp(-m.hurt * 7) * Math.cos(m.hurt * 26), tall = 1 - 0.18 * squash - 0.13 * wound + 0.02 * Math.sin(t * 3 + m.goal), grow = Math.min(1, m.born * 3);
        m.body.position.set(m.at.x, m.at.y, m.at.z); m.body.rotation.y = m.yaw; m.body.scale.setScalar(grow); m.torso.scale.set(1 + (1 - tall) * 0.6, tall, 1 + (1 - tall) * 0.6); m.torso.rotation.set(-0.2 * wound + (m.stun > 0.4 && m.hurt > 1 ? 0.12 : 0), 0, walk * 0.07 * Math.sin(w)); m.torso.position.y = walk * 0.03 * s * Math.abs(Math.sin(w));
        m.feet.forEach((f, i) => { const a = w + i * Math.PI; f.position.z = walk * Math.sin(a) * 0.13 * s; f.position.y = walk * Math.max(0, Math.cos(a)) * 0.09 * s; }); m.soft.position.set(m.at.x, m.at.y + 0.04, m.at.z);
      }
      if (near) idle = 2.5; else idle = host ? 0 : idle - dt; hud.hit.hidden = !(idle > 0) || !!me.wheel || L.busy;
    },
    marks: () => all.filter((m) => m.body?.visible && m.hp < m.foe.hp).map((m) => ({ x: m.at.x, y: m.at.y + m.foe.size * (m.foe.boss ? 1.12 : 1.2) + 0.25, z: m.at.z, kind: 'foe', part: m.hp / m.foe.hp })),
    hide() { for (const m of all) if (m.body) m.body.visible = m.soft.visible = false; },
  };
}
