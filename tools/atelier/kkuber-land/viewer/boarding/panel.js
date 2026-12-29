// The buttons of a ride, and the sheet that lists every ride of the island.
const css = `body #explore .do{max-height:max(180px,calc(100dvh - 340px))}.on-ride :is(#explore .do,#explore .tip,#stick,#places){display:none!important}#aboard{position:fixed;right:14px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:4;display:flex;gap:10px}#aboard[hidden]{display:none}
#aboard button{min-width:96px;min-height:52px;padding:0 14px;border-radius:16px;font-weight:800;color:#5b3a2b;background:#ffdf93;box-shadow:0 3px 0 #dcb765;touch-action:manipulation}#aboard [data-off]{background:#3f9a8c;color:#fff;box-shadow:0 3px 0 #2c7468}
#explore .rides section{grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}#explore .rides section button{min-height:48px;background:#ffeec0}#explore .do [data-board]{background:#ef8f7d;color:#4a1d16;box-shadow:0 3px 0 #c8695a}`;

export function ridePanel(rides, { board, off, swap, go }) {
  const style = document.createElement('style'), bar = document.createElement('div'), sheet = document.createElement('div'), box = document.getElementById('explore'), row = box.querySelector('.do');
  style.textContent = css; document.head.append(style);
  bar.id = 'aboard'; bar.hidden = true; bar.innerHTML = '<button data-eyes>1인칭</button><button data-off>내리기</button>'; document.body.append(bar);
  sheet.className = 'play rides'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '놀이기구 타기');
  sheet.innerHTML = `<header><h2>어떤 걸 탈까?</h2><button data-shut aria-label="닫기">×</button></header><section>${rides.map((r) => `<button data-go="${r.id}">${r.name}</button>`).join('')}</section>`; box.append(sheet);
  const here = document.createElement('button'), list = document.createElement('button'); here.dataset.board = ''; here.hidden = true; list.dataset.rides = ''; list.textContent = '놀이기구'; row.prepend(here, list);
  const shut = () => { sheet.hidden = true; box.classList.remove('busy'); };
  here.onclick = board; bar.querySelector('[data-off]').onclick = off; bar.querySelector('[data-eyes]').onclick = swap;
  list.onclick = () => { sheet.hidden = false; box.classList.add('busy'); sheet.querySelector('[data-go]').focus(); };
  sheet.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; shut(); if (b.dataset.go) go(rides.find((r) => r.id === b.dataset.go)); };
  return {
    shut, get open() { return !sheet.hidden; },
    near(ride) { here.hidden = !ride; if (ride && here.textContent !== `${ride.name} 타기`) here.textContent = `${ride.name} 타기`; },
    riding(yes, own) { document.body.classList.toggle('on-ride', yes); box.classList.toggle('busy', yes); bar.hidden = !yes; bar.querySelector('[data-eyes]').textContent = own ? '바깥에서' : '1인칭'; },
  };
}
