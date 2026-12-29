// Talking to somebody: a name over their head, a button when you are close, and what they say in short pages.
import * as THREE from 'three';

export const chatCss = `#explore .name{position:absolute;left:0;top:0;padding:5px 12px;border-radius:14px;background:#fffaeaf0;color:#5f4636;font-size:15px;font-weight:800;white-space:nowrap;box-shadow:0 3px 0 #d8c09699}
#explore .chat{position:absolute;left:50%;bottom:calc(108px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100vw - 250px));box-sizing:border-box;padding:14px 18px 14px 22px;border-radius:24px;background:#fffaeaf8;color:#5f4636;box-shadow:0 5px 0 #d8c09699;display:grid;grid-template-columns:1fr auto;gap:4px 14px;align-items:end;pointer-events:auto}
#explore .chat b{grid-column:1/-1;justify-self:start;padding:3px 12px;border-radius:12px;background:#3f9a8c;color:#fff;font-size:15px}#explore .chat p{margin:4px 0 6px;font-size:18px;font-weight:700;line-height:1.5;word-break:keep-all;min-height:3em}#explore .chat button{min-height:48px;padding:0 18px;white-space:nowrap}
@media(max-width:760px){#explore .chat{width:calc(100vw - 28px);bottom:calc(238px + env(safe-area-inset-bottom))}#explore .chat p{font-size:17px}}`;

export function chatter(box, people, meet) {
  const name = document.createElement('div'), chat = document.createElement('div'), ask = document.createElement('button'), over = new THREE.Vector3();
  name.className = 'name'; chat.className = 'chat'; ask.textContent = '말 걸기'; ask.dataset.talk = ''; name.hidden = chat.hidden = ask.hidden = true;
  chat.innerHTML = '<b></b><p aria-live="polite"></p><button data-next></button>'; box.append(name, chat); box.querySelector('.do').prepend(ask);
  const who = chat.querySelector('b'), text = chat.querySelector('p'), more = chat.querySelector('button'); let near = null, pages = [], page = 0, clock = 0, since = 0;
  const show = () => { text.textContent = pages[page]; more.textContent = page < pages.length - 1 ? '다음' : pages.last ?? '또 만나!'; since = clock; };
  const close = () => { if (people.talking) meet(null); people.talk(null); chat.hidden = true; };
  const open = () => { if (!near) return; people.talk(near); meet(near.at); box.querySelector('.tip').hidden = true; pages = near.who.talk(); page = 0; who.textContent = near.who.name; chat.hidden = false; show(); };
  const next = () => { if (!people.talking) open(); else if (++page < pages.length) show(); else { const { after } = pages; close(); after?.(); } };
  ask.onclick = open; more.onclick = next;
  return {
    next, close, get open() { return !!people.talking; },
    /** The mouth moves for as long as the line takes to say. */
    speaking: () => !!people.talking && clock - since < 0.6 + pages[page].length * 0.07,
    step(t, close3, me, camera) {
      clock = t; near = close3; const on = people.talking; if (on && Math.hypot(on.at.x - me.x, on.at.z - me.z) > 5.5) close();
      ask.hidden = !near || !!people.talking; const tag = people.talking ? null : near; name.hidden = !tag; if (!tag) return;
      over.set(tag.at.x, tag.at.y + 2.55, tag.at.z).project(camera); if (name.textContent !== tag.who.name) name.textContent = tag.who.name;
      name.style.transform = `translate(calc(${((over.x + 1) / 2 * innerWidth).toFixed(1)}px - 50%),calc(${((1 - over.y) / 2 * innerHeight).toFixed(1)}px - 100%))`;
    },
    hide() { close(); name.hidden = ask.hidden = true; },
  };
}
