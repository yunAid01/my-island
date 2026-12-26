// One portable set of player menus. Never forward a scenery/interaction
// action to the hidden home scene while the player is on a different map.
type Options={walking:()=>boolean,bag:()=>void,quests:()=>void,calendar:()=>void,friends?:()=>void,quality:()=>void,chat:()=>void}
const css=`
#travelMenus{width:min(390px,94vw);box-sizing:border-box;max-height:90dvh;overflow:auto;padding:16px;border:3px solid #fffcef;border-radius:25px;background:#fff5db;color:#68432f;box-shadow:0 5px #d3aa75,0 10px 24px #2348424f}
#travelMenus h2{margin:0 0 4px;font-size:20px;color:#326c60}
#travelMenus p{margin:0 0 12px;line-height:1.5;font-size:13px;word-break:keep-all}
#travelMenus .travel-links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#travelMenus button{font:800 15px ui-rounded,system-ui,sans-serif;min-height:44px;padding:8px 10px;border:1px solid #e5cc9d;border-radius:14px;background:#f7e8c6;color:#61462e;box-shadow:0 3px #dfbf8e}
#travelMenus button:first-child{background:#f8ddc4}
#travelMenus button:focus-visible{outline:3px solid #efa957;outline-offset:2px}
#travelMenus .close-travel{width:100%;margin-top:12px;background:#fffaf0}
#funfair .bar .travel-actions,#futureCity .citybar .travel-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;align-items:start;gap:4px;pointer-events:none;max-width:56vw}
#funfair .bar .travel-actions button,#futureCity .citybar .travel-actions button{pointer-events:auto;font-size:13px;min-height:44px;padding:7px 10px;white-space:nowrap}
#futureCity .citybar output{min-width:0;max-width:50vw;overflow-wrap:anywhere}
#funfair .bar .travel-actions [data-travel-menu],#futureCity .citybar .travel-actions [data-travel-menu]{color:#31594d;background:#fff5dc}
#funfair .bar .travel-actions button:disabled,#futureCity .citybar .travel-actions button:disabled{opacity:.6}
@media(max-width:460px){#funfair .bar .travel-actions button,#futureCity .citybar .travel-actions button{font-size:11px;min-height:44px;padding:6px 8px}#funfair .pass svg{width:25px}#funfair .pass{gap:4px;padding-inline:7px}}
`
export function travelMenu(ctx:Options){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const panel=document.createElement('dialog');panel.id='travelMenus';panel.setAttribute('aria-labelledby','travelMenuTitle')
 panel.innerHTML='<h2 id="travelMenuTitle">여행 가방 · 메뉴</h2><p>여행지에서도 꾸익섬의 기록과 친구를 확인해요. 본섬에서 쓰는 시설·도구는 돌아와서 이용할 수 있어요.</p><div class="travel-links"></div><button type="button" class="close-travel">닫기</button>'
 const grid=panel.querySelector<HTMLElement>('.travel-links')!
 const actions=[['chat','대화',ctx.chat],['bag','가방 · 도감',ctx.bag],['quests','퀘스트 북',ctx.quests],['calendar','생활 달력',ctx.calendar],['friends','친구',ctx.friends],['quality','화질',ctx.quality]] as const
 for(const [id,name,run] of actions){
  if(!run)continue
  const button=document.createElement('button');button.type='button';button.dataset.travelAction=id;button.textContent=name
  button.onclick=()=>{panel.close();if(ctx.walking()&&!document.querySelector('dialog[open]'))run()}
  grid.append(button)
 }
 panel.querySelector<HTMLButtonElement>('.close-travel')!.onclick=()=>panel.close()
 document.body.append(panel)
 const buttons:HTMLButtonElement[]=[]
 // The city's bar comes with the city itself, later than this menu.
 const bars=[['#funfair .bar','#parkChat,.return'],['#futureCity .citybar>div','[data-city-chat],[data-city-return]']]
 function fit([barSelector,controls]:string[]){
  const bar=document.querySelector<HTMLElement>(barSelector!)
  if(!bar)return false
  const group=bar.matches('#futureCity .citybar>div')?bar:document.createElement('div')
  group.classList.add('travel-actions')
  const button=document.createElement('button');button.type='button';button.dataset.travelMenu='';button.textContent='메뉴';button.setAttribute('aria-haspopup','dialog')
  group.prepend(button)
  bar.querySelectorAll<HTMLElement>(controls!).forEach(el=>group.append(el))
  if(group!==bar)bar.append(group)
  button.onclick=()=>{if(ctx.walking()&&!document.querySelector('dialog[open]'))panel.showModal()}
  buttons.push(button)
  return true
 }
 function tick(){
  while(bars.length&&fit(bars[0]!))bars.shift()
  const walking=ctx.walking()
  const available=walking&&!document.querySelector('dialog[open]')
  for(const button of buttons)if(button.disabled===available)button.disabled=!available
  if(!walking&&panel.open)panel.close()
 }
 tick()
 return {tick}
}
