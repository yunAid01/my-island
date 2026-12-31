import {title,type Options} from './shared.ts'
import {paper} from './background.ts'
import {compactMapMarkers,guideGlow,expeditionGuides,mainHomeGuide,type Guide} from './guides.ts'
import {pocketMap} from './live-map.ts'
import {mapMarkup} from './menu-style.ts'
import {mapOverlay,tag} from './menu-overlay.ts'
import {renderGuideList} from './menu-list.ts'
import {isleTrips} from './trips.ts'

export function isleMap(ctx:Options){
 const panel=document.createElement('dialog')
 panel.id='isleMap'
 panel.setAttribute('aria-labelledby','isleTitle')
 panel.innerHTML=mapMarkup
 document.body.append(panel)
 const canvas=panel.querySelector('canvas')!,c=canvas.getContext('2d')!
 const scaleButton=panel.querySelector<HTMLButtonElement>('#isleScale')!
 let town=false,homes=false
 scaleButton.onclick=()=>{
  if(ctx.region()==='home')town=!town
  else homes=!homes
  paint()
 }
 const find=panel.querySelector<HTMLButtonElement>('#isleFind')!
 const status=panel.querySelector('output')!
 const crew=panel.querySelector<HTMLElement>('#isleCrew')!
 const drawOverlay=mapOverlay(ctx,c,crew,find,status)
 const close=()=>panel.close()
 const trips=isleTrips(panel.querySelector<HTMLElement>('#isleTrips')!,close,ctx.depart)
 const calendarButton=panel.querySelector<HTMLButtonElement>('#isleCalendar')!
 calendarButton.hidden=!ctx.calendar
 calendarButton.onclick=()=>{close();ctx.calendar?.()}
 panel.querySelector<HTMLButtonElement>('#isleClose')!.onclick=close
 const routes=panel.querySelector('nav')!
 let timer=0,focus=false,key='',map:ReturnType<typeof paper>
 let badges:ReturnType<typeof compactMapMarkers>=[]
 let selected:Guide|undefined
 let hover:Guide|undefined,focused:Guide|undefined
 let activeHighlight:Guide['key']|undefined,glowStart=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const picked=panel.querySelector<HTMLElement>('#islePicked')!
 const pickedIcon=picked.querySelector('strong')!,pickedText=picked.querySelector('span')!,pickedWalk=picked.querySelector('button')!
 function badgeAt(e:MouseEvent){
  const r=canvas.getBoundingClientRect(),u=360*(e.clientX-r.left)/r.width,v=360*(e.clientY-r.top)/r.height
  return badges.map(b=>({b,d:Math.hypot(u-b.u,v-b.v)})).filter(v=>v.d<=12).sort((a,b)=>a.d-b.d)[0]?.b
 }
 function selectGuide(guide?:Guide){
  selected=guide
  const marker=badges.find(b=>b.guide.key===guide?.key)
  pickedIcon.hidden=!marker
  pickedWalk.disabled=!guide
  pickedText.textContent=guide?.label??'지도 번호를 누르면 장소를 확인할 수 있어요.'
  if(marker){pickedIcon.textContent=String(marker.number);picked.style.setProperty('--ink',marker.ink)}
  for(const button of routes.querySelectorAll<HTMLButtonElement>('[data-walk]'))button.setAttribute('aria-current',String(button.dataset.walk===guide?.key))
 }
 function syncGlow(preview:Guide|undefined){
  const now=performance.now()
  if(preview?.key!==activeHighlight){
   activeHighlight=preview?.key
   glowStart=now
   canvas.dataset.highlight=activeHighlight??''
   for(const button of routes.querySelectorAll<HTMLButtonElement>('[data-walk]'))
    button.dataset.mapHighlight=String(button.dataset.walk===activeHighlight)
  }
  const pulse=guideGlow(now-glowStart,!!(hover??focused)&&!reduced.matches)
  panel.style.setProperty('--map-glow',pulse.toFixed(3))
  return pulse
 }
 function pointerGuide(guide?:Guide){
  if(hover===guide)return
  hover=guide;paint()
 }
 function focusGuide(guide?:Guide){
  if(focused===guide)return
  focused=guide;paint()
 }
 pickedWalk.onclick=()=>{if(selected)routes.querySelector<HTMLButtonElement>('[data-walk="'+selected.key+'"]')?.click()}
 canvas.onclick=e=>{
  if(!ctx.walk)return
  const badge=badgeAt(e)
  selectGuide(badge?.guide)
  paint()
 }
 canvas.onpointermove=e=>{
  if(e.pointerType==='touch')return
  pointerGuide(ctx.walk?badgeAt(e)?.guide:undefined)
  canvas.style.cursor=hover?'pointer':'default'
 }
 canvas.onpointerleave=()=>pointerGuide()
 c.scale(2,2)
 function paint(){
  if(!panel.open)return
  const id=ctx.region(),seed=ctx.seed(),slot=ctx.active()
  const role=ctx.role??slot
  if(id!=='home')town=false
  trips.show(id==='home')
  const layer=id+'/'+seed+'/'+town+'/'+role
  const next=layer+'/'+homes
  if(key!==next){
   hover=focused=undefined;activeHighlight=undefined;canvas.dataset.highlight=''
   if(!key.startsWith(layer+'/')){
    map=paper(id,seed,town)
    if(id==='home')map.guides.push(mainHomeGuide(role))
   }
   if(id!=='home')map.guides=expeditionGuides(id,seed,homes)
   routes.classList.toggle('trails',id!=='home')
   scaleButton.textContent=id==='home'?town?'섬 전체':'마을 확대':homes?'시설 보기':'주민 집 보기'
   key=next
   panel.querySelector('h2')!.textContent=town?'마을 지도':title(id)+' 지도'
   routes.replaceChildren()
   badges=compactMapMarkers(id,map.guides,town)
   const previous=selected?.key
   renderGuideList(ctx,panel,routes,id,seed,map.guides,close,pointerGuide,g=>{if(hover===g)pointerGuide()},focusGuide,g=>{if(focused===g)focusGuide()})
   selectGuide(map.guides.find(g=>g.key===previous))
  }
  focus=drawOverlay(map.sheet,id,seed,slot,role,town,focus,badges,hover??focused??selected,syncGlow)
 }
 find.onclick=()=>{focus=!focus;if(focus)town=false;paint()}
 panel.onclose=()=>{if(!panel.open){clearInterval(timer);ctx.reset()}}
 function show(){
  if(panel.open)return
  clearInterval(timer)
  ctx.reset()
  trips.reset()
  focus=false;homes=false;hover=focused=undefined;activeHighlight=undefined
  canvas.dataset.highlight=''
  for(const b of routes.querySelectorAll<HTMLButtonElement>('[data-walk]'))b.dataset.mapHighlight='false'
  selectGuide()
  const here=ctx.players[ctx.active()]!.root.position
  town=ctx.region()==='home'&&Math.max(Math.abs(here.x),Math.abs(here.z))<41
  const role=ctx.role??ctx.active()
  panel.querySelector('p')!.innerHTML=tag(role,' (나)')+'<br>'+tag(role^1,'')
  panel.showModal()
  paint()
  timer=window.setInterval(paint,160)
 }
 const tick=pocketMap(ctx,show)
 return {show,opened:()=>panel.open,tick}
}
