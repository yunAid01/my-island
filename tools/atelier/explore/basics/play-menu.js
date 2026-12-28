// 뭐 하고 놀까? The toys, dances and faces of 꾸익섬 in one small sheet, with the same pictures.
export const playCss = `#explore .play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(432px,calc(100vw - 28px));max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:14px 18px 20px;border-radius:26px;background:#fffaeafa;color:#5f4636;box-shadow:0 6px 0 #d8c09699;pointer-events:auto;z-index:2}
#explore .play header{display:flex;align-items:center;justify-content:space-between}#explore .play h2{margin:0;font-size:21px}#explore .play h3{margin:12px 0 4px;font-size:15px;color:#816246}#explore .play header button{width:44px;min-height:44px;padding:0;font-size:20px}
#explore .play section{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}#explore .play section button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:84px;padding:4px;background:none;box-shadow:none;color:#5f4636;font-size:15px;line-height:1.2;word-break:keep-all}#explore .play section button:is(:hover,:focus-visible){background:#ffeec0}
#explore .play .faces button{min-height:44px;background:#ffeec0}#explore .play svg{width:48px;height:48px}
@media(max-height:480px){#explore .play{width:min(620px,calc(100vw - 28px))}#explore .play section{grid-template-columns:repeat(6,1fr)}#explore .play section button{min-height:66px;font-size:13px}#explore .play svg{width:34px;height:34px}}`;

export function playMenu(box, basics, { toy, face }) {
  const sheet = document.createElement('div'), { fill, strip } = basics.photos(), dress = document.createElement('style');
  dress.textContent = `:root{--menuPhotos:${strip}}svg.menuPhoto{${fill}}`; document.head.append(dress);
  sheet.className = 'play'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '뭐 하고 놀까?');
  const row = (list) => list.map((o) => `<button data-toy="${o.id}">${o.picture}${o.name}</button>`).join('');
  sheet.innerHTML = `<header><h2>뭐 하고 놀까?</h2><button data-shut aria-label="닫기">×</button></header><h3>놀잇감</h3><section>${row(basics.toys.filter((o) => !o.dance))}</section><h3>춤</h3><section>${row(basics.toys.filter((o) => o.dance))}</section><div class="feel"><h3>표정</h3><section class="faces">${basics.faces.map((o) => `<button data-face="${o.id}">${o.name}</button>`).join('')}</section></div>`;
  box.append(sheet); const shut = () => { sheet.hidden = true; };
  sheet.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; shut(); if (b.dataset.toy) toy(b.dataset.toy); else if (b.dataset.face) face(b.dataset.face); };
  return { shut, get open() { return !sheet.hidden; }, show() { sheet.querySelector('.feel').hidden = !basics.canFeel(); sheet.hidden = false; sheet.querySelector('[data-toy]').focus(); } };
}
