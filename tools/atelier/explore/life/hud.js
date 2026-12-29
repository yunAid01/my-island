// Words and buttons for the things to do: open quests, notes that pass by, marks over places, a gauge, and one sheet for every list.
import * as THREE from 'three';
import { css } from './hud-style.js';

const el = (tag, name, html = '') => { const e = document.createElement(tag); e.className = name; e.innerHTML = html; return e; };
export const number = (n) => n.toLocaleString('ko-KR');
/** The same coin and big number as on 꾸익섬, in the corner and at the top of every sheet. */
const purseTag = (spot, n) => { spot.innerHTML = `${number(n)}<small>마일</small>`; };

export function lifeHud(box, camera) {
  const style = document.createElement('style'); style.textContent = css;
  const quests = el('div', 'quests'), bag = el('div', 'bag', '<span class="miles"></span><button data-book>섬 수첩</button>'), toasts = el('div', 'toasts'), gauge = el('div', 'gauge', '<b></b><small></small><div><i></i></div>'), marks = el('div', 'marks');
  toasts.setAttribute('role', 'status'); gauge.hidden = true; box.prepend(style, marks, quests, bag); box.append(toasts, gauge);
  const act = el('button', ''), hit = el('button', ''), swap = el('button', ''); act.dataset.act = hit.dataset.hit = swap.dataset.swap = ''; act.hidden = hit.hidden = swap.hidden = true; hit.textContent = '휘두르기'; swap.textContent = '창 들기'; box.querySelector('.do').prepend(act, hit, swap);
  let sheet = null, offer = null, purse = -1; const over = new THREE.Vector3(), pool = [];
  act.onclick = () => offer?.go();
  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const close = () => { const gone = sheet; sheet = null; gone?.node.remove(); gone?.done?.(); };
  const api = {
    box, bag, act, hit, swap,
    get open() { return !!sheet; }, get offer() { return offer; }, close,
    miles(n) { if (n !== purse) { purse = n; for (const spot of box.querySelectorAll('.miles')) purseTag(spot, n); } },
    busy(yes) { box.classList.toggle('busy', yes); },
    toast(text, kind = '', seconds = 3.2) { const p = el('p', kind); p.textContent = text; toasts.append(p); while (toasts.children.length > 4) toasts.firstChild.remove(); setTimeout(() => p.remove(), seconds * 1000); },
    /** The one thing you can do right here. */
    offers(next) { offer = next; act.hidden = !next; if (next) set(act, next.label); },
    quests(list) {
      const html = list.slice(0, 3).map(({ quest, goals, ready }) => `<article class="${ready ? 'ready' : ''}"><b>${quest.name}</b>${ready ? '다 했어요! 돌아가서 알려 주세요.' : goals.map(({ goal, now }) => `<span class="${now >= goal.n ? 'ok' : ''}">${goal.text}<em>${now}/${goal.n}</em></span>`).join('')}</article>`).join('');
      if (quests.dataset.html !== html) { quests.dataset.html = html; quests.innerHTML = html; }
    },
    gauge(text, small = '', part = null, low = false) { gauge.hidden = !text; if (!text) return; set(gauge.children[0], text); set(gauge.children[1], small); gauge.children[2].hidden = part === null; if (part !== null) gauge.querySelector('i').style.width = `${Math.round(part * 100)}%`; gauge.classList.toggle('low', low); },
    /** marks: {x,y,z,text,kind,part}. Off-screen goals wait at the edge of the picture. */
    marks(list) {
      list.forEach((m, i) => {
        const node = pool[i] ??= marks.appendChild(el('div', 'mark')); over.set(m.x, m.y, m.z).project(camera); const behind = over.z > 1, edge = m.kind === 'goal' || m.kind === '';
        let x = behind ? -over.x : over.x, y = behind ? -Math.abs(over.y) - 0.6 : over.y; const out = behind || Math.abs(x) > 0.9 || Math.abs(y) > 0.8; node.hidden = out && !edge; if (node.hidden) return;
        if (out) { x = Math.max(-0.88, Math.min(0.88, x)); y = Math.max(-0.36, Math.min(0.62, y)); }
        node.className = `mark ${m.kind}`; if (m.kind === 'foe') { if (!node.firstElementChild) node.innerHTML = '<i></i>'; node.firstElementChild.style.width = `${m.part * 100}%`; } else set(node, m.text);
        node.style.transform = `translate(calc(${((x + 1) / 2 * innerWidth).toFixed(1)}px - 50%),calc(${((1 - y) / 2 * innerHeight).toFixed(1)}px - 100%))`;
      });
      for (let i = list.length; i < pool.length; i++) pool[i].hidden = true;
    },
    /** tabs: [{name, lead, enter, rows: () => [{name, note, color, dot, host, button, off, dim, lit, pick, go}]}]. side: leave room to see yourself */
    sheet(title, tabs, done, side = false) {
      close(); const node = el('div', side ? 'sheet side' : 'sheet', `<section role="dialog" aria-modal="true"><header><h2></h2><span class="miles"></span><button data-close>닫기</button></header><nav></nav><p class="lead"></p><div class="rows"></div></section>`), nav = node.querySelector('nav'), rows = node.querySelector('.rows');
      node.querySelector('h2').textContent = title; if (purse >= 0) purseTag(node.querySelector('.miles'), purse); nav.hidden = tabs.length < 2; let tab = 0;
      function paint() {
        const { lead, rows: list } = tabs[tab], top = rows.scrollTop; const words = typeof lead === 'function' ? lead() : lead; node.querySelector('.lead').textContent = words ?? ''; node.querySelector('.lead').hidden = !words;
        [...nav.children].forEach((b, i) => { b.ariaPressed = String(i === tab); });
        rows.replaceChildren(...list().map((r) => {
          const a = el('article', r.dim ? 'dim' : r.lit ? 'lit' : '', '<i class="dot"></i><div><b></b><p></p></div>'); if (r.host) a.children[0].replaceWith(r.host); else a.children[0].style.background = r.color; if (!r.host) a.children[0].textContent = r.dot ?? ''; if (r.pick) { a.classList.add('pick'); a.onclick = (e) => { if (e.target.closest('button')) return; r.pick(); paint(); }; } a.querySelector('b').textContent = r.name; a.querySelector('p').textContent = r.note ?? '';
          if (r.button) { const b = document.createElement('button'); b.textContent = r.button; b.disabled = !!r.off; b.onclick = () => { r.go(); if (sheet?.node === node) paint(); }; a.append(b); } return a;
        })); rows.scrollTop = top;
      }
      tabs.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t.name; b.onclick = () => { tab = i; rows.scrollTop = 0; t.enter?.(); paint(); }; nav.append(b); });
      node.querySelector('[data-close]').onclick = close; node.onpointerdown = (e) => { if (e.target === node && !side) close(); };
      sheet = { node, done, paint }; box.append(node); paint(); node.querySelector('[data-close]').focus();
    },
  };
  return api;
}
