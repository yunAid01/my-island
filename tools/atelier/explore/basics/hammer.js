// The toy hammer: hold to gather strength, let go to swing at whoever stands next to you. Times are those of 꾸익섬.
const REACH = 2.2, SWING = 1, LAND = 0.33, DOWN = 0.59, WORDS = [['아야!', '앗, 깜짝이야!', '으갸갸!'], ['별이 보여…', '어질어질해!', '납작해졌어!']];

export function hammer({ me, people, spin, words }) {
  let hold = null, swing = null, landed = 0;
  const target = () => {
    let best = null, least = REACH;
    for (const p of people.all) { if (!p.body?.root.visible || Math.abs(p.at.y - me.at.y) >= 0.9) continue; const far = Math.hypot(p.at.x - me.at.x, p.at.z - me.at.z); if (far <= least) { least = far; best = p; } }
    return best;
  };
  const power = (t) => (hold ? Math.min(1, Math.max(0, (t - hold.from - 0.15) / 1.05)) : 0);
  return {
    target, power, get holding() { return !!hold; }, get swinging() { return !!swing; }, age: (t) => (swing ? t - swing.from : 0),
    press(t) { const who = !swing && !hold && target(); if (who) hold = { who, from: t }; },
    cancel() { hold = null; },
    release(t) {
      if (!hold) return; const { who } = hold, strong = power(t); hold = null; if (target() !== who) return;
      swing = { who, strong, from: t, away: Math.atan2(who.at.x - me.at.x, who.at.z - me.at.z) }; spin(swing.away);
    },
    step(t) {
      if (hold && target() !== hold.who) hold = null;
      if (!swing) return;
      const age = t - swing.from, { who, strong, away } = swing, since = age - LAND;
      if (since > 0 && !swing.done) { swing.done = true; who.hit = { from: t - since, long: DOWN, strong, away }; const w = WORDS[strong > 0.5 ? 1 : 0]; words(who, w[landed++ % w.length]); }
      if (age >= SWING) swing = null;
    },
  };
}
