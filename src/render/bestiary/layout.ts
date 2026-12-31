export const layout=`<style>
*{box-sizing:border-box}:host{display:block;min-height:100dvh;line-height:1.35;text-align:left;margin:0;color:#5f4636;background:#fffaea;font-family:var(--island-font);--tint:#ffbc77;--sky:#683d40;--deep:#342a36}
main{max-width:1240px;margin:auto;padding:24px 32px}button{background:none;font-family:inherit;color:inherit;cursor:pointer;border:0;font-weight:700;font-size:14px}
button:focus-visible{outline:3px solid #e28b35;outline-offset:2px}header,nav,.line,.tools,.top{display:flex;align-items:center;gap:10px}
#back{display:flex;align-items:center;gap:15px}#close{border-radius:50%;width:44px;height:44px;font-size:24px;background:#f1e6c9}#close:hover{background:#ffe39d}
header{justify-content:space-between;padding-bottom:19px}h1,h2,p{margin:0}h1{letter-spacing:-1.5px;font-size:25px}
header span{color:#785c47;font-size:13px;font-weight:bold}.mark{color:#25836f}
nav{border-bottom:2px dotted #e3d2aa;padding:0 0 7px;gap:4px;margin-bottom:20px;overflow:auto;scrollbar-width:none}
nav button{flex:1;white-space:nowrap;padding:9px 12px;min-height:44px;color:#76583d}button:hover{background:#ffe8ad}nav button:is(:hover,[aria-pressed=true]){color:#155f52;background:var(--brush)}
article{display:grid;grid-template-columns:minmax(0,1fr) 470px;gap:22px}
section{color:#fffbea;isolation:isolate;position:relative;overflow:hidden;border-radius:28px;min-height:545px;height:clamp(545px,calc(100svh - 207px),765px);background:radial-gradient(ellipse at 50% 43%,var(--sky),var(--deep) 85%)}
#view{display:block;position:absolute;top:12%;height:76%;width:100%;touch-action:none;cursor:grab;z-index:0}
#view:active{cursor:grabbing}.top{position:absolute;inset:25px 30px auto;justify-content:space-between;pointer-events:none}
small{color:var(--tint);font-size:12px;font-weight:800;letter-spacing:.06em}h2{font-size:32px;letter-spacing:-1.2px;margin-top:3px}
#hp{font-size:14px;font-weight:bold;color:#ffdacd}
.tools{position:absolute;bottom:24px;left:0;width:100%;justify-content:center;gap:6px}
.tools button{border-radius:13px;box-shadow:0 2px 0 #0004;background:#13202c69;padding:10px 16px;border:1px solid #ffffff32;font-size:13px;min-height:44px}
.tools button:hover{border-color:#ffffff97}.tools button[aria-pressed=true]{color:#18222a;background:var(--tint)}
aside{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;grid-template-rows:repeat(4,1fr)}
aside button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;border-radius:14px;padding:7px 4px;word-break:keep-all;font-size:13px;background:#f6edd5;border:2px solid transparent;line-height:1.3;letter-spacing:-.55px}
aside button[aria-pressed=true]{background:#ffe399;border-color:#e2af4d;color:#684226}
aside canvas{display:block;height:clamp(84px,calc((100svh - 452px)/4),131px);max-width:100%;object-fit:contain}
footer{font-size:12px;text-align:center;color:#866a51;margin-top:15px}
@media(max-width:480px){#back span{display:none}.line{gap:6px}h1{white-space:nowrap}}@media(max-width:880px){main{padding:14px}article{grid-template-columns:1fr;gap:12px}h1{font-size:20px}header{padding:6px 3px 14px}nav{margin-bottom:12px}nav button{padding:10px 13px}section{min-height:354px;height:50svh}aside{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}aside button{font-size:12px;padding:4px;border-radius:12px;word-break:keep-all}aside canvas{height:auto;width:100%}h2{font-size:22px}.top{inset:16px 18px auto}.tools{bottom:12px}.tools button{font-size:12px;padding:10px clamp(6px,2.4vw,11px)}footer{line-height:1.6}}
@media(max-width:650px){nav{display:grid;grid-template-columns:repeat(4,1fr)}nav button{padding:10px 0;font-size:13px}section{height:46svh}footer span{display:none}}
[hidden]{display:none!important}
#veil{position:absolute;inset:18% 0 4%;text-align:center;color:#f9f6e9}
#veil canvas{width:78%;height:76%;object-fit:contain;filter:drop-shadow(0 0 18px #ffffff26)}
#veil p{font-size:14px;font-weight:bold;line-height:1.7;padding:0 8px;word-break:keep-all}
#veil strong{display:block;color:var(--tint)}
aside button.unknown canvas{opacity:.66;filter:brightness(0) invert(.32)}
aside button.unknown{color:#745b43}
aside button.unknown[aria-pressed=true]{color:#5c4226}
@media(max-width:480px){#back{gap:8px}#back span{display:inline;font-size:12px}#veil p{font-size:13px}#veil canvas{height:73%}}
@media(max-width:360px){h1{font-size:17px}.mark{width:28px}#back{gap:3px}}
</style>
<main>
<header><div class="line"><svg class="mark" width="36" height="36" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true"><path d="M4 6Q3 0 13 9Q18 7 23 9Q33 0 32 6L30 17Q38 32 18 32Q-2 32 6 17Z"/><path fill="#fffaea" d="M7 19Q7 12 18 14Q29 12 29 19Q29 27 18 26Q7 27 7 19"/><circle cx="13" cy="20" r="2"/><circle cx="23" cy="20" r="2"/></svg><h1>몬스터 도감</h1></div><div id="back"><span id="total"></span><button id="close" aria-label="도감 닫기">×</button></div></header>
<nav aria-label="원정 섬"></nav>
<article>
<section>
<canvas id="view" aria-label="드래그해서 회전하는 3D 몬스터"></canvas>
<div class="top"><div><small id="number"></small><h2 aria-live="polite"></h2></div><div id="hp"></div></div>
<div id="veil" hidden><canvas width="300" height="211"></canvas><p><strong></strong>이 몬스터를 직접 무찌르면 모습이 나타나요.</p></div>
<div class="tools"><button id="turn" aria-pressed="false">돌려 보기</button><button id="pause">멈추기</button><button id="hit">맞는 모습</button><button id="front">정면</button></div>
</section>
<aside aria-label="몬스터 선택"></aside>
</article>
<footer>드래그로 회전<span> · 마우스 휠로 확대 · 방향키로 몬스터와 섬 선택</span></footer>
</main>`
