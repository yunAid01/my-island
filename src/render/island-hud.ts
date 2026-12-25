import {stickerArt} from './island-stickers.ts'
import {hudTray} from './hud-tray.ts'
import {decorateStamp,photoBackground} from './collectible-photo.ts'
const stamp=(paths:string)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" stroke="#5d4233" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">'+paths+'</svg>'
export const hudArt:Record<string,string>={
 ...stickerArt,
 openPost:stamp('<g transform="rotate(-9 24 24)"><rect x="4" y="10" width="40" height="29" rx="5" fill="#ffda8f"/><path fill="#fff2cb" d="m6 37 17-15 19 15M6 12l18 16 18-16" /><path d="M24 34C7 23 20 17 24 22c6-5 16 2 0 12Z" fill="#f77466"/></g>'),
 openIsleMap:stamp('<path d="m3 39 8-21 10 3 12-3 12 21-13 3-13-3-15 3Z" fill="#a8e7d0"/><path d="m11 20-3 18 11-3 15 3 6-2" fill="none" stroke="#fff7c5"/><path d="M24 33C8 18 11 4 24 4s16 14 0 29Z" fill="#ef6857"/><circle cx="24" cy="15" r="5" fill="#fff8cb"/>'),
 portGuide:stamp('<circle cx="24" cy="9" r="6" fill="#ffc861"/><path d="M21 15v19q-8-1-10-7l4-1-10-5-1 11 3-2q6 11 17 14 11-3 17-14l3 2-1-11-10 5 4 1q-2 6-10 7V15Z" fill="#62bbcb"/><rect x="13" y="15" width="22" height="6" rx="3" fill="#ffb155"/>'),
 quests:stickerArt.help!,crew:stickerArt.friends!,
 graphicsQuality:stamp('<path d="M4 24Q24 2 44 24Q24 46 4 24Z" fill="#fff5d8"/><circle cx="24" cy="24" r="10" fill="#419ec2"/><circle cx="24" cy="24" r="4.5" fill="#34413f"/><circle cx="20.5" cy="20" r="3" fill="#fff" stroke="none"/><path d="M10 8l3 5M24 4v5M38 8l-3 5" fill="none" stroke="#ea913d"/>')
}
export function islandHud(){
 const style=document.createElement('style')
 style.textContent=paper
 document.head.append(style)
 const game=document.getElementById('game'),left=document.getElementById('leftHUD')
 let tray:ReturnType<typeof hudTray>|undefined
 if(game&&left&&!document.getElementById('scenicHud')){
  const toggle=document.createElement('button')
  toggle.type='button'
  toggle.id='scenicHud'
  toggle.textContent='산책 시야'
  toggle.setAttribute('aria-pressed','false')
  toggle.setAttribute('aria-label','산책 시야로 전환 · 메뉴 버튼 접기')
  toggle.onclick=()=>{
   const compact=game.classList.toggle('scenicHud')
   tray?.scenic(compact)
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
  decorateStamp(el,id);el.classList.add('stamp')
 }
 if(game?.querySelector?.('.islandDock')&&!document.getElementById('hudTray'))tray=hudTray()
}
const paper=`
#game{--edge:clamp(12px,2.35vw,40px);--top:max(env(safe-area-inset-top),clamp(12px,3.1vh,30px));--cocoa:#5f4636;--cream:#fffbea;--shade:0 3px 0 #cfb58ee0,0 6px 13px #3a2a182e;--sz:64px;--art:38px}
#game button,#game header,#note{font-family:ui-rounded,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;letter-spacing:-.04em;font-weight:800}
#game .stamp:before{content:"";display:block;width:var(--art);height:var(--art);background:var(--stamp) center/contain no-repeat;margin:0 auto;padding:0}
#game .stamp.photoStamp:before{background:${photoBackground}}#game>header{left:var(--edge);top:var(--top);background:var(--cream);box-shadow:var(--shade);padding:5px 15px 6px 9px;border-radius:14px;gap:9px;max-width:50%}
#game header .stamp{display:flex;align-items:center;gap:4px;color:#7a5b43;white-space:nowrap;letter-spacing:-.05em}
#game header #place{font-size:16px;color:#1c6a58}
#game header #score{border-left:2px dotted #dabc90;font-size:13px;padding-left:7px}
#game header .stamp:before{--art:26px}
#game #leftHUD{left:var(--edge);top:calc(var(--top) + 50px);gap:7px;max-width:45vw;grid-template-columns:max-content;align-items:start;pointer-events:none}
#game #leftHUD>div{display:contents}
#game #leftHUD button{pointer-events:auto}
#game #leftHUD :is(#linkState,#saveState){max-width:min(230px,43vw);line-height:1.35;font-size:12px;overflow-wrap:anywhere;padding:6px 11px;box-shadow:0 2px 3px #3f290b30}
#game #leftHUD #saveState[data-status=saved]{background:#254838ce;font-size:11px}
/* A round face with its name beneath: the art is what you recognise first. */
#game #leftHUD #chatToggle,#game #hudTray button.stamp,#game .islandDock button{
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
 width:var(--sz);min-width:0;height:calc(var(--art) + 28px);padding:4px 0 5px;font-size:12px;line-height:1.15;color:var(--cocoa);
 background:var(--cream);box-shadow:var(--shade);border-radius:13px;white-space:nowrap;letter-spacing:-.055em
}
#game #leftHUD #chatToggle{--sz:56px;--art:30px;font-size:11px}
#game #hudMore svg{width:var(--art);height:var(--art);display:block}
#game #hudMore[aria-expanded=true]{background:#ffe3a1}
#game>footer{right:var(--edge);bottom:max(30px,4vh,env(safe-area-inset-bottom));max-width:none;gap:11px;pointer-events:none}
#game>footer :is(button,#hudTray){pointer-events:auto}
#game:not(.fishing) .islandDock{display:grid;width:auto;grid-template-columns:repeat(3,var(--sz));gap:9px;padding:0;background:none}
#game:is(.walking,.indoors) .islandDock{display:none}
/* Some buttons bow out: no swapping when someone else plays the partner. */
#game #hudTray :is(button[hidden],#switch.stamp:is(.solo *,.online *)){display:none}
#game #hudTray{display:none;grid-template-columns:repeat(4,72px);gap:4px;padding:12px 13px 13px;border-radius:20px;background:#fff8e3f7;box-shadow:0 3px 0 #d8c096,0 12px 34px #2b20123d}
#game.trayOpen:not(.walking,.indoors,.working,.fishing) #hudTray{display:grid}
#game #hudTray>b{grid-column:1/2;white-space:nowrap;align-self:center;padding-left:7px;color:#1c6a58;font-size:16px;letter-spacing:-.05em}
#game #menuSound{grid-column:2/3}
#game #pinTray{grid-column:3/5}
#game :is(#pinTray,#menuSound){justify-self:end;align-self:center;border-radius:13px;white-space:nowrap;padding:6px 13px;min-height:32px;font-size:12px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138}
#game :is(#pinTray,#menuSound)[aria-pressed=true]{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#game>footer>#hudTray button.stamp{width:72px;height:66px;background:none;box-shadow:none;border-radius:13px;--art:36px}
#game>footer>#hudTray button.stamp:is(:hover,:focus-visible){background:#ffecc0}
#game #hudTray #crew.stamp{white-space:normal;font-size:11px;overflow:hidden}
/* While fishing the drawer is only the reel button. */
#game.fishing #hudTray{display:block;padding:0;background:none;box-shadow:none}
#game.fishing #hudTray>:not(#fish){display:none}
#game.fishing>footer>#hudTray #fish.stamp{display:block;width:auto;height:auto;background:var(--cream);box-shadow:var(--shade);padding:10px 20px;font-size:14px}
#game.fishing .islandDock{display:none}
#game:is(.walking,.working,.indoors,.fishing) #quests{display:none}
#game #pad{left:var(--edge);bottom:max(30px,5vh);background:#3a2a181f;box-shadow:inset 0 0 0 2px #fffbe2a6}
#pad:before,#pad:after{content:"";position:absolute;width:6px;height:6px;border-radius:5px;background:#fffae3;box-shadow:0 41px #fff6d2,0 -41px #fff6d2}
#pad:after{transform:rotate(90deg)}
#game #knob{z-index:1;background:radial-gradient(circle at 47% 38%,#fffdf0 40%,#ffeec6 82%);box-shadow:0 2px #c9a273,0 5px 10px #3a2a1840}
#game #note{background:#fffbeaf5;text-align:center;color:#5f402d;box-shadow:var(--shade);padding:11px 20px;border-radius:16px;bottom:24%;word-break:keep-all;line-height:1.55;pointer-events:none}
#game #tips{bottom:8px;letter-spacing:.005em;font-size:12px;text-shadow:0 1px 4px #382907,0 0 3px #382907;animation:tipsRest 1.2s 16s both}
#game.trayOpen #tips{animation:none}
@keyframes tipsRest{to{opacity:0;visibility:hidden}}
#game .fieldActions .stamp:before,#game.fishing #fish.stamp:before{display:inline-block;width:23px;height:23px;vertical-align:middle;margin-right:6px}
#game .fieldActions button{padding:10px 16px;box-shadow:var(--shade);line-height:1.28;border-radius:13px}
#game:not(.indoors) #use{background:#ffdb81;color:#583a21}
/* With a keyboard the stick is a spare: quiet until the pointer needs it. */
@media(hover:hover) and (pointer:fine){
 #game #pad{opacity:.34;transition:opacity .2s}
 #game #pad:is(:hover,:active){opacity:1}
}
@media (hover:hover) and (prefers-reduced-motion:no-preference){
 #game button.stamp:before,#hudMore svg{transition:transform .16s}
 #game button.stamp:is(:hover,:focus-visible):before,#hudMore:hover svg{transform:translateY(-2px) scale(1.1)}
}
@media(prefers-reduced-motion:no-preference){
 #game.trayOpen #hudTray{animation:trayUp .17s ease-out}
 @keyframes trayUp{from{opacity:0;transform:translateY(10px) scale(.97)}}
}
@media(max-width:870px),(max-height:570px){
 #game{--sz:58px;--art:33px}
 #game #tips{display:none}
 #game>footer{bottom:max(18px,env(safe-area-inset-bottom));gap:8px}
}
@media(max-width:675px){
 #game.trayOpen :is(#note,#handTools){visibility:hidden}
 #game #hudTray{grid-template-columns:repeat(4,67px);padding:10px}
 /* A pinned menu must never sit on the stick. */
 #game.trayOpen #pad{z-index:3}
 #game>footer>#hudTray button.stamp{width:67px;height:62px;--art:33px;font-size:11px}
 #game #leftHUD{top:calc(var(--top) + 45px)}
 #game>header{gap:4px;max-width:58vw;padding:4px 11px 5px 8px}
 #game header #score{font-size:11px}
 #game header #place{font-size:14px}
 #game header .stamp:before{--art:22px}
 #game #note{bottom:34%;max-width:84%;font-size:13px;padding:8px 14px}
 #game .fieldActions button{font-size:13px;padding:9px 13px}
}
@media(max-width:360px),(max-height:560px){
 #game{--edge:9px;--sz:54px;--art:29px}
 #game #pad{width:84px;height:84px;bottom:25px}
 #pad:before,#pad:after{box-shadow:0 32px #fff6d2,0 -32px #fff6d2}
 #game #note{bottom:37%}
 #game header #score:before{display:none}
 #game #hudTray{grid-template-columns:repeat(4,61px);padding:8px}
 #game>footer>#hudTray button.stamp{width:61px}
}
@media(max-height:530px){
 #game{--top:7px;--art:24px}
 #game>header{padding:2px 10px}
 #game header .stamp:before{--art:21px}
 #game #leftHUD{top:calc(var(--top) + 37px);gap:5px}
 #game #leftHUD :is(#linkState,#saveState){padding:2px 9px;font-size:11px}
 #game #leftHUD #chatToggle{--art:20px}
 #game>footer{bottom:10px}
 #game #note{bottom:41%;font-size:12px;padding:6px 10px}
 #game #pad{width:77px;height:77px;bottom:12px}
 #game .fieldActions button{padding:6px 11px;font-size:12px}
 #game #hudTray{grid-template-columns:repeat(8,57px);gap:2px;padding:5px 8px}
 #game>footer>#hudTray button.stamp{width:57px;height:48px;--art:24px;font-size:10px}
 #game #hudTray>b{grid-column:1/4;font-size:13px}
 #game #menuSound{grid-column:4/6}
 #game #pinTray{grid-column:6/9}
 #game :is(#pinTray,#menuSound){min-height:26px;padding:3px 10px}
}
@media(max-height:530px) and (max-width:548px){
 #game #hudTray{grid-template-columns:repeat(5,57px)}
 #game #hudTray>b{grid-column:1/2}
 #game #menuSound{grid-column:2/3;padding:3px 5px}
 #game #pinTray{grid-column:3/6}
}
/* Scene overlays must leave the player, room and preview furniture visible. */
dialog:where(:not(.cottage,#retreat,#roomDecor,#villageEditor,#bottaVisit,#islandTale))::backdrop{background:#4a2f1f7a}
#chatPanel,#playMenu{background:#fff6df;color:#653f2c;border:3px solid #fffcf1;box-shadow:0 6px #d3aa75,0 12px 32px #2815064d}
#chatPanel ol{background:repeating-linear-gradient(#f8edce 0 24px,#ebdbb9 24px 25px);border-radius:17px;padding:12px}
#chatPanel b,#playMenu b{color:#895433;font-size:19px}
#playMenu{border-radius:31px 26px 32px 29px;width:min(398px,94vw);padding:18px 16px;overscroll-behavior:contain}
#playMenu section{gap:7px}
#playMenu section button{border-radius:13px;border:1px solid #bb844d29;box-shadow:0 3px #a87a4642}
#playMenu #visitBarbecue{grid-column:span 6;background:#ac452b;color:#fff7d7}
#playMenu>button,#chatPanel>div button{box-shadow:none;background:#efdfbd;color:#5d4028;padding:8px 19px}
/* Explicit view mode: walking controls, contextual actions and status are
   never removed. The drawer shrinks to the button that opens it again. */
#game #hudTray #scenicHud{grid-column:1/-1;min-height:44px;border-radius:13px;background:#e0f1c9;color:#355b3a;box-shadow:none;padding:8px 11px;white-space:nowrap;font-size:13px}
#game #hudTray #scenicHud:focus-visible{outline:3px solid #d96f42;outline-offset:2px}
#game.scenicHud:not(.walking,.indoors,.working) #hudTray{display:block;padding:0;background:none;box-shadow:none}
#game.scenicHud #hudTray>:not(#scenicHud){display:none!important}
#game.scenicHud #hudTray #scenicHud{background:#fff5d9;color:#5d4938;box-shadow:var(--shade)}
#game.scenicHud>aside,#game.scenicHud #hudMore{display:none!important}
`
