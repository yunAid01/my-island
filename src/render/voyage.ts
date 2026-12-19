import {lean} from '../world/riding.ts'
import {mountPose} from './rider.ts'
import {passage} from '../world/passage.ts'
import {outfit} from './outfit.ts'
import {crossing} from './crossing.ts'
import {harbor,mode} from '../world/harbor.ts'
import * as T from 'three'
import {ride} from './ride.ts'
import {landing} from '../world/journey.ts'
import {names,ids,type Region} from '../world/terrain.ts'
import {islands} from '../world/islands.ts'

const el=(id:string)=>document.getElementById(id)!
export function voyage(scene:T.Scene,home:T.Scene,remote:T.Group,actors:T.Group[],target:T.Vector3,restore:()=>void,clear:()=>void){
 const posture=actors.map(()=>({pitch:0,roll:0}))
 const joints=actors.map(()=>new T.Quaternion())
 const scenes=new Map<Region,ReturnType<typeof crossing>>()
 const outfits=new Map<Region,T.Group[]>()
 let view:T.Camera|null=null
 const mounts=new Map<Region,ReturnType<typeof ride>>()
 let location:Region='home',variant=0
 let start=-1,returning=false

 const curtain=el('curtain')
 function fly(id:Region,seed:number){
  if(id==='home'||start>=0)return
  returning=location!=='home'

  location=id;variant=seed
  if(!mounts.has(id))mounts.set(id,ride(scene,id))
  if(!scenes.has(id))scenes.set(id,crossing(scene,id))
  scenes.get(id)!.root.visible=false
  if(!outfits.has(id))outfits.set(id,actors.map((a,i)=>outfit(a,id,i)))
  outfits.forEach((set,k)=>set.forEach(o=>o.visible=k===id))
  actors.forEach(a=>{a.visible=true;a.rotation.z=0})
  start=0
  home.visible=!returning;remote.visible=returning
  el('game').classList.add('tour')
  el('atlas').hidden=true
  el('route').textContent=islands[id].ride+'  ·  '+(returning?'꾸익 섬':names[ids.indexOf(id)])+'으로 가는 중'
  el('route').hidden=false
  restore()
 }
 function tick(dt:number,t:number){
  if(start<0)return false
  start+=dt
  const f=passage(start),u=f.progress
  const away=returning?!f.arrival:f.arrival
  home.visible=!away&&!f.crossing
  remote.visible=away&&!f.crossing
  const stage=scenes.get(location)!
  stage.root.visible=f.crossing
  view=null
  const mount=mounts.get(location)!
  const dest=away?location:'home'
  const port=harbor(dest,variant)
  const route=mode(location)
  const v=f.approach
  const pos=mount.root.position
  mount.root.visible=true
  const fly=route==='fly',dive=route==='dive'
  const surface=(away&&dive?port.y+.68:-1.73)+.068*Math.sin(t*5)
  const depth=dive?(away?-4.3:3.4)*T.MathUtils.smoothstep(v,.36,.88):0
  pos.set(port.x+Math.sin(u*2*Math.PI)*2.8,
   fly?port.y+1.1+v*11:surface-depth,
   port.end+(fly?-1.23+v*7:1.52+v*16))
  curtain.style.background=dive?'#124469':'#f4fbff'
  mount.root.rotation.y=(u<.5?-1:1)*(1.28-.44*v)
  mount.root.rotation.z=(fly?.21:dive?-.13:.025)*Math.sin(Math.PI*v)*(f.arrival?-1:1)
  mount.root.rotation.x=0
  if(f.crossing)view=stage.draw(f,start,mount.root)
  mount.flap(t)
  const stageName=f.crossing?(dive?'해류를 따라':fly?'구름 사이로':'파도를 따라'):f.arrival?'부두에 도착하는 중':'부두에서 출발'
  const line=islands[location as keyof typeof islands].ride+'  ·  '+stageName+'  ·  '+Math.ceil(20*(1-u))+'초'
  if(el('route').textContent!==line)el('route').textContent=line
  el('route').style.setProperty('--progress',100*u+'%')
  actors.forEach((actor,i)=>{
   const e=mount.root.rotation
   const body=lean(posture[i]!,{yaw:e.y,pitch:e.z,bank:-e.x},dt)
   posture[i]=body
   joints[i]=mountPose(actor,mount.root,location,i,body)
  })
  target.copy(pos);target.y+=.86
  curtain.style.opacity=String(f.fade)
  if(f.done){
   start=-1;mount.root.visible=false
   const pair=landing(dest,variant)
   actors.forEach((actor,i)=>{
    const p=pair[i]!
    actor.rotation.set(0,Math.PI,0)
    actor.position.set(p.x,p.y,p.z)
   })
   target.copy(actors[0]!.position)
   if(returning){outfits.forEach(set=>set.forEach(o=>o.visible=false));clear();location='home';variant=0}
   el('game').classList.remove('tour')
   el('route').hidden=true
   el('place').textContent=names[ids.indexOf(location)]!
   el('openAtlas').textContent=returning?'섬 둘러보기':'본섬 복귀'
   el('mapBtn').hidden=!returning
   el('score').hidden=!returning
   restore()
  }
  return true
 }
 return {fly,tick,joints,view:()=>view,progress:()=>start/20,where:()=>location,seed:()=>variant,busy:()=>start>=0}
}
