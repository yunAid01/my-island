// Inked patches for the tools. Backgrounds keep keyboard focus and labels on
// the game's own buttons when pages are rebuilt.
function patch(paths:string){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="#fff5d8" stroke="#593f32" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>'
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
}

const art={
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

export const coin=patch('<circle cx="32" cy="32" r="22" fill="#ffc559"/><circle cx="32" cy="32" r="14.5" fill="#ffe08f"/><path fill="#d78453" stroke="none" d="M32 41q-9-2-7-8 2-4 7-5 5 1 7 5 2 6-7 8Z"/><path fill="none" stroke="#d78453" stroke-width="5" d="M23 27v.1M29 22v.1M36 22v.1M41 27v.1"/>')
export const logs=patch('<path fill="#cd8555" d="M20 33H55V52H20Z"/><circle cx="18" cy="42.5" r="9.5" fill="#f8d9a0"/><path fill="#e29d64" d="M28 13H58V31H28Z"/><circle cx="27" cy="22" r="9" fill="#ffe6b4"/><path fill="none" d="M27 19a3 3 0 1 1-3 3M18 39a3.5 3.5 0 1 1-3 4M42 19h9M36 43h11"/>')
type Job=keyof typeof art
export type ToolNotes=Record<Job,string>
const names:readonly (readonly [Job,string])[]=[['fish','낚시'],['tab1','도끼'],['tab2','건축'],['tab0','텃밭'],['tab3','상점'],['satchel','가방']]

export const toolHeader=(name:string,miles:number,wood:number,back:boolean)=>'<section>'+
 (back?'<button data-job="tools" aria-label="도구 메뉴로">‹</button>':'')+
 '<b>'+(back?name:name+'의 도구')+'</b><span class="purse"><i class="coin">'+miles.toLocaleString('ko')+'<em>마일</em></i><i class="logs">'+wood+'<em>목재</em></i></span>'+
 '<button data-job="close" aria-label="닫기">닫기</button></section>'
export const toolTiles=(notes:ToolNotes)=>'<div class="toolTiles">'+
 names.map(([job,name])=>'<button data-job="'+job+'"><b>'+name+'</b><small>'+notes[job]+'</small></button>').join('')+'</div>'

// The same warm paper, raised cards and drawn stamps as the island menu.
export const toolMenuStyle=`
#studio#studio#studio{width:min(94vw,470px);padding:18px 20px 20px;background:#fffaea;border:0}
#studio#studio section{display:flex;align-items:center;gap:8px;padding:0 0 12px;background:none;border:0;box-shadow:none;border-radius:0}
#studio#studio section b{flex:1;min-width:0;padding-left:6px;color:#1c6a58;font-size:19px;letter-spacing:-.05em;word-break:keep-all}
#studio#studio section button{flex:none;min-width:44px;min-height:44px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px;font-weight:800}
#studio#studio section [data-job=tools]{padding:0 0 4px;font-size:25px;line-height:1}
#studio .purse{display:flex;gap:6px;flex:none}
#studio .purse i{display:flex;align-items:center;gap:3px;height:32px;padding:0 9px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-style:normal;font-weight:800;font-size:14px;white-space:nowrap}
#studio .purse i::before{content:"";width:22px;height:22px;background:center/contain no-repeat}
#studio .purse .coin::before{background-image:${coin}}
#studio .purse .logs::before{background-image:${logs}}
#studio .purse em{font-style:normal;font-size:11px;color:#94795c;margin-left:1px}
/* The six tools lie in one soft pebble, each on a round slot like the bag's. */
#studio .toolTiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 4px;padding:18px 12px 14px;background:#fffdf4;border-radius:40px;box-shadow:inset 0 0 0 3px #f3e6c5,inset 0 7px 18px #b793531c}
#studio#studio .toolTiles button{display:flex;flex-direction:column;align-items:center;gap:1px;min-height:128px;padding:4px 2px 6px;border-radius:14px;background:none;color:#5d4233;box-shadow:none;transition:translate .1s}
#studio .toolTiles button::before{content:"";width:80px;height:80px;margin-bottom:5px;border-radius:50%;background:var(--art) center/58px no-repeat,#f7ecd0;transition:transform .16s,background-color .14s}
#studio#studio .toolTiles b{color:#5d4233;font-size:16px;line-height:1.3;letter-spacing:-.04em}
#studio#studio .toolTiles small{font-size:12px;line-height:1.3;color:#8a6f55;letter-spacing:-.04em}
#studio#studio .toolTiles button:is(:hover,:focus-visible)::before{background-color:#ffd66b}
#studio .toolTiles button:is(:hover,:focus-visible)::before{transform:translateY(-3px) scale(1.07)}
#studio#studio .toolTiles button:active{translate:0 2px}
${Object.entries(art).map(([job,picture])=>'#studio .toolTiles button[data-job="'+job+'"]{--art:'+picture+'}').join('\n')}
#studio#studio>nav{gap:6px;margin:0 0 4px;padding:0;border:0}
#studio#studio>nav button{flex:1;min-height:44px;padding:8px 3px;border-radius:13px;background:#f3ead0;color:#7a5f49;box-shadow:0 2px 0 #dfcda3;font-weight:800}
#studio#studio>nav button:disabled{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445;opacity:1}
#studio#studio article{padding:6px 0 4px}
#studio#studio article button{border-radius:13px;min-height:44px;box-shadow:0 2px 0 #125445}
#studio#studio article button:disabled{box-shadow:0 2px 0 #5f463640}
#studio#studio article>div:not(.seeds,.farmGrid){border:0;margin:0 0 8px;padding:9px 11px 9px 18px;border-radius:26px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#studio#studio article>p{padding:0 8px;color:#6d5c49}
#studio#studio #hammerSetting{width:100%;margin:12px 0 0;padding:9px 14px;min-height:46px;border-radius:13px;background:#f3ead0;color:#6d5138;font-size:14px;font-weight:700;box-shadow:0 2px 0 #dcc69a}
@media(max-width:480px){
 #studio#studio#studio{padding:14px 13px 15px}
 #studio#studio section{flex-wrap:wrap;gap:6px 8px}
 #studio#studio section b{font-size:18px}
 #studio .purse{order:3;width:100%}
 #studio .purse i{flex:1;justify-content:center}
 #studio .toolTiles{gap:6px 0;padding:14px 6px 10px}
 #studio#studio .toolTiles button{min-height:118px}
 #studio .toolTiles button::before{width:74px;height:74px;background-size:54px}
}
@media(max-height:460px){
 #studio#studio#studio{width:min(94vw,560px);padding:10px 14px}
 #studio#studio section{flex-wrap:nowrap;padding-bottom:7px}
 #studio .purse{order:0;width:auto}
 #studio#studio .toolTiles button{display:grid;grid-template-columns:44px 1fr;align-content:center;justify-items:start;column-gap:6px;min-height:62px;padding:6px 9px}
 #studio .toolTiles button::before{grid-row:1/3;width:44px;height:44px;margin:0;background-size:32px}
 #studio .toolTiles small{text-align:left}
 #studio#studio #hammerSetting{margin-top:7px;min-height:40px;padding-block:4px}
}
@media(prefers-reduced-motion:reduce){#studio .toolTiles button,#studio .toolTiles button::before{transition:none!important}}
`
