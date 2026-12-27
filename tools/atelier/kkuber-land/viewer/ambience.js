// Runs the island's clock and weather: live by default, or a time and sky picked by hand.
import { heaven, korea } from './heaven.js';
import { looks } from './looks.js';
import { falling, live, PRESETS } from './weather.js';

const HOURS = { '지금 시각': null, 아침: 8.2, 한낮: 12.5, 노을: 'dusk', 밤: 21.5 };
const $ = (id) => document.getElementById(id), KEYS = ['cloud', 'rain', 'snow', 'fog', 'wind', 'cover', 'wet'];

function dusk() {                         // the last minutes before today's real sunset
  let t = korea(15); while (heaven(t).sun.y > 0.045) t += 6e4;
  return t;
}

export function ambience({ scene, heavens, water, glow }) {
  const drops = falling(scene), shown = { cloud: 0.2, rain: 0, snow: 0, fog: 0, wind: 8, cover: 0, wet: 0, dir: 300 };
  let reading = null, failed = false, hour = '지금 시각', pick = '지금 날씨', stamp = 0, flash = 0;
  const target = () => (pick === '지금 날씨' ? reading || PRESETS.맑음 : PRESETS[pick]);
  const time = () => (HOURS[hour] === null ? Date.now() : HOURS[hour] === 'dusk' ? dusk() : korea(HOURS[hour]));

  function label() {
    const clock = new Intl.DateTimeFormat('ko-KR', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Seoul' }).format(time());
    const air = pick !== '지금 날씨' ? pick : reading ? `${reading.word} ${Math.round(reading.heat)}°` : failed ? '날씨 연결 안 됨' : '날씨 확인 중';
    $('now').textContent = `꾸버랜드 · ${clock} · ${air}`;
  }
  function apply(blend = 1) {
    const w = target(); shown.dir = w.dir ?? shown.dir;
    for (const k of KEYS) { const to = k === 'wet' ? Math.min(1, (w.rain || 0) * 1.6) : w[k] || 0; shown[k] += (to - shown[k]) * blend; if (Math.abs(to - shown[k]) < 0.004) shown[k] = to; }
    const { night, day } = heavens.set({ ...heaven(time()), cloud: shown.cloud, gloom: Math.min(1, shown.rain * 0.8 + shown.snow * 0.35 + (shown.cloud > 0.85 ? 0.15 : 0)), haze: shown.fog });
    looks.night.value = night; looks.snow.value = shown.cover; looks.wet.value = shown.wet; looks.wind.value = Math.min(1.6, shown.wind / 14);
    water.set(shown); drops.set(shown, day); glow(night);
  }
  async function refresh() { try { reading = await live(); failed = false; } catch { failed = !reading; } label(); }
  function buttons(box, names, now, choose) {
    box.replaceChildren(...names.map((n) => { const b = document.createElement('button'); b.textContent = n; b.ariaPressed = n === now(); b.onclick = () => { choose(n); for (const x of box.children) x.ariaPressed = x === b; apply(box.id === 'hours' ? 1 : 0.05); label(); }; return b; }));
  }
  buttons($('hours'), Object.keys(HOURS), () => hour, (n) => { hour = n; });
  buttons($('skies'), ['지금 날씨', ...Object.keys(PRESETS)], () => pick, (n) => { pick = n; });
  refresh(); setInterval(refresh, 6e5); setInterval(label, 1e4); apply(); label();

  return {
    tick(camera, t) {
      looks.time.value = t; heavens.tick(camera, t); drops.tick(camera, t);
      if (t - stamp > 0.12) { stamp = t; apply(0.06); }
      if (target().storm && Math.random() < 0.002) flash = 1;
      if (flash > 0.01) { heavens.key.intensity += flash * 5; flash *= 0.8; }
    },
    pick(h, w) { hour = h; pick = w; apply(1); label(); }, get reading() { return reading; },
  };
}
