export const layout=`<style>
*{box-sizing:border-box}:host{display:block;min-height:100dvh;line-height:1.35;text-align:left;margin:0;color:#f8f4e5;background:#12202a;font-family:"Malgun Gothic",sans-serif;--tint:#ffbc77;--sky:#683d40;--deep:#342a36}
main{max-width:1240px;margin:auto;padding:24px 32px}button{background:none;font-family:inherit;color:inherit;cursor:pointer;border:0;font-weight:700;font-size:14px}
button:focus-visible{outline:3px solid white;outline-offset:2px}header,nav,.line,.tools,.top{display:flex;align-items:center;gap:10px}
#back{display:flex;align-items:center;gap:15px}#close{border-radius:50%;width:42px;height:42px;font-size:23px;background:#ffffff16}#close:hover{background:#ffffff33}
header{justify-content:space-between;padding-bottom:19px}h1,h2,p{margin:0}h1{letter-spacing:-1.5px;font-size:25px}
header span{color:#96afba;font-size:13px;font-weight:bold}.mark{color:var(--tint)}
nav{background:#1b2d38;border-radius:20px;padding:6px;gap:4px;margin-bottom:20px;overflow:auto;scrollbar-width:none}
nav button{flex:1;white-space:nowrap;padding:12px 16px;color:#b5c7cd;border-radius:13px;box-shadow:0 2px 0 #111e25}button:hover{background:#ffffff12}nav button[aria-pressed=true]{color:#18222a;background:var(--tint)}
article{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:22px}
section{isolation:isolate;position:relative;overflow:hidden;border-radius:28px;min-height:545px;height:clamp(545px,calc(100svh - 207px),765px);background:radial-gradient(ellipse at 50% 43%,var(--sky),var(--deep) 85%)}
#view{display:block;position:absolute;top:12%;height:76%;width:100%;touch-action:none;cursor:grab;z-index:0}
#view:active{cursor:grabbing}.top{position:absolute;inset:25px 30px auto;justify-content:space-between;pointer-events:none}
small{color:var(--tint);font-size:12px;font-weight:800;letter-spacing:.06em}h2{font-size:32px;letter-spacing:-1.2px;margin-top:3px}
#hp{font-size:14px;font-weight:bold;color:#ffdacd}
.tools{position:absolute;bottom:24px;left:0;width:100%;justify-content:center;gap:6px}
.tools button{border-radius:13px;box-shadow:0 2px 0 #0004;background:#13202c69;padding:10px 16px;border:1px solid #ffffff32;font-size:13px}
.tools button:hover{border-color:#ffffff97}.tools button[aria-pressed=true]{color:#18222a;background:var(--tint)}
aside{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;grid-template-rows:repeat(4,1fr)}
aside button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;border-radius:14px;box-shadow:0 2px 0 #0d1a21;padding:7px;background:#1e313d;border:2px solid transparent;line-height:1.3;letter-spacing:-.55px}
aside button[aria-pressed=true]{background:var(--deep);border-color:var(--tint);color:var(--tint)}
aside canvas{display:block;height:clamp(84px,calc((100svh - 452px)/4),131px);max-width:100%;object-fit:contain}
footer{font-size:12px;text-align:center;color:#9ab1bb;margin-top:15px}
@media(max-width:480px){#back span{display:none}.line{gap:6px}h1{white-space:nowrap}}@media(max-width:880px){main{padding:14px}article{grid-template-columns:1fr;gap:12px}h1{font-size:20px}header{padding:6px 3px 14px}nav{margin-bottom:12px}nav button{padding:10px 13px}section{min-height:354px;height:50svh}aside{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,1fr);gap:6px}aside button{font-size:12px;padding:4px;border-radius:12px;word-break:keep-all}aside canvas{height:auto;width:100%}h2{font-size:22px}.top{inset:16px 18px auto}.tools{bottom:12px}.tools button{font-size:12px;padding:10px clamp(6px,2.4vw,11px)}footer{line-height:1.6}}
@media(max-width:650px){nav{display:grid;grid-template-columns:repeat(4,1fr)}nav button{padding:10px 0;font-size:13px}section{height:46svh}footer span{display:none}}
[hidden]{display:none!important}
#veil{position:absolute;inset:18% 0 4%;text-align:center;color:#f9f6e9}
#veil canvas{width:78%;height:76%;object-fit:contain;filter:drop-shadow(0 0 18px #ffffff26)}
#veil p{font-size:14px;font-weight:bold;line-height:1.7;padding:0 8px;word-break:keep-all}
#veil strong{display:block;color:var(--tint)}
aside button.unknown canvas{opacity:.6;filter:brightness(0) invert(.65)}
aside button.unknown{color:#a6bbc3}
aside button.unknown[aria-pressed=true]{color:var(--tint)}
@media(max-width:480px){#back{gap:8px}#back span{display:inline;font-size:12px}#veil p{font-size:13px}#veil canvas{height:73%}}
@media(max-width:360px){h1{font-size:17px}.mark{width:28px}#back{gap:3px}}
</style>
<main>
<header><div class="line"><svg class="mark" width="36" height="36" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true"><path d="M4 6Q3 0 13 9Q18 7 23 9Q33 0 32 6L30 17Q38 32 18 32Q-2 32 6 17Z"/><path fill="#14232d" d="M7 19Q7 12 18 14Q29 12 29 19Q29 27 18 26Q7 27 7 19"/><circle cx="13" cy="20" r="2"/><circle cx="23" cy="20" r="2"/></svg><h1>꾸익섬 몬스터 도감</h1></div><div id="back"><span id="total"></span><button id="close" aria-label="도감 닫기">×</button></div></header>
<nav aria-label="원정 섬"></nav>
<article>
<section>
<canvas id="view" aria-label="드래그해서 회전하는 3D 몬스터"></canvas>
<div class="top"><div><small id="number"></small><h2 aria-live="polite"></h2></div><div id="hp"></div></div>
<div id="veil" hidden><canvas width="300" height="211"></canvas><p><strong></strong>이 몬스터를 직접 무찌르면 모습이 나타나요.</p></div>
<div class="tools"><button id="turn" aria-pressed="false">자동 회전</button><button id="pause">동작 정지</button><button id="hit">피격 보기</button><button id="front">정면</button></div>
</section>
<aside aria-label="몬스터 선택"></aside>
</article>
<footer>드래그로 회전<span> · 마우스 휠로 확대 · 방향키로 몬스터와 섬 선택</span></footer>
</main>`
