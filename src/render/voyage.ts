import {approachHeight,railDistance} from '../world/rail-profile.ts'
import {alignTrain} from './lunar-train.ts'
import {setDepartureRail} from './pier.ts'
import {boarding,tripTime} from '../world/boarding.ts'
import {lean} from '../world/riding.ts'
import {mountPose} from './rider.ts'
import {passage} from '../world/passage.ts'
import {outfit} from './outfit.ts'
import {crossing} from './crossing.ts'
import {harbor,mode} from '../world/harbor.ts'
import * as T from 'three'
import {fleet} from './fleet.ts'
import {ground,landing} from '../world/journey.ts'
import type {Spot} from '../world/resume.ts'
import {names,ids,type Region} from '../world/terrain.ts'
import {islands} from '../world/islands.ts'

const el=(id:string)=>document.getElementById(id)!
export function voyage(scene:T.Scene,home:T.Scene,remote:T.Group,actors:T.Group[],target:T.Vector3,restore:()=>void,clear:()=>void,guestRow=false){
 const seated=actors.map(()=>0)
 const posture=actors.map(()=>({pitch:0,roll:0}))
 const joints=actors.map(()=>new T.Quaternion())
 const scenes=new Map<Region,ReturnType<typeof crossing>>()
 const outfits=new Map<Region,T.Group[]>()
 let view:T.Camera|null=null
 const mounts=fleet(home,scene)
 let location:Region='home',variant=0
 let start=-1,returning=false

 const curtain=el('curtain')
 let solo=-1
 function dress(id:Region){
  if(id!=='home'&&!outfits.has(id))outfits.set(id,actors.map((a,i)=>outfit(a,id,i)))
  outfits.forEach((set,k)=>set.forEach(o=>o.visible=k===id))
 }
 function walkHud(){
  const away=location!=='home'
  el('game').classList.remove('tour')
  el('game').classList.toggle('solo',solo>=0)
  el('route').hidden=true
  el('place').textContent=names[ids.indexOf(location)]!
  el('openAtlas').textContent=away?'본섬 복귀':'섬 둘러보기'
  el('mapBtn').hidden=away
  el('score').hidden=away
  restore()
 }
 function resume(spot:Spot,active:number){
  const {zone,seed,x,z,yaw}=spot
  const y=ground(zone,seed,x,z)
  if(y===null)return
  location=zone;variant=seed
  solo=zone==='home'?-1:active
  home.visible=zone==='home';remote.visible=!home.visible
  dress(zone)
  actors.forEach((actor,i)=>actor.visible=i===active)
  const player=actors[active]!
  player.position.set(x,y,z)
  player.rotation.set(0,yaw,0)
  target.copy(player.position)
  walkHud()
 }
 function fly(id:Region,seed:number,only=-1){
  if(id==='home'||start>=0)return
  returning=location!=='home'

  if(!returning||only>=0)solo=only
  el('game').classList.toggle('solo',solo>=0)
  location=id;variant=seed
  setDepartureRail(home,id)
  mounts.release(id)
  if(!scenes.has(id))scenes.set(id,crossing(scene,id))
  scenes.get(id)!.root.visible=false
  dress(id)
  actors.forEach((a,i)=>{a.visible=solo<0||solo===i;a.rotation.z=0})
  start=0
  home.visible=!returning;remote.visible=returning
  el('game').classList.add('tour')
  el('atlas').hidden=true
  el('route').textContent=islands[id].ride+'  ·  '+(returning?'꾸익 섬':names[ids.indexOf(id)])+'으로 가는 중'
  el('route').hidden=false
  restore()
 }
 const pickup=()=>returning&&start>=0?1-T.MathUtils.smootherstep(start,0,3):0
 function tick(dt:number,t:number){
  if(start<0){
   mounts.show(home.visible&&(actors.some(actor=>actor.position.z>harbor('home',0).start-29)||!el('atlas').hidden),undefined,t)
   return false
  }
  start+=dt
  const seconds=tripTime(start,returning),approach=pickup()
  const f=passage(seconds),u=Math.min(1,start/20)
  const away=returning?!f.arrival:f.arrival
  home.visible=!away&&!f.crossing
  remote.visible=away&&!f.crossing
  mounts.show(home.visible,location,t)
  const stage=scenes.get(location)!
  stage.root.visible=f.crossing
  view=null
  const mount=mounts.get(location)!
  const dest=away?location:'home'
  const port=harbor(dest,variant)
  const route=mode(location)
  const v=boarding(seconds,0).travel
  const pos=mount.root.position
  mount.root.visible=true
  const rail=route==='rail'
  const fly=route==='fly',dive=route==='dive'
  const surface=(away&&dive?port.y+.68:-1.73)+.068*Math.sin(t*5)
  const depth=dive?(away?-4.3:3.4)*T.MathUtils.smoothstep(v,.36,.88):0
  pos.set(port.x+Math.sin(u*2*Math.PI)*2.8*v,
   fly?port.y+.32+v*11:T.MathUtils.lerp(port.y-.23,surface-depth,v),
   port.end+1.65+v*(fly?7:16))
  if(rail){
   const along=(f.arrival?-1:1)*v*13.5
   pos.set(port.x+along,port.y+1.11,port.end+1.65)
   mount.root.userData.travelDistance=railDistance(f.crossing?f.distance:along,f.crossing,f.arrival)
  }
  curtain.style.background=dive?'#124469':'#f4fbff'
  mount.root.rotation.y=(u<.5?-1:1)*1.36*v
  mount.root.rotation.z=(fly?.21:dive?-.13:.025)*Math.sin(Math.PI*v)*(f.arrival?-1:1)
  mount.root.rotation.x=0
  if(rail)mount.root.rotation.set(0,0,0)
  if(approach>0){
   pos.x-=13.5*approach
   if(rail)mount.root.userData.travelDistance=railDistance(-13.5*approach,false,false)
   else{
    pos.z+=8*approach*approach
    pos.y+=fly?7*approach:dive?-2.6*approach:approach*(surface-port.y+.23)
    mount.root.rotation.y=Math.atan2(16*approach,13.5)
    mount.root.rotation.z=fly?-.24*Math.sin(approach*Math.PI):0
   }
  }
  if(rail&&!f.crossing)alignTrain(mount.root,approachHeight,pos.x-port.x,port.y)
  if(f.crossing)view=stage.draw(f,seconds,mount.root,returning,solo)
  mount.flap(t)
  const stageName=approach>0?'부두로 오는 중':returning&&start<4.32?'탑승 중':f.crossing?(rail?'별빛 선로 위':location==='desert'?'모래 능선 위':location==='ice'?'빙벽을 따라':location==='squirrel'?'단풍 숲 위':location==='lava'?'분화구를 지나':dive?'해류를 따라':fly?'구름 사이로':'파도를 따라'):f.arrival?'부두에 도착하는 중':'부두에서 출발'
  const line=islands[location as keyof typeof islands].ride+'  ·  '+stageName+'  ·  '+Math.ceil(20*(1-u))+'초'
  if(el('route').textContent!==line)el('route').textContent=line
  el('route').style.setProperty('--progress',100*u+'%')
  actors.forEach((actor,i)=>{
   if(solo>=0&&i!==solo)return
   const e=mount.root.rotation
   const body=lean(posture[i]!,{yaw:e.y,pitch:e.z,bank:-e.x},dt)
   posture[i]=body
   joints[i]=mountPose(actor,mount.root,location,i,body)
   const f=boarding(seconds,i)
   seated[i]=f.sit
   if(f.sit<1){
    const dock=landing(dest,variant,guestRow)[1-i]!
    const from=new T.Vector3(dock.x,dock.y,dock.z)
    actor.position.lerp(from,1-f.sit)
    actor.position.y+=f.lift
    actor.quaternion.slerp(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),start<10?0:Math.PI),1-f.sit)
   }
  })
  target.copy(pos);target.y+=.86
  if(approach>0)target.lerp(new T.Vector3(port.x,port.y+1,port.end),.5)
  curtain.style.opacity=String(f.fade)
  if(f.done){
   start=-1
   setDepartureRail(home)
   if(returning)mounts.park(location)
   else mount.root.visible=false
   const pair=landing(dest,variant,guestRow)
   actors.forEach((actor,i)=>{
    if(solo>=0&&i!==solo){actor.visible=returning;return}
    const p=pair[1-i]!
    actor.rotation.set(0,Math.PI,0)
    actor.position.set(p.x,p.y,p.z)
   })
   target.copy(actors[Math.max(0,solo)]!.position)
   if(returning){solo=-1;dress('home');clear();location='home';variant=0}
   walkHud()
  }
  return true
 }
 return {resume,solo:()=>solo,pickup,fly,tick,seated,joints,view:()=>view,progress:()=>start/20,where:()=>location,seed:()=>variant,busy:()=>start>=0}
}
