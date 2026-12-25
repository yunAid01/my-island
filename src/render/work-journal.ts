import {inventoryPaper} from './inventory-paper.ts'
// Inked patches on the tool dial. Use backgrounds so keyboard focus, labels
// and event handlers stay on the game's own buttons when pages are rebuilt.
function patch(paths:string){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="#fff5d8" stroke="#593f32" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>'
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
}

const patches={
 fish:patch(
  '<path fill="#d78453" d="M10 51Q18 7 55 8Q22 16 16 53Q12 56 10 51Z"/>'+
  '<path fill="none" d="M54 9Q58 34 48 41M13 41l6 2"/><circle cx="22" cy="41" r="7" fill="#ffc559"/><path d="M22 41l6 6h4"/>'+
  '<path fill="#8ddccc" d="M56 41Q51 58 36 52L28 58L29 45L37 48Q46 34 56 41Z"/><path d="M44 42Q43 48 50 50"/><circle cx="50" cy="44" r=".8"/>'),
 tab1:patch(
  '<path fill="#e7a567" d="M41 12L49 17Q32 34 22 56Q12 61 11 51Q22 42 41 12Z"/><path d="M14 48L22 54M17 45L24 51M20 42L25 47"/>'+
  '<path fill="#83b6ba" d="M25 6Q35 14 50 17L46 30Q37 24 19 32L10 24Z"/><path fill="#faf8e4" d="M25 6Q12 11 6 27L16 33Q18 20 30 10Z"/><path d="M41 17L39 23"/>'),
 tab2:patch(
  '<path fill="#f1bd79" d="M11 30V53H52V29L31 12Z"/><path fill="#ed7258" d="M7 29L31 6L57 28L52 34L31 16L12 35Z"/>'+
  '<path fill="#26796a" d="M21 53V41Q26 33 31 41V53Z"/><circle cx="32" cy="27" r="4"/>'+
  '<g transform="rotate(32 46 40)"><path fill="#ec955a" d="M43 29H50V59H43Z"/><path fill="#8bbec6" d="M33 22H50L58 30L49 28V32H40V29H33Z"/></g>'),
 satchel:patch(
  '<path fill="none" stroke-width="5" d="M25 13Q32 -1 39 13M17 29Q0 24 8 47L15 49M47 29Q64 24 56 47L49 49"/>'+
  '<path fill="#ed7258" d="M15 18Q32 7 49 18L52 51Q49 60 13 55Q10 52 15 18Z"/><path fill="#ff9a66" d="M12 18Q13 10 32 12Q52 11 51 19L49 28Q30 35 14 28Z"/>'+
  '<path fill="#ffc559" d="M28 25H36V35H28Z"/><path fill="#fcd07f" d="M20 40H44V51H20Z"/><path d="M21 44H43M39 45V47"/>'),
 tab3:patch(
  '<path fill="#f8c581" d="M11 23H53V54H11Z"/><path fill="#96d8cd" d="M17 30H30V43H17ZM37 54V31H47V54Z"/><path d="M23 31V43M41 44H42M7 55H57"/>'+
  '<path fill="#ed7258" d="M6 19L13 8H51L58 19V24Q53 31 47 24H17Q11 31 6 24Z"/><path d="M23 8L17 19V24Q22 31 27 24L29 8ZM36 8L37 24Q43 31 47 24V19L42 8Z"/><path d="M6 20H58"/>'),
 tab0:patch(
  '<path fill="#77bf7a" d="M32 35Q32 13 9 15Q12 36 32 31M32 27Q34 5 57 7Q57 28 32 27"/><path fill="none" d="M32 44Q35 30 20 22M32 29L47 15"/>'+
  '<path fill="#cd8555" d="M6 52Q8 43 19 44Q24 32 37 39Q48 36 50 45Q58 45 59 52Q30 58 6 52Z"/><path d="M16 49H19M25 44H27M40 48H44"/>')
}

const compass=patch(
 '<circle cx="32" cy="32" r="23" fill="#ffdc90"/><circle cx="32" cy="32" r="19"/>'+
 '<path d="M32 14V18M32 46V50M14 32H18M46 32H50M25 11Q32 -3 39 11" fill="none"/>'+
 '<path fill="#ed7258" d="M20 45L27 27L44 19L37 37Z"/><path fill="#26796a" d="M20 45L27 27L37 37Z"/><circle cx="32" cy="32" r="3"/>')
const sprig=patch(
 '<path fill="#74b378" d="M25 49Q8 45 9 24Q26 24 27 43Q19 11 47 9Q51 33 31 39Q43 29 58 35Q50 56 25 49Z"/>'+
 '<path d="M21 58L39 22M26 49L18 36M29 47L45 41" fill="none"/><circle cx="18" cy="49" r="6" fill="#ed7258"/><circle cx="28" cy="46" r="5" fill="#ffae58"/>')

export function workJournal():void{
 if(document.getElementById('work-journal'))return
 const style=document.createElement('style')
 style.id='work-journal'
 style.textContent=`
#studio,#fishBook{
 --ink:#593f32;--jade:#26796a;--shell:#fff5d8;--cloth:repeating-linear-gradient(45deg,#ffffff10 0 4px,transparent 4px 10px),#26796a;
 color:var(--ink);background:radial-gradient(#b5844b29 .9px,transparent 1px) 0 0/15px 15px,#fff9e8;
 border:4px solid #fffdf0;border-radius:30px 23px 34px 21px;box-shadow:0 3px #eac993,0 7px #bb815e,0 10px #604632,0 22px 50px #35241657;
 scrollbar-color:#bfa483 transparent;scrollbar-width:thin;
}
#studio::backdrop,#fishBook::backdrop{background:#28312777;backdrop-filter:blur(3px)}
#studio button,#fishBook button{font-family:inherit;cursor:pointer}
#studio button:disabled,#fishBook button:disabled{cursor:default}
#studio button:focus-visible,#fishBook button:focus-visible{outline:3px solid #e96844;outline-offset:2px}
#studio section,#fishBook .bagTop{
 background:var(--cloth);color:white;border-bottom:2px dashed #fcf4ca99;box-shadow:0 4px var(--jade);
}
#studio section{padding:12px 15px;border-radius:24px 17px 8px 9px;gap:4px}
#studio>section>b{display:flex;align-items:center;gap:6px;word-break:keep-all;overflow-wrap:anywhere;color:#fffae8}
#studio section b::before{content:"";background:${sprig} center/contain no-repeat;width:32px;height:34px;flex:none}
#studio section button,#fishBook #closeBag{
 flex:none;background:#ed7258;color:white;box-shadow:0 3px #9d452f,inset 0 0 0 2px #ffcc94;border-radius:42% 54% 48% 46%;font-weight:800
}
#studio section button{border-radius:15px 12px 17px 14px;padding:8px 13px}
#studio{padding:6px}
#studio article,#studio>small{display:block;padding:0 12px 10px}
#studio>nav,#fishBook nav{gap:4px;padding:0 10px;border-bottom:2px solid #d4b779}
#fishBook nav{padding-top:12px;background:#fce6b9}
#studio>nav button,#fishBook nav button{
 color:var(--ink);background:#f6d298;box-shadow:inset 0 -3px #8152241a;border-radius:13px 15px 0 0;
 font-weight:800;padding-block:10px;position:relative;
}
#studio>nav button:nth-child(2n),#fishBook nav button:nth-child(2n){background:#ffc7a9}
#studio>nav button:nth-child(3n),#fishBook nav button:nth-child(3n){background:#cde2a5}
#studio>nav button:disabled,#fishBook nav button[aria-pressed=true]{background:var(--jade);color:white;box-shadow:0 2px #155445}
#studio>nav button:disabled::before,#fishBook nav button[aria-pressed=true]::before{
 content:"";position:absolute;width:26px;height:7px;left:calc(50% - 13px);top:-3px;transform:rotate(-6deg);
 background:repeating-linear-gradient(45deg,#fff4 0 3px,transparent 3px 6px),#ffc559;
}
#studio article div{border-color:#cfb991}
#studio article button,#fishBook .shelfTitle button,#fishBook :is(#openYard,#openDecor){
 border-radius:10px 15px 11px 13px;background:var(--jade);color:white;box-shadow:0 2px #185849;font-weight:700
}
#studio article button:disabled{background:#e7e0d1;color:#705c47;opacity:1;box-shadow:0 2px #c4b69e}
#studio article :is(.buildTools,.seeds) button,#studio article nav button:enabled,
#fishBook .shelfTitle button[aria-pressed=false]{background:#ffdf95;color:var(--ink);box-shadow:0 2px #cd9158}
#studio article nav button:disabled{background:var(--jade);color:white}
#studio .buildCard b,#fishBook h3{color:var(--jade)}
#studio .buildCard b::before,#fishBook h3::before{content:"";display:inline-block;width:7px;height:13px;border-radius:65% 25%;margin-right:6px;transform:rotate(27deg);background:#ed7258}
#studio .wheel{
 background:${compass} center 42%/19% no-repeat,radial-gradient(circle,#ffe7a6 24%,#b38250 24.5%,#f3d8a2 25% 26%,transparent 26.5%),
 repeating-conic-gradient(#88614242 0 1deg,transparent 1deg 15deg),#f6e4ba;
 outline:2px dashed #cba773;outline-offset:-7px;box-shadow:0 0 0 3px #efe1bc,0 4px 0 3px #dec795;margin:20px auto;
}
#studio .wheel strong{color:var(--ink);transform:translateY(85%);font-size:clamp(14px,4vw,19px)}
#studio .wheel button{
 display:block;line-height:1.2;white-space:nowrap;padding-top:15%;color:var(--ink);
 border-radius:46% 55% 45% 51%;background:var(--patch) center 13%/59% no-repeat,#fffdf0;
 box-shadow:0 2px 0 2px #bf8859,0 5px 0 1px #9b754430,inset 0 0 0 2px white
}
#studio .wheel button::first-letter{font-size:0}
#studio .wheel button:nth-child(even){border-radius:56% 46% 52% 43%}
#studio .wheel button:hover,#studio .wheel button:focus-visible{background:var(--patch) center 13%/59% no-repeat,#ffdf8e}
${Object.entries(patches).map(([job,art])=>'#studio .wheel button[data-job="'+job+'"]{--patch:'+art+'}').join('\n')}
#fishBook h2{color:#fff9e8}
#fishBook .bagTop>svg{filter:drop-shadow(0 2px 0 white)}
#fishBook .miles{border-radius:11px 15px 12px 10px;box-shadow:0 3px #c18348}
#fishBook .toolSlots button,#fishBook .itemSlots button{
 background:#f5e6c6;border-radius:48% 47% 16px 12px;
 box-shadow:inset 0 3px 0 #8764371c;border-bottom:2px solid #debd84
}
#fishBook .toolSlots button{background:#e2efd7;border-color:#b2cba0}
#fishBook .toolSlots kbd{left:0;top:0}
#fishBook .itemSlots b{display:inline-block;padding:0 7px;background:#fffae8;border-radius:6px}
#fishBook .bagFoot{background:#f6e4bb;border-top:2px dashed #d0ad71;color:var(--ink)}
#fishBook #openTales{border:2px dashed #c1a078;background:#ffedc1;border-radius:8px 14px 9px 12px}
#fishBook .petPicker button,#fishBook .fishGrid article,#fishBook .coatOptions button{border-radius:16px 11px 19px 14px}
@media(max-width:490px){
 #fishBook .shelfTitle:has(#openYard,#openDecor){flex-wrap:wrap;gap:5px}
 #fishBook .shelfTitle:has(#openYard,#openDecor) h3{flex-basis:100%}
 #fishBook .shelfTitle:has(#openYard,#openDecor) button{flex:auto;justify-content:center;gap:3px;padding-inline:3px;white-space:nowrap;font-size:12px}
 #fishBook .shelfTitle:has(#openYard,#openDecor) svg{width:17px}
}
@media(max-width:420px){
 #studio section{padding:9px 7px}
 #studio article,#studio>nav{padding-inline:5px}
 #studio section b::before{width:23px}
 #studio article div button[data-job=meadow]{white-space:nowrap}
 #fishBook nav{padding-inline:5px;gap:2px}
 #fishBook .shelfTitle button{padding-inline:7px}
 #studio .wheel strong{transform:translateY(75%)}
}
@media(max-height:460px){
 #studio.radial{width:min(94vw,505px)}
 #studio .wheel{width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;background:none;aspect-ratio:auto;outline:none;box-shadow:none;margin:12px auto;padding-inline:8px}
 #studio .wheel strong{display:none}
 #studio.radial .wheel button{position:static;width:100%;aspect-ratio:auto;padding:0 0 0 38%;height:clamp(54px,22dvh,78px);background-position:10% center;background-size:34% auto;font-size:14px}
 #studio section{padding:4px 9px}
 #fishBook nav{padding-top:7px}
 #fishBook nav button{padding-block:6px}
}
`
 style.textContent+=inventoryPaper
 document.head.append(style)
}
