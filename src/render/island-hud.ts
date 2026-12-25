import {stickerArt} from './island-stickers.ts'

const stamp=(paths:string)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" stroke="#5d4233" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">'+paths+'</svg>'
export const hudArt:Record<string,string>={
 ...stickerArt,
 openPost:stamp('<g transform="rotate(-9 24 24)"><rect x="4" y="10" width="40" height="29" rx="5" fill="#ffda8f"/><path fill="#fff2cb" d="m6 37 17-15 19 15M6 12l18 16 18-16" /><path d="M24 34C7 23 20 17 24 22c6-5 16 2 0 12Z" fill="#f77466"/></g>'),
 openIsleMap:stamp('<path d="m3 39 8-21 10 3 12-3 12 21-13 3-13-3-15 3Z" fill="#a8e7d0"/><path d="m11 20-3 18 11-3 15 3 6-2" fill="none" stroke="#fff7c5"/><path d="M24 33C8 18 11 4 24 4s16 14 0 29Z" fill="#ef6857"/><circle cx="24" cy="15" r="5" fill="#fff8cb"/>'),
 portGuide:stamp('<circle cx="24" cy="9" r="6" fill="#ffc861"/><path d="M21 15v19q-8-1-10-7l4-1-10-5-1 11 3-2q6 11 17 14 11-3 17-14l3 2-1-11-10 5 4 1q-2 6-10 7V15Z" fill="#62bbcb"/><rect x="13" y="15" width="22" height="6" rx="3" fill="#ffb155"/>'),
 quests:stickerArt.help!,crew:stickerArt.friends!
}
export function islandHud(){
 const style=document.createElement('style')
 style.textContent=paper
 document.head.append(style)
 const game=document.getElementById('game'),left=document.getElementById('leftHUD')
 if(game&&left&&!document.getElementById('scenicHud')){
  const toggle=document.createElement('button')
  toggle.type='button'
  toggle.id='scenicHud'
  toggle.textContent='산책 시야'
  toggle.setAttribute('aria-pressed','false')
  toggle.setAttribute('aria-label','산책 시야로 전환 · 메뉴 버튼 접기')
  toggle.onclick=()=>{
   const compact=game.classList.toggle('scenicHud')
   toggle.setAttribute('aria-pressed',String(compact))
   toggle.setAttribute('aria-label',compact?'전체 메뉴 펼치기':'산책 시야로 전환 · 메뉴 버튼 접기')
   toggle.textContent=compact?'메뉴 펼치기':'산책 시야'
  }
  left.append(toggle)
 }
 for(const [id,svg] of Object.entries(hudArt)){
  const el=document.getElementById(id)
  if(!el)continue
  el.style.setProperty('--stamp','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")')
  el.classList.add('stamp')
 }
}
const paper=`
#game{--edge:clamp(12px,2.35vw,46px);--top:max(env(safe-area-inset-top),clamp(12px,3.1vh,36px));--cocoa:#634331;--cream:#fff6db;--shade:0 3px #d5a66d,0 6px 9px #38241638;--sz:67px;--art:40px}
#game button,#game header,#note{font-family:ui-rounded,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;letter-spacing:-.04em;font-weight:850}
#game .stamp:before{content:"";display:block;width:var(--art);height:var(--art);background:var(--stamp) center/contain no-repeat;filter:drop-shadow(0 1px 0 #fff6ca);margin:0 auto;padding:0}
/* Stuck on by hand: each sticker sits at its own small angle, and every
   few buttons press a little deeper, so a row never reads as one stamp. */
#game .stamp:nth-of-type(3n+1):before{rotate:-5deg}
#game .stamp:nth-of-type(3n+2):before{rotate:3deg}
#game .stamp:nth-of-type(4n+3):before{rotate:-2deg;translate:1px 0}
#game .stamp:nth-of-type(5n):before{rotate:6deg}
#game .stamp:nth-of-type(2n):hover:before,#game .stamp:hover:before{rotate:0deg;scale:1.08;transition:rotate .15s,scale .15s}
#game>header{left:var(--edge);top:var(--top);border:3px solid #fffef0;box-shadow:var(--shade);background:var(--cream);padding:5px 13px 6px 9px;border-radius:26px 20px 24px 18px;gap:9px;max-width:50%}
#game header .stamp{display:flex;align-items:center;gap:4px;color:#755034;white-space:nowrap;letter-spacing:-.055em}
#game header #place{font-size:17px;color:#116652}
#game header #score{border-left:2px dotted #dabc90;font-size:13px;padding-left:6px}
#game header .stamp:before{--art:27px}
#game #leftHUD{left:var(--edge);top:calc(var(--top) + 56px);gap:8px;max-width:45vw}
#game #leftHUD>div{display:contents}
#game #leftHUD{grid-template-columns:repeat(2,max-content);align-items:start;pointer-events:none}
#game #leftHUD button{pointer-events:auto}
#game #leftHUD :is(#linkState,#saveState){grid-column:1/-1;max-width:min(230px,43vw);line-height:1.35;font-size:12px;overflow-wrap:anywhere;padding:6px 11px;border:1.5px solid #fffae494;box-shadow:0 2px 3px #3f290b30}
#game #leftHUD #saveState[data-status=saved]{background:#254838ce;font-size:11px}
#game>aside{top:var(--top);right:var(--edge);max-height:none;max-width:min(calc(var(--sz)*6 + 43px),54vw);gap:8px;flex-direction:row;direction:ltr;align-items:flex-start;justify-content:flex-end}
#game #leftHUD button.stamp,#game>aside button.stamp,#game:not(.fishing) .islandDock button.stamp{
 width:var(--sz);min-width:0;height:calc(var(--art) + 29px);padding:3px 0 5px;font-size:12px;line-height:1.1;color:var(--cocoa);
 background:var(--cream);box-shadow:var(--shade);border-radius:45% 47% 32% 38% / 48% 48% 34% 38%;
 border:2px solid #fffdef;white-space:nowrap;letter-spacing:-.055em
}
#game:not(.fishing) .islandDock #fish.stamp{letter-spacing:-.075em;font-size:11px}
#game #leftHUD #quests.stamp{letter-spacing:-.075em}
#game>aside #openAtlas.stamp,#game #leftHUD #quests.stamp{background:#ffdf92}
#game #leftHUD #chatToggle.stamp{background:#fee3cf}
#game #leftHUD #crew.stamp{grid-column:1 / -1;width:auto;max-width:43vw;white-space:normal;padding:4px 8px;border-radius:20px;height:auto;grid-row:4}
#game #leftHUD #crew.stamp:before{display:inline-block;width:24px;height:24px;margin-right:4px;vertical-align:middle}
#game:is(.walking,.working,.indoors,.fishing) #quests{display:none}
#game>footer{right:var(--edge);bottom:max(39px,5.2vh,env(safe-area-inset-bottom));max-width:72vw;gap:11px}
#game:not(.fishing) .islandDock{width:auto;grid-template-columns:repeat(6,var(--sz));padding:8px 11px 10px;gap:7px;border:3px solid #825437;border-radius:33px 29px 36px 27px;box-shadow:0 4px #794b36,0 8px 12px #35211440,inset 0 0 0 3px #ffd492;background:repeating-linear-gradient(8deg,#ce8954 0 5px,#d8945d 6px 10px,#d58d53 12px 20px)}
#game:not(.fishing) .islandDock button.stamp{border-radius:24px 21px 23px 21px;box-shadow:0 3px #986037;position:relative}
#game:not(.fishing) .islandDock #play{background:#ffdf9c}
#game:not(.fishing) .islandDock #satchel{background:#d9f2ce}
#game:not(.fishing) .islandDock #wave{background:#ffdfd0}
#game #pad{left:var(--edge);bottom:max(33px,6vh);border:2px solid #ffffe6cf;background:#47341920;box-shadow:inset 0 3px 5px #533a2226,0 0 0 5px #fff9db42}
#pad:before,#pad:after{content:"";position:absolute;width:7px;height:7px;border-radius:5px;background:#fffae3;box-shadow:0 41px #fff6d2,0 -41px #fff6d2}
#pad:after{transform:rotate(90deg)}
#game #knob{z-index:1;background:radial-gradient(circle at 47% 42%,#fff9d9 32%,#ffe5ad 63%,#efbb75);border:3px solid #fff9e9;box-shadow:0 3px #a87546,0 6px 10px #58330e75}
#game #note{background:#fff9eaf7;border:3px solid #fff;text-align:center;color:#5f402d;box-shadow:var(--shade);padding:11px 18px;border-radius:21px 25px 17px 26px;bottom:24%;word-break:keep-all;line-height:1.55}
#game #tips{bottom:8px;letter-spacing:.005em;font-size:12px;text-shadow:0 1px 4px #382907,0 0 3px #382907}
#game .fieldActions .stamp:before,#game.fishing .islandDock .stamp:before{display:inline-block;width:23px;height:23px;vertical-align:middle;margin-right:6px}
#game .fieldActions button{padding:9px 14px;border:2px solid #fff6db;box-shadow:0 3px #734d366e;line-height:1.28}
#game:not(.indoors) #use{background:#ffdb81;color:#583a21}
@media (hover:hover) and (prefers-reduced-motion:no-preference){
 #game button.stamp:before{transition:transform .16s}
 #game button.stamp:hover:before,#game button.stamp:focus-visible:before{transform:translateY(-3px) rotate(-9deg) scale(1.14)}
}
@media(max-width:870px),(max-height:570px){
 #game{--sz:60px;--art:32px}
 #game>aside{max-width:calc(var(--sz)*3 + 15px);gap:6px}
 #game #leftHUD{gap:6px}
 #game #tips{display:none}
 #game>footer{bottom:max(18px,env(safe-area-inset-bottom));gap:8px}
 #game #leftHUD button.stamp,#game>aside button.stamp,#game:not(.fishing) .islandDock button.stamp{font-size:11px}
}
@media(max-width:675px){
 #game:not(.fishing) .islandDock{grid-template-columns:repeat(3,var(--sz));gap:7px;padding:7px 9px 9px}
 #game>aside{max-width:calc(var(--sz)*2 + 8px)}
 #game #leftHUD{top:calc(var(--top) + 49px)}
 #game>header{gap:4px;max-width:58vw;padding:4px 8px}
 #game header #score{font-size:11px}
 #game header #place{font-size:14px}
 #game header .stamp:before{--art:22px}
 #game #note{bottom:34%;max-width:84%;font-size:13px;padding:8px 14px}
 #game .fieldActions button{font-size:12px;padding:7px 11px}
}
@media(max-width:360px),(max-height:560px){
 #game{--edge:9px;--sz:56px;--art:29px}
 #game #pad{width:84px;height:84px;bottom:25px}
 #pad:before,#pad:after{box-shadow:0 32px #fff6d2,0 -32px #fff6d2}
 #game #note{bottom:37%}
 #game header #score:before{display:none}
}
@media(max-height:530px){
 #game{--top:7px;--art:24px}
 #game>header{padding:2px 8px}
 #game header .stamp:before{--art:21px}
 #game #leftHUD{top:calc(var(--top) + 39px);gap:5px;grid-template-columns:repeat(4,max-content)}
 #game #leftHUD #crew.stamp{grid-row:auto}
 #game #leftHUD #crew.stamp:before{width:16px;height:16px}
 #game:not(.fishing) .islandDock #fish.stamp{font-size:10px}
 #game #leftHUD :is(#linkState,#saveState){padding:2px 9px;font-size:11px}
 #game>footer{bottom:10px}
 #game #note{bottom:41%;font-size:12px;padding:6px 10px}
 #game #pad{width:77px;height:77px;bottom:12px}
 #game:not(.fishing) .islandDock{grid-template-columns:repeat(6,var(--sz));gap:5px;padding:4px 6px 7px}
 #game>aside{max-width:184px}
 #game .fieldActions button{padding:5px 10px;font-size:12px}
 #game #leftHUD{max-width:50vw}
}
@media(max-height:530px) and (max-width:548px){
 #game #leftHUD{grid-template-columns:repeat(2,max-content)}
 #game:not(.fishing) .islandDock{grid-template-columns:repeat(3,var(--sz))}
}
/* Scene overlays must leave the player, room and preview furniture visible. */
dialog:where(:not(.cottage,#retreat,#roomDecor,#villageEditor,#bottaVisit,#islandTale))::backdrop{background:#142e33a1;backdrop-filter:blur(3px)}
#chatPanel,#playMenu{background:#fff6df;color:#653f2c;border:3px solid #fffcf1;box-shadow:0 6px #d3aa75,0 12px 32px #2815064d}
#chatPanel ol{background:repeating-linear-gradient(#f8edce 0 24px,#ebdbb9 24px 25px);border-radius:17px;padding:12px}
#chatPanel b,#playMenu b{color:#895433;font-size:19px}
#playMenu{border-radius:31px 26px 32px 29px;width:min(398px,94vw);padding:18px 16px;overscroll-behavior:contain}
#playMenu section{gap:7px}
#playMenu section button{border-radius:16px;border:1px solid #bb844d29;box-shadow:0 3px #a87a4642}
#playMenu #visitBarbecue{grid-column:span 6;background:#ac452b;color:#fff7d7}
#playMenu>button,#chatPanel>div button{box-shadow:none;background:#efdfbd;color:#5d4028;padding:8px 19px}
/* Explicit view mode: walking controls, contextual actions and status are
   never removed. Secondary menus remain available through the same toggle. */
#game #leftHUD #scenicHud{grid-column:1/-1;min-width:90px;min-height:44px;border:2px solid #fffdef;border-radius:18px;background:#e0f1c9;color:#355b3a;box-shadow:0 3px #a5b88e;padding:8px 11px;white-space:nowrap;font-size:12px}
#game #leftHUD #scenicHud:focus-visible{outline:3px solid #d96f42;outline-offset:2px}
#game.scenicHud #leftHUD #scenicHud{background:#fff5d9;color:#5d4938}
#game.scenicHud>aside,#game.scenicHud #leftHUD :is(#residents,#quests,#crew,#openPost){display:none!important}
#game.scenicHud #leftHUD{grid-template-columns:max-content}
#game.scenicHud #leftHUD #chatToggle{grid-column:1/-1}
`
