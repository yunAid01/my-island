// Everything there is to do on an island, on top of the walk: people with errands, fish, monsters, wheels, shops and each island's own pleasures.
import { angle } from './angle.js';
import { book } from './book.js';
import { bus } from './bus.js';
import { campus } from './campus.js';
import { crewRun } from './crew-run.js';
import { guide } from './guide.js';
import { lifeHud } from './hud.js';
import { hunt } from './hunt.js';
import { jobs } from './jobs.js';
import { confetti, props } from './props.js';
import { shop } from './shop.js';
import { subway } from './subway.js';
import { wheels } from './wheels.js';

export function liven({ scene, camera, box, ground, walls, sea, me, people, crew, chat, traffic, tune }) {
  const keep = crew.life, isle = keep.isle, hud = lifeHud(box, camera);
  const L = { isle, scene, camera, ground, walls, sea, me, people, keep, hud, traffic, tune, figure: crew.figure, tool: crew.tool, busy: false, clock: 0, feast: null, props: props({ scene, ground, walls, sea }), stars: confetti(scene, ground), moved: (list) => plan.moved(list) };
  const plan = guide(L), rod = angle(L), foes = L.foes = hunt(L), drive = wheels(L), parts = [drive, rod, foes, shop(L), ...(isle === 'dankook' ? [crewRun(L), campus(L)] : []), ...(traffic ? [jobs(L), subway(L), bus(L)] : [])], near = (east, north) => Math.hypot(east - me.at.x, -north - me.at.z);
  const open = book(L); hud.bag.querySelector('[data-book]').onclick = () => open(); hud.hit.onclick = () => foes.hit(); let slow = 0;
  return {
    /** True when a key was used up here. E does the nearest thing: a person first, then a place. */
    key(code) {
      if (hud.open) { if (code === 'Escape' || code === 'KeyB') hud.close(); return true; } if (chat.open) return false;
      for (const p of parts) if (p.key?.(code)) return true;
      if (code === 'KeyR' || code === 'Space' && foes.drawn) { foes.hit(); return true; } if (code === 'KeyQ' && !me.wheel && !L.busy) { foes.swap(); return true; } if (code === 'KeyB') { open(); return true; }
      if (code === 'KeyE' && hud.offer && (box.querySelector('[data-talk]').hidden || L.busy || me.wheel)) { hud.offer.go(); return true; } return false;
    },
    step(dt, t) {
      L.clock = t; if (L.feast && t > L.feast.until) { L.feast = null; me.boost = 1; }
      L.props.step(me.at); if (!me.wheel) L.props.beside(me.at); for (const p of parts) p.step(dt, t); plan.step(dt); L.stars.step(dt); rod.after();
      if ((slow += dt) > 0.12 && !L.busy) { slow = 0; const best = chat.open ? null : (me.wheel ? [drive] : parts).map((p) => p.offer?.(near)).filter(Boolean).sort((a, b) => a.far - b.far)[0]; hud.offers(best ?? null); }
      hud.marks(L.busy ? [] : [...plan.marks(), ...parts.flatMap((p) => p.marks?.() ?? [])]);
    },
    stop() { for (const p of parts) p.hide?.(); hud.close(); hud.marks([]); L.props.hide(); keep.settle(); },
  };
}
