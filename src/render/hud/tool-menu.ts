import {shopIconLook} from '../workshop/shop-row.ts'
import {coin,logs,menuPhoto,type MenuPhoto} from '../icons/menu-photo.ts'

export {coin,logs}
const art={fish:'rod',tab1:'axe',tab2:'build',tab0:'farm',tab3:'shop',satchel:'satchel'} as const satisfies Record<string,MenuPhoto>
type Job=keyof typeof art
export type ToolNotes=Record<Job,string>
const names:readonly (readonly [Job,string])[]=[['fish','낚시'],['tab1','도끼'],['tab2','건축'],['tab0','텃밭'],['tab3','상점'],['satchel','가방']]

export const toolHeader=(name:string,miles:number,wood:number,back:boolean)=>'<section>'+
 (back?'<button data-job="tools" aria-label="도구 메뉴로">‹</button>':'')+
 '<b>'+(back?name:name+'의 도구')+'</b><span class="purse"><i class="coin">'+miles.toLocaleString('ko')+'<em>마일</em></i><i class="logs">'+wood+'<em>목재</em></i></span>'+
 '<button data-job="close" aria-label="닫기">×</button></section>'
export const toolTiles=(notes:ToolNotes)=>'<div class="toolTiles">'+
 names.map(([job,name])=>'<button data-job="'+job+'"><span>'+menuPhoto(art[job])+'</span><b>'+name+'</b><small>'+notes[job]+'</small></button>').join('')+'</div>'

// The same warm paper, raised cards and drawn stamps as the island menu.
export const toolMenuStyle=shopIconLook+`
#studio#studio#studio{width:min(94vw,470px);padding:18px 20px 20px;background:#fffaea;border:0}
#studio#studio>section{display:flex;align-items:center;gap:8px;padding:0 0 12px;background:none;border:0;box-shadow:none;border-radius:0}
#studio#studio>section b{flex:1;min-width:0;padding-left:6px;color:#1c6a58;font-size:19px;letter-spacing:-.05em;word-break:keep-all}
#studio#studio>section button{flex:none;min-width:44px;min-height:44px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px;font-weight:800}
#studio#studio>section [data-job=close]{background:#f1e6c9;color:#624831;border-radius:50%;padding:0;font-size:24px;box-shadow:none}
#studio#studio>section [data-job=tools]{padding:0 0 4px;font-size:25px;line-height:1}
#studio .purse{display:flex;gap:6px;flex:none}
#studio .purse i{display:flex;align-items:center;gap:3px;height:32px;padding:0 9px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-style:normal;font-weight:800;font-size:14px;white-space:nowrap}
#studio .purse i::before{content:"";width:22px;height:22px;background:center/contain no-repeat}
#studio .purse .coin::before{background-image:${coin}}
#studio .purse .logs::before{background-image:${logs}}
#studio .purse em{font-style:normal;font-size:11px;color:#94795c;margin-left:1px}
/* The six tools lie in one soft pebble, each on a round slot like the bag's. */
#studio .toolTiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 4px;padding:18px 12px 14px;background:#fffdf4;border-radius:40px;box-shadow:inset 0 0 0 3px #f3e6c5,inset 0 7px 18px #b793531c}
#studio#studio .toolTiles button{display:flex;flex-direction:column;align-items:center;gap:1px;min-height:128px;padding:4px 2px 6px;border-radius:14px;background:none;color:#5d4233;box-shadow:none;transition:translate .1s}
#studio .toolTiles span{display:grid;place-items:center;width:84px;height:84px;margin-bottom:5px;border-radius:50%;background:#f7ecd0;transition:background-color .14s}
#studio .toolTiles svg{width:66px;height:66px;transition:transform .16s}
#studio#studio .toolTiles b{color:#5d4233;font-size:16px;line-height:1.3;letter-spacing:-.04em}
#studio#studio .toolTiles small{font-size:13px;line-height:1.3;color:#785e46;letter-spacing:-.02em}
#studio#studio .toolTiles button:is(:hover,:focus-visible) span{background-color:#ffd66b}
#studio .toolTiles button:is(:hover,:focus-visible) svg{transform:translateY(-3px) scale(1.07)}
#studio#studio .toolTiles button:active{translate:0 2px}
#studio#studio>nav{gap:6px;margin:0 0 4px;padding:0;border:0}
#studio#studio>nav button{flex:1;min-height:44px;padding:8px 3px;border-radius:13px;background:none;color:#7a5f49;box-shadow:none;font-weight:800}
#studio#studio>nav button:disabled{background:var(--brush);color:#155e53;box-shadow:none;opacity:1}
#studio#studio article{padding:6px 0 4px}
#studio#studio article button{border-radius:13px;min-height:44px;box-shadow:0 2px 0 #125445}
#studio#studio article button:disabled{box-shadow:0 2px 0 #5f463640}
#studio#studio article>div:not(.seeds,.farmGrid){border:0;margin:0 0 8px;padding:9px 11px 9px 18px;border-radius:26px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#studio#studio article>p{padding:0 8px;color:#6d5c49}
#studio#studio article>.widen{margin:14px 0 10px;padding:4px 14px 12px;border-radius:26px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#studio .widen h3{margin:10px 4px 0;color:#1c6a58;font-size:17px}
#studio .widen p{margin:4px 4px 8px}
#studio .widen .seeds{display:grid;grid-template-columns:1fr 1fr;gap:8px;border:0;padding:0 0 10px}
#studio .widen .seeds button{line-height:1.35;word-break:keep-all}
@media(max-width:480px){
 #studio#studio#studio{padding:14px 13px 15px}
 #studio#studio>section{flex-wrap:wrap;gap:6px 8px}
 #studio#studio>section b{font-size:18px}
 #studio .purse{order:3;width:100%}
 #studio .purse i{flex:1;justify-content:center}
 #studio .toolTiles{gap:6px 0;padding:14px 6px 10px}
 #studio#studio .toolTiles button{min-height:118px}
 #studio .toolTiles span{width:68px;height:68px}
 #studio .toolTiles svg{width:52px;height:52px}
}
@media(max-height:460px){
 #studio#studio#studio{width:min(94vw,560px);padding:10px 14px}
 #studio#studio>section{flex-wrap:nowrap;padding-bottom:7px}
 #studio .purse{order:0;width:auto}
 #studio#studio .toolTiles button{display:grid;grid-template-columns:44px 1fr;align-content:center;justify-items:start;column-gap:6px;min-height:62px;padding:6px 9px}
 #studio .toolTiles span{grid-row:1/3;width:44px;height:44px;margin:0}
 #studio .toolTiles svg{width:36px;height:36px}
 #studio .toolTiles small{text-align:left}
}
@media(prefers-reduced-motion:reduce){#studio .toolTiles button,#studio .toolTiles svg{transition:none!important}}
`
