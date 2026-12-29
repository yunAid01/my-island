// The five hearts of whoever hunts here: blows taken, ten dizzy seconds, and what brings the hearts back.
import { dizzyLeft, fighting, heartRules, hurt, mend, newHearts } from '../../../../src/world/combat/hearts.ts';
import { heartBar } from '../../../../src/render/combat/heart-bar.ts';
import { pounceMark } from '../../../../src/render/combat/pounce-mark.ts';
import { stride } from '../follow.js';

export function duel(L) {
  const { me, hud, scene, ground, walls, sea } = L, hearts = newHearts(), bar = heartBar(hud.box, heartRules.full, true), mark = pounceMark(scene);
  let t = 0, push = null, word = {}, was = false;
  const floor = (x, z) => ground.height(x, z, me.at.y + 1.2) ?? null;
  const nearest = () => Math.min(Infinity, ...L.people.all.filter((p) => p.at).map((p) => Math.hypot(p.at.x - me.at.x, p.at.z - me.at.z)));
  return {
    mark, get dizzy() { return hearts.left <= 0; }, get fair() { return hearts.left > 0 && t >= hearts.safeUntil; }, gave() { fighting(hearts, t); }, say(cue) { word.cue = cue; },
    warn(m, wide, ready, fixed) { mark.draw(m.aim.x, me.at.y, m.aim.z, wide, ready, fixed, floor); },
    /** A blow from somebody standing at `from`: true when it cost the last heart. */
    take(from) {
      const got = hurt(hearts, t); if (got === 'safe') return false;
      const x = me.at.x - from.x, z = me.at.z - from.z, d = Math.hypot(x, z) || 1; push = { x: x / d, z: z / d, at: t }; word = { cue: 'hurt', flinched: Math.sign(-(x * Math.sin(me.yaw) + z * Math.cos(me.yaw))) || 1 };
      if (got === 'down') hud.toast('하트가 다 떨어졌어! 어질어질… 친구가 곁에 오면 바로 일어나요.', 'soft', 5); return got === 'down';
    },
    step(dt, now) {
      t = now; const age = push ? t - push.at : 1;
      if (age < 0.24) { const p = 7 * (1 - age / 0.24) * dt, next = stride(me.at, push.x * p, push.z * p, ground, walls, sea); if (next) Object.assign(me.at, next); }
      const back = mend(hearts, t, { friend: hearts.left <= 0 ? nearest() : Infinity, eating: !!me.doing?.snack }), left = dizzyLeft(hearts, t);
      if (back === 'helped') hud.toast('친구가 일으켜 줬어! 하트가 모두 돌아왔어.', 'gold'); else if (back === 'up') hud.toast('정신을 차렸어! 바닥에 붉은 원이 생기면 얼른 비켜서요.', 'soft', 4);
      if (was !== hearts.left <= 0) { was = !was; me.still = was; }
      if (L.busy || me.wheel) bar.hide(); else bar.show(hearts.left, left ? `어질어질 ${Math.ceil(left)}초` : '');
    },
    /** What the figure should show of all this, handed over once. */
    news() { const w = word; word = {}; return hearts.left <= 0 ? { ...w, woozy: true } : w; },
    hide() { bar.hide(); mark.hide(); },
  };
}
