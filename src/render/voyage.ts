import {harbor,mode} from '../world/harbor.ts'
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

 const curtain=el('curtain')
 function fly(id:Region,seed:number){
  if(id==='home'||start>=0)return
  returning=location!=='home'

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
  const dest=away?location:'home'
  const port=harbor(dest,variant)
  const route=mode(location)
  const lift=Math.sin(u*Math.PI)
  const v=lift*lift
  const pos=mount.root.position
  mount.root.visible=true
  const fly=route==='fly',dive=route==='dive'
  const surface=(away&&dive?port.y+.68:-1.73)+.068*Math.sin(t*5)
  const depth=dive?(away?-4.3:3.4)*T.MathUtils.smoothstep(v,.36,.88):0
  pos.set(port.x+Math.sin(u*2*Math.PI)*2.8,
   fly?port.y+1.1+v*11:surface-depth,
   port.end+(fly?-1.23+v*7:1.52+v*16))
  curtain.style.background=dive?'#124469':'#f4fbff'
  mount.root.rotation.y=(u<.5?-1:1)*(fly?.26:1.18)
  mount.flap(t)
  actors.forEach((actor,i)=>{
   actor.position.copy(pos)
   const offset=i?.67:-.67
   actor.position.x+=offset*Math.cos(mount.root.rotation.y)
   actor.position.z-=offset*Math.sin(mount.root.rotation.y)
   actor.position.y+=location==='sky'?.09:.27
   actor.rotation.y=.6+mount.root.rotation.y
  })
  target.copy(pos);target.y+=.86
  curtain.style.opacity=String(dive?T.MathUtils.smoothstep(v,.38,.78):T.MathUtils.smoothstep(lift,.91,.99))
  if(u===1){
   start=-1;mount.root.visible=false
   const pair=landing(dest,variant)
   actors.forEach((actor,i)=>{
    const p=pair[i]!
    actor.rotation.y=Math.PI
    actor.position.set(p.x,p.y,p.z)
   })
   target.copy(actors[0]!.position)
   if(returning){clear();location='home';variant=0}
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
 return {fly,tick,where:()=>location,seed:()=>variant,busy:()=>start>=0}
}
