// Arrive, step off the train, and walk the island with your own figure. Without a traveller (the file opened by itself) the first-person walk stays.
import * as THREE from 'three';
import { basics } from './basics/basics.js';
import { playCss } from './basics/play-menu.js';
import { css } from './explore-style.js';
import { follow } from './follow.js';
import { liven } from './life/life.js';
import { landing } from './landing.js';
import { company } from './locals.js';
import { near } from './near.js';
import { guests } from './party.js';
import { chatCss, chatter } from './talk.js';
import { owner } from '../dankook/viewer/placement.js';

const SOFT = /^(foliage|leaf|bloom|rose|flower|grass|tuft)/, REACH = 34;

export function explorer({ scene, camera, canvas, floor, solid, sea, places, stop, first, traffic, tune }) {
  const crew = guests(scene); if (!crew) return { ...first, stop() {}, focus: () => camera.position };
  if (stop?.floor) { floor = [...floor, ...stop.floor]; solid = [...solid, ...stop.solid]; }
  scene.updateMatrixWorld(true);
  const ground = near(floor), walls = near([...solid.filter((m) => !SOFT.test(m.material.name)), ...floor]); walls.big = near(solid.filter((m) => /^(bldg|place|stop-body)/.test(owner(m))));
  const box = document.createElement('div'); box.id = 'explore'; box.hidden = true;
  box.innerHTML = `<style>${css}${chatCss}${playCss}</style><div class="found" role="status"></div><div class="tip"></div><div class="do"><button data-ride hidden>기차 타기</button><button data-run aria-pressed="false">달리기</button><button data-hi>인사</button></div><button class="skip">바로 내리기 ▸</button>`; document.body.append(box);
  const $ = (q) => box.querySelector(q), found = $('.found'), tip = $('.tip'), run = $('[data-run]'), pad = document.getElementById('stick'), knob = pad.firstElementChild, keys = new Set(), stick = { x: 0, y: 0 };
  const hold = (e) => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, d = Math.max(1, Math.hypot(x, y)); stick.x = x / d; stick.y = y / d; knob.style.transform = `translate(${stick.x * 32}px, ${stick.y * 32}px)`; };
  const rest = () => { stick.x = stick.y = 0; knob.style.transform = ''; };
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); hold(e); }); pad.addEventListener('pointermove', (e) => { if (pad.hasPointerCapture(e.pointerId)) hold(e); }); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, rest);
  const on = (...c) => c.some((k) => keys.has(k)) ? 1 : 0;
  const push = () => [on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + stick.x, on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp') + stick.y, on('ShiftLeft', 'ShiftRight') || run.ariaPressed === 'true'];
  const me = follow({ camera, canvas, floor: ground, solid: walls, sea, party: crew, push: (dt) => able.drive(push(), dt), act: (t) => able.act(t) }), seen = new Set(), spots = places.map((p) => ({ name: p[0], x: (p[3] || p[2])[0], z: -(p[3] || p[2])[1] })).slice(1);
  const people = company({ scene, list: crew.people, floor: ground, solid: walls, sea }), chat = chatter(box, people, me.meet);
  const able = basics({ box, scene, camera, crew, me, people, chat, floor: ground, solid: walls, say: (...words) => say(...words) });
  const life = crew.life && liven({ scene, camera, box, ground, walls, sea, me, people, crew, chat, traffic, tune });
  let clock = 0, ran = -1, hush = 0, still = 0, walked = 0;
  const say = (big, small) => { found.innerHTML = `${big}<small>${small}</small>`; found.classList.add('on'); hush = clock + 3.2; };
  addEventListener('keydown', (e) => { if (ran >= 0) { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); $('.skip').click(); } return; } if (!me.active) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); keys.add(e.code); if (e.repeat) return; if (life?.key(e.code)) { if (e.code === 'Escape') e.preventDefault(); return; } if (e.code === 'Space') me.greet(clock); if (e.code === 'KeyE') chat.next(); if (e.code === 'KeyF' && !$('[data-ride]').hidden) crew.home(); });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); rest(); });
  $('[data-hi]').onclick = () => me.greet(clock); run.onclick = () => { run.ariaPressed = String(run.ariaPressed !== 'true'); }; $('[data-ride]').onclick = () => crew.home();
  function free(at, face, words) { ran = -1; document.body.classList.remove('arriving'); document.body.classList.add('exploring'); box.hidden = false; $('.skip').hidden = true; $('.do').hidden = false; crew.show(true); me.stand(at, face); walked = 0; tip.hidden = false; tip.textContent = matchMedia('(pointer: coarse)').matches ? '왼쪽 스틱으로 걷고, 화면을 밀어 둘러봐요' : '방향키나 WASD로 걷고, 끌어서 둘러봐요 · Shift 달리기 · E 말 걸기'; if (words) say(...words); }
  const ashore = () => { const p = { ...stop.spot }; p.y = ground.height(p.x, p.z, p.y + 1.5) ?? p.y; free({ x: p.x, y: p.y, z: p.z }, stop.face, [stop.title, '섬에 도착했어요']); };
  $('.skip').onclick = () => { if (ran >= 0) { stop.act(stop.long); ashore(); } };
  let last = null;
  return {
    focus: () => (ran >= 0 ? camera.userData.aim : me.at), me, people,
    /** Play the arrival from its first moment. */
    begin() { ran = 0; box.hidden = false; $('.skip').hidden = false; $('.do').hidden = tip.hidden = true; document.body.classList.add('arriving', 'walking'); this.step(0, clock); },
    start(target, look) { const p = landing(target, ground, walls, sea) || { ...stop.spot }; free(p, look ? Math.atan2(look.x - p.x, look.z - p.z) : Math.atan2(target.x - camera.position.x, target.z - camera.position.z)); },
    stop() { life?.stop(); me.stop(); box.hidden = true; document.body.classList.remove('exploring'); crew.show(false); people.show(false); chat.hide(); able.hide(); },
    step(dt, t) {
      clock = t; if (clock > hush) found.classList.remove('on');
      if (ran >= 0) {
        const s = ran += dt, who = stop.act(s), { eye, aim } = stop.shot(s); camera.position.copy(eye); camera.lookAt(aim); (camera.userData.aim ||= new THREE.Vector3()).copy(aim); crew.show(!!who); people.step(dt, t, aim, false);
        if (who) { const moved = last && who.walking ? last.distanceTo(who.at) : 0; last = who.at; crew.walk({ t, dt, x: who.at.x, y: who.at.y, z: who.at.z, yaw: who.face, moved, wave: false, clear: () => true, floor: () => who.at.y }); }
        if (s >= stop.long) ashore(); return;
      }
      walked += me.step(dt, t); people.beside(me.at); chat.step(t, people.step(dt, t, me.at, chat.speaking()), me.at, camera); life?.step(dt, t); able.step(t); if (walked > 7 && !tip.hidden) tip.hidden = true;
      if ((still += dt) < 0.25) return; still = 0; crew.tidy();
      const { x, z } = me.at, far = (p) => Math.hypot(p.x - x, p.z - z), here = spots.filter((p) => !seen.has(p.name) && far(p) < REACH).sort((a, b) => far(a) - far(b))[0]; $('[data-ride]').hidden = !stop?.door || Math.hypot(stop.door.x - x, stop.door.z - z) > 5;
      if (here && clock > hush) { seen.add(here.name); say(here.name, seen.size === spots.length ? '이 섬을 모두 둘러봤어요!' : `둘러본 곳 ${seen.size} / ${spots.length}`); }
    },
  };
}
