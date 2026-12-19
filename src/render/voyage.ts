import * as T from 'three'
import {ride} from './ride.ts'
import {landing} from '../world/journey.ts'
import {names,ids,type Region} from '../world/terrain.ts'
import {islands} from '../world/islands.ts'

const el=(id:string)=>document.getElementById(id)!
export function voyage(scene:T.Scene,home:T.Scene,remote:T.Group,actors:T.Group[],target:T.Vector3,restore:()=>void,clear:()=>void){
 const mounts=new Map<Region,ReturnType<typeof ride>>()
 let location:Region='home',variant=0
 let start=-1,returning=false
 const saved=actors.map(a=>a.position.clone())
 const curtain=el('curtain')
 function fly(id:Region,seed:number){
  if(id==='home'||start>=0)return
  returning=location!=='home'
  if(!returning)actors.forEach((a,i)=>saved[i]!.copy(a.position))
  location=id;variant=seed
  if(!mounts.has(id))mounts.set(id,ride(scene,id))
  actors.forEach(a=>a.visible=true)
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
  const u=Math.min(1,start/3.3)
  const away=returning?u<.5:u>=.5
  home.visible=!away
  remote.visible=away
  const mount=mounts.get(location)!
  const pair=landing(location,variant)
  const origin=away?pair[0]:{x:0,y:0,z:34}
  const lift=Math.sin(u*Math.PI)
  const v=lift*lift
  const pos=mount.root.position
  mount.root.visible=true
  pos.set(origin.x+(u<.5?1:-1)*v*10,origin.y+1.3+v*11,origin.z+v*3)
  mount.flap(t)
  actors.forEach((actor,i)=>{
   actor.position.copy(pos)
   actor.position.x+=i?.67:-.67
   actor.position.y+=location==='sky'?.09:.27
   actor.rotation.y=.6
  })
  target.copy(pos);target.y+=.86
  curtain.style.opacity=String(T.MathUtils.smoothstep(lift,.91,.99))
  if(u===1){
   start=-1;mount.root.visible=false
   actors.forEach((actor,i)=>{
    const p=returning?saved[i]!:pair[i]!
    actor.position.set(p.x,p.y,p.z)
   })
   target.copy(actors[0]!.position)
   if(returning){clear();location='home'}
   el('game').classList.remove('tour')
   el('route').hidden=true
   el('place').textContent=names[ids.indexOf(location)]!
   el('openAtlas').textContent=returning?'섬 둘러보기':'본섬 복귀'
   el('score').hidden=!returning
   restore()
  }
  return true
 }
 return {fly,tick,where:()=>location,seed:()=>variant,busy:()=>start>=0}
}
