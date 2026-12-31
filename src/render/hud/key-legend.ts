import {frontWindow,openDrawer,ownArrows} from './arrow-nav.ts'
// The strip of keys that always lies along the bottom edge. Keys that do
// nothing right now are dimmed, so nothing jumps about while walking.
export type KeyHint={key:string,does:string,off?:boolean,spare?:1|2}
export type Moment={use?:boolean,tool?:boolean,hammer?:boolean,pet?:boolean,own?:boolean,indoors?:boolean,fishing?:boolean,strolling?:boolean,moon?:boolean}
export function walkKeys(m:Moment):KeyHint[]{
 const busy=!!(m.indoors||m.fishing||m.strolling)
 return [
  {key:'방향키',does:'이동',off:!!(m.fishing||m.strolling)},
  {key:'Space',does:m.strolling?'멈추기':m.fishing?'낚기':m.moon&&!m.use?'점프':'말 걸기·들어가기',off:!m.use&&!m.moon&&!m.fishing&&!m.strolling},
  {key:'F',does:m.fishing?'낚기':'도구 쓰기',off:!m.tool&&!m.fishing},
  {key:'G',does:'도구 바꾸기',off:busy},
  {key:'T',does:'만들기·농사',off:busy},
  {key:'N',does:'집 꾸미기',off:busy||!m.own,spare:2},
  {key:'B',does:'가방·도감',off:busy},
  {key:'M',does:'지도',off:busy},
  {key:'J',does:'퀘스트',off:busy},
  {key:'C',does:'채팅',off:!!(m.fishing||m.strolling)},
  {key:'V',does:'탈것',off:busy},
  {key:'P',does:'놀이',off:busy,spare:1},
  {key:'H',does:'뿅망치',off:busy||!m.hammer,spare:1},
  {key:'X',does:'펫 뺏기',off:busy||!m.pet,spare:2},
  {key:'R',does:'시점',off:busy,spare:2},
  {key:'K',does:'메뉴',off:busy}
 ]
}
export const windowKeys:KeyHint[]=[{key:'방향키',does:'고르기'},{key:'Space',does:'누르기'},{key:'Esc',does:'닫기'}]
const writing:KeyHint[]=[{key:'Enter',does:'보내기'},{key:'Esc',does:'닫기'}]
/** A window with keys of its own names them as data-keys="방향키 옮기기|R 돌리기". */
export const namedKeys=(text:string):KeyHint[]=>text.split('|').map(part=>{const at=part.indexOf(' ');return {key:part.slice(0,at),does:part.slice(at+1)}})

const css=`
#keyLegend{display:none}
@media(hover:hover) and (pointer:fine) and (min-width:676px){
 #keyLegend:popover-open{position:fixed;inset:auto 0 0;margin:0 auto;border:0;width:max-content;max-width:100vw;box-sizing:border-box;height:24px;padding:0 13px;overflow:hidden;display:flex;align-items:center;gap:11px;pointer-events:none;
  background:#fffbeaf0;color:#5f4636;border-radius:11px 11px 0 0;box-shadow:0 -1px 5px #3a2a1826;font:750 12px/1 ui-rounded,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;letter-spacing:-.02em;white-space:nowrap}
 #keyLegend span{display:flex;align-items:center;gap:4px;transition:opacity .15s}
 #keyLegend .off{opacity:.36}
 #keyLegend kbd{font:inherit;font-weight:850;font-size:11px;padding:2px 5px;border-radius:5px;background:#efe0b8;color:#4d3727}
 #game#game>footer{bottom:max(30px,env(safe-area-inset-bottom))}
 #game#game #pad{bottom:max(30px,env(safe-area-inset-bottom))}
 /* Windows that reach the bottom edge stop just above the strip. */
 #toolBelt#toolBelt :is(.beltHead button,.shelfTitle button,.purchase button,.relicShelf){bottom:32px}
 #toolBelt#toolBelt .toolHint{bottom:84px}
 #isleMap#isleMap{max-height:calc(100dvh - 58px)}
}
@media(max-width:1180px){#keyLegend .spare2{display:none!important}}
@media(max-width:1040px){#keyLegend .spare1{display:none!important}#keyLegend{gap:8px!important}}
@media(max-width:900px){#keyLegend .off{display:none!important}}
`
export function keyLegend(){
 const game=document.getElementById('game')
 if(!game||!('popover' in HTMLElement.prototype))return
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const bar=document.createElement('div');bar.id='keyLegend';bar.popover='manual';bar.setAttribute('role','note');bar.setAttribute('aria-label','단축키')
 game.append(bar)
 const up=(id:string)=>{const e=document.getElementById(id);return !!e&&!e.hidden}
 let drawn='',front:Element|undefined,due=false
 function hints(dialog:HTMLDialogElement|undefined){
  if(!dialog){
   const is=(name:string)=>game!.classList.contains(name)||document.body.classList.contains(name)
   if(is('tour'))return namedKeys('← → 섬 고르기|Esc 산책으로')
   if(openDrawer())return windowKeys
   return walkKeys({use:up('use'),tool:up('quick'),hammer:up('toyHammer'),own:up('homeCall'),pet:up('petDash')||up('petScoop'),moon:up('leap'),
    indoors:is('indoors'),fishing:is('fishing'),strolling:is('walking')})
  }
  if(dialog.dataset.keys&&ownArrows(dialog))return namedKeys(dialog.dataset.keys)
  if(document.activeElement?.matches('#chatPanel input,#chatPanel textarea'))return writing
  return ownArrows(dialog)?[{key:'방향키',does:'움직이기'},{key:'Esc',does:'나가기'}]:windowKeys
 }
 function draw(){
  due=false
  const dialog=frontWindow(),hide=dialog?.id==='office'||['firPortrait','scenicHud'].some(c=>game!.classList.contains(c)||document.body.classList.contains(c))
  if(hide||!game!.checkVisibility()){if(bar.matches(':popover-open'))bar.hidePopover();front=undefined;return}
  // Only what opened last lies on top, so the strip steps out and in again.
  if(!bar.matches(':popover-open')||front!==dialog){if(bar.matches(':popover-open'))bar.hidePopover();bar.showPopover();front=dialog}
  const list=hints(dialog),now=JSON.stringify(list)
  if(now===drawn)return
  drawn=now
  bar.replaceChildren(...list.map(h=>{
   const e=document.createElement('span'),k=document.createElement('kbd');k.textContent=h.key
   e.className=(h.off?'off ':'')+(h.spare?'spare'+h.spare:'');e.append(k,h.does);return e
  }))
 }
 const soon=()=>{if(!due){due=true;requestAnimationFrame(draw)}}
 const watch=new MutationObserver(soon)
 watch.observe(document.body,{subtree:true,attributeFilter:['open']})
 watch.observe(game,{attributeFilter:['class','style','hidden']})
 for(const id of ['use','quick','toyHammer','petDash','petScoop','leap']){const e=document.getElementById(id);if(e)watch.observe(e,{attributeFilter:['hidden']})}
 const left=document.getElementById('leftHUD');if(left)watch.observe(left,{subtree:true,childList:true,attributeFilter:['hidden']})
 for(const type of ['focusin','focusout'])document.addEventListener(type,soon)
 soon()
}
