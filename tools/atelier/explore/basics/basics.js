// Everything 꾸익섬 always lets you do, on the far islands too: the toy hammer (H), a pet in your arms (C), toys, dances and faces (P).
import * as THREE from 'three';
import { hammer } from './hammer.js';
import { playMenu } from './play-menu.js';
import { stars } from './struck.js';

const SET_DOWN = new Set(['picnic', 'chair', 'swing', 'bounce']), ROAM = new Set(['sled', 'bubbles']);
/** A toy that stands on the ground needs level, open ground: nothing leans, floats or sinks into a wall. */
export function level(at, floor, solid) {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = Math.sin(a), z = Math.cos(a), y = floor.height(at.x + x, at.z + z, at.y + 1);
    if (y === undefined || Math.abs(y - at.y) > 0.16 || solid.ray({ x: at.x, y: at.y + 0.7, z: at.z }, { x, y: 0, z }, 1.3)) return false;
  }
  return true;
}
export function basics({ box, scene, camera, crew, me, people, chat, floor, solid, say }) {
  const can = crew.basics, make = (name, words) => { const b = document.createElement('button'); b.dataset[name] = ''; b.textContent = words; return b; };
  const hit = make('hammer', '뿅망치'), hug = make('carry', '안기'), fun = make('play', '놀이'), ouch = document.createElement('div'), over = new THREE.Vector3(), ring = stars();
  const bar = box.querySelector('.do'), run = bar.querySelector('[data-run]'); run.before(hit, hug, fun); hit.hidden = hug.hidden = true; ouch.className = 'name'; ouch.id = 'dizzy'; ouch.hidden = true; box.append(ouch); scene.add(ring);
  let clock = 0, toy = '', since = 0, held = -1, near = null, hush = 0, hurt = null; const glide = { x: 0, z: 0 };
  const tool = hammer({ me, people, spin: me.facing, words(p, line) { hurt = p; ouch.textContent = line; hush = clock + 1.5; } });
  const stop = () => { toy = ''; glide.x = glide.z = 0; }, busy = () => chat.open || menu.open || box.classList.contains('busy') || !!me.wheel || !!me.doing; // busy: something else has the player's hands
  const menu = playMenu(box, can, {
    toy(id) {
      const beside = people.all.some((p) => p.body?.root.visible && Math.hypot(p.at.x - me.at.x, p.at.z - me.at.z) < 1.9);
      if (SET_DOWN.has(id) && (beside || !level(me.at, floor, solid))) { say('여기는 좁거나 기울었어', '넓고 평평한 곳에서 놀아요'); return; }
      held = -1; tool.cancel(); toy = id; since = clock; if (id !== 'sled') me.facing(me.look.yaw);          // towards the camera: a game is for being seen
    },
    face(id) { me.facing(me.look.yaw); can.feel(id); },
  });
  const press = () => { if (!busy() && !toy && held < 0 && can.hammer()) tool.press(clock); }, lift = () => tool.release(clock);
  const carry = () => { if (busy() || toy || tool.swinging) return; if (held >= 0) held = -1; else if (near) held = near.slot; };
  const play = () => { if (menu.open) menu.shut(); else if (toy) stop(); else if (!busy() && !tool.swinging) { tool.cancel(); menu.show(); } };
  hit.addEventListener('pointerdown', (e) => { if (e.button) return; hit.setPointerCapture(e.pointerId); press(); }); hit.addEventListener('pointerup', lift); hit.addEventListener('pointercancel', tool.cancel); hit.oncontextmenu = (e) => e.preventDefault();
  hit.onclick = (e) => { if (!e.detail) { press(); lift(); } }; hug.onclick = carry; fun.onclick = play;
  addEventListener('keydown', (e) => {
    if (!me.active || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    if (e.code === 'Escape' && (menu.open || toy)) { e.preventDefault(); e.stopImmediatePropagation(); if (menu.open) menu.shut(); else stop(); return; }
    if (e.repeat) return; if (e.code === 'KeyH') press(); if (e.code === 'KeyC') carry(); if (e.code === 'KeyP') play();
  }, true);
  addEventListener('keyup', (e) => { if (e.code === 'KeyH') lift(); }); addEventListener('blur', tool.cancel);
  const label = (b, words) => { if (b.textContent !== words) b.textContent = words; };
  return {
    /** The way the player pushes, as the toy in use allows it. */
    drive(push, dt) {
      const [x, z] = push, go = Math.hypot(x, z) > 0.05; if (menu.open || tool.swinging) return [0, 0, false];
      if (toy === 'sled') { const n = Math.max(1, Math.hypot(x, z)), k = 1 - Math.exp(-(go ? 4 : 2.1) * dt); glide.x += (x / n - glide.x) * k; glide.z += (z / n - glide.z) * k; return [glide.x, glide.z, true]; }
      if (go && toy && !ROAM.has(toy)) stop(); return push;
    },
    act: (t) => ({ game: tool.swinging ? 'hammer' : toy, age: tool.swinging ? tool.age(t) : t - since, carry: held }),
    /** The buttons, the stars and the little cry, once everybody has moved. */
    step(t) {
      clock = t; tool.step(t); if (toy && (chat.open || box.classList.contains('busy') || me.wheel || me.doing)) stop(); if (me.wheel) held = -1;
      const free = !busy() && !toy, strong = Math.round(tool.power(t) * 100); near = held < 0 && free ? can.closest() : near;
      hit.hidden = !free || held >= 0 || tool.swinging || !can.hammer() || !tool.target(); if (hit.hidden) tool.cancel(); hug.hidden = !free || tool.swinging || held < 0 && !near; fun.hidden = busy();
      label(hit, tool.holding && strong ? (strong === 100 ? '최대! 놓기' : strong + '%') : '뿅망치 꾹'); label(hug, held >= 0 ? '내려주기' : (near?.name ?? '펫') + ' 안기'); label(fun, toy ? '그만 놀기' : '놀이');
      ring.visible = !!hurt?.hit; ouch.hidden = !hurt || t > hush; if (!hurt) return; const { x, y, z } = hurt.at;
      if (hurt.crown) ring.position.copy(hurt.crown).setY(hurt.crown.y + 0.75); ring.rotation.y = t * 8; over.set(x, y + 3.35, z).project(camera); ouch.style.transform = `translate(calc(${((over.x + 1) / 2 * innerWidth).toFixed(1)}px - 50%),calc(${((1 - over.y) / 2 * innerHeight).toFixed(1)}px - 100%))`;
    },
    hide() { stop(); held = -1; tool.cancel(); menu.shut(); ring.visible = false; ouch.hidden = true; },
  };
}
