import {islandPaths} from '../../world/land/island-paths.ts'
import {samePlace} from '../../world/talk/pair.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import type {Region} from '../../world/land/terrain.ts'
import {dot,inks,namesOf,projection,title,type Options} from './shared.ts'
import {compactMapMarkers,drawCompactGuides,type Guide} from './guides.ts'
import {locatePartner} from './live-map.ts'

export const tag=(role:number,where:string)=>!namesOf[role]?'':'<span style="color:'+inks[role]+'">● '+namesOf[role]+where+'</span>'
export function mapOverlay(ctx:Options,c:CanvasRenderingContext2D,crew:HTMLElement,find:HTMLButtonElement,status:HTMLOutputElement){
 let lastCrew=''
 return function draw(sheet:HTMLCanvasElement,id:Region,seed:number,slot:number,role:number,town:boolean,focus:boolean,badges:ReturnType<typeof compactMapMarkers>,preview:Guide|undefined,syncGlow:(guide:Guide|undefined)=>number){
  const other=role^1
  const me=ctx.players[slot]!.root.position
  const buddy=ctx.hidden?.(other)?{point:undefined,status:'숨바꼭질 중'}:locatePartner(ctx.players[1-slot]!.root,id,seed,ctx.peer)
  const p=buddy.point,{x,z}=projection(id,town)
  const name=namesOf[other]??"친구"
  if(!p)focus=false
  c.drawImage(sheet,0,0,360,360)
  const a=x(me.x),b=z(me.z)
  const extras=(ctx.others?.()??[]).filter(r=>r.role!==role&&r.role!==other).sort((a,b)=>a.role-b.role)
  const pins=[{role,u:a,v:b}]
  if(p)pins.push({role:other,u:x(p.x),v:z(p.z)})
  const list=extras.map(r=>{
   if(r.game?.kind==='hide')return tag(r.role,' · 숨바꼭질 중')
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
  if(preview&&id!=='home'){
   const path=islandPaths(id,seed).follow(me,preview.goal,(x,z)=>walkingGround(id,seed,x,z)!==null)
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
  return focus
 }
}
