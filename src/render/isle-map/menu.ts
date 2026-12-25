import {islandPaths} from '../../world/island-paths.ts'
import {samePlace} from '../../world/pair.ts'
import {ground} from '../../world/journey.ts'
import {dot,inks,namesOf,projection,title,type Options} from './shared.ts'
import {paper} from './background.ts'
import {compactMapMarkers,drawCompactGuides,guideGlow,expeditionGuides,groupGuides,mainHomeGuide,type Guide} from './guides.ts'
import {locatePartner,pocketMap} from './live-map.ts'
import {mapMarkup} from './menu-style.ts'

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
 let lastCrew=''
 const tag=(role:number,where:string)=>'<span style="color:'+inks[role]+'">● '+namesOf[role]+where+'</span>'
 const close=()=>panel.close()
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
  const role=ctx.role??slot,other=role^1
  if(id!=='home')town=false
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
   if(ctx.walk)for(const group of groupGuides(map.guides)){
    const groupNode=document.createElement('div')
    groupNode.className='mapGroup';groupNode.style.setProperty('--ink',group.ink)
    const heading=document.createElement('h3');heading.textContent=group.name
    const list=document.createElement('div');list.className='mapPlaces'
    for(const {guide,number} of group.guides){
     const {label,key,goal}=guide
     const button=document.createElement('button')
     const badge=document.createElement('span'),text=document.createElement('span')
     badge.textContent=String(number);text.textContent=label
     button.type='button';button.append(badge,text);button.dataset.walk=key;button.dataset.mapHighlight='false'
     button.title=label+' 걸어가기'
     button.onpointerenter=e=>{if(e.pointerType!=='touch')pointerGuide(guide)}
     button.onpointerleave=()=>{if(hover===guide)pointerGuide()}
     button.onfocus=()=>{if(button.matches(':focus-visible'))focusGuide(guide)}
     button.onblur=()=>{if(focused===guide)focusGuide()}
     button.onclick=()=>{
      if(!panel.open||id!==ctx.region()||seed!==ctx.seed())return
      close()
      ctx.walk?.(goal.x,goal.z,()=>{if(key==='fir')ctx.viewFir?.()})
     }
     list.append(button)
    }
    groupNode.append(heading,list);routes.append(groupNode)
   }
   selectGuide(map.guides.find(g=>g.key===previous))
  }
  const me=ctx.players[slot]!.root.position
  const buddy=locatePartner(ctx.players[1-slot]!.root,id,seed,ctx.peer)
  const p=buddy.point,{x,z}=projection(id,town)
  const name=namesOf[other]??"친구"
  if(!p)focus=false
  c.drawImage(map.sheet,0,0,360,360)
  const a=x(me.x),b=z(me.z)
  const extras=(ctx.others?.()??[]).filter(r=>r.role!==role&&r.role!==other).sort((a,b)=>a.role-b.role)
  const pins=[{role,u:a,v:b}]
  if(p)pins.push({role:other,u:x(p.x),v:z(p.z)})
  const list=extras.map(r=>{
   if(samePlace(r,id,seed)){
    pins.push({role:r.role,u:x(r.x),v:z(r.z)})
    return tag(r.role,' · '+Math.round(Math.hypot(r.x-me.x,r.z-me.z))+' m')
   }
   const where=r.zone==='room'?'집 안':r.zone==='travel'?'항해 중':r.zone===id?'이전 항로':title(r.zone)
   return tag(r.role,' · '+where)
  }).join('')
  if(list!==lastCrew){crew.innerHTML=list;lastCrew=list}
  let message=buddy.status
  if(p){
   const u=x(p.x),v=z(p.z),distance=Math.hypot(p.x-me.x,p.z-me.z)
   const dir=['동','남동','남','남서','서','북서','북','북동'][(Math.round(Math.atan2(v-b,u-a)*4/Math.PI)+8)%8]!
   message=distance<3?'바로 옆에 있어요':dir+'쪽 · 직선거리 '+Math.round(distance)+' m'
   if(focus){
    c.strokeStyle='#fffbea';c.lineWidth=3;c.setLineDash([3,4])
    c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke();c.setLineDash([])
    c.strokeStyle=inks[other]!
    c.beginPath();c.arc(u,v,15,0,Math.PI*2);c.stroke()
   }
  }
  // Preview the same paved branch that the automatic walk will follow.
  const preview=hover??focused??selected
  if(preview&&id!=='home'){
   const path=islandPaths(id,seed).follow(me,preview.goal,(x,z)=>ground(id,seed,x,z)!==null)
   if(path.length){
    c.save();c.beginPath();c.moveTo(a,b)
    let meters=0,previous=me
    for(const point of path){
     meters+=Math.hypot(point.x-previous.x,point.z-previous.z)
     c.lineTo(x(point.x),z(point.z));previous=point
    }
    c.lineJoin='round';c.lineCap='round'
    c.lineWidth=5;c.strokeStyle='#fff9e6';c.stroke()
    c.strokeStyle=preview.ink;c.lineWidth=3;c.stroke()
    c.setLineDash([1,6]);c.strokeStyle='#ffefbe';c.lineWidth=1.6;c.stroke()
    c.restore()
    message=preview.label+'까지 산책길로 약 '+Math.round(meters)+' m'
   }
  }
  for(let i=pins.length-1;i>=0;i--){
   const pin=pins[i]!
   const crowded=pins.some((m,j)=>j<i&&Math.hypot(m.u-pin.u,m.v-pin.v)<15)
   const r=i===0?4.5:crowded?5+i*2.5:6
   dot(c,pin.u,pin.v,r+1.6,'#fffbe7')
   dot(c,pin.u,pin.v,r,inks[pin.role]!)
  }
  drawCompactGuides(c,badges,preview,syncGlow(preview))
  find.disabled=!p
  const text=focus?'전체 보기':name+' 찾기'
  if(find.textContent!==text)find.textContent=text
  find.setAttribute('aria-pressed',String(focus))
  if(status.value!==message)status.value=message
 }
 find.onclick=()=>{focus=!focus;if(focus)town=false;paint()}
 panel.onclose=()=>{if(!panel.open){clearInterval(timer);ctx.reset()}}
 function show(){
  if(panel.open)return
  clearInterval(timer)
  ctx.reset()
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
