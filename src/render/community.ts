import {clueFor} from '../world/island-tale.ts'
import {fieldMonster,fieldFooting} from '../world/field-monsters.ts'
import {fieldSpawns} from '../world/field-spawns.ts'
import {dwelling} from './dwellings.ts'
import {resident} from './residents.ts'
import {islandFolk} from './island-folk.ts'
import {monster} from './monster.ts'
import {wildHealth} from './wild-health.ts'
import {windowSpill} from './window-glow.ts'
import {neighborCottage} from './neighbor-cottage.ts'
import {rareAnimal} from './rare.ts'
import * as T from 'three'
import {group,box,batch} from './toys.ts'
import {span,rise,ground} from '../world/journey.ts'
import {settle,foundation} from '../world/community.ts'
import {type Region} from '../world/terrain.ts'

export type Local={name:string,x:number,z:number,index:number,model:T.Group}
export let local:Local|undefined
export function community(parent:T.Object3D,id:Region,seed:number){
 const {residents}=settle(id,seed)
 const encounters=fieldSpawns(id,seed)

 const houses=group(parent),spills=new T.Group()
 spills.name='window-spills'
 const floorAt=(x:number,z:number)=>ground(id,seed,x,z)
 const actors=[...residents,...encounters].map((p,i)=>{
  const model=new T.Group()
  const rare='rare' in p&&p.rare
  let perform:ReturnType<typeof resident>|undefined
  if(i<residents.length){
   const x=p.x,z=p.z-1.45
   const y=ground(id,seed,x,z)
   if(y!==null&&id==='home'){
    const lot=group(houses,x/span,y/rise,z/span)
    lot.scale.set(1/span,1.41/rise,1/span)
    neighborCottage(lot,i)
    windowSpill(spills,x/span,(y+.05)/rise,(z+3.05)/span,4.6/span,3.7/span)
   }else if(id!=='home'){
    const {high,low}=foundation(id,seed,x,z)!
    const house=group(houses,x/span,(high+.05)/rise,z/span)
    house.scale.set(1/span,1/rise,1/span)
    dwelling(house,id,i)
    const stone=id==='ice'||id==='sky'?0xbed7ea:id==='deep'||id==='moon'?0x696e9c:0x805340
    const depth=high-low+.27
    box(house,stone,0,-depth/2,0,3.02,depth,2.46)
    for(let j=0;j<4;j++){
     const h=(high+.05-ground(id,seed,x,z+2.8)!)*(j+1)/5
     box(house,j%2?stone:0xdbaf87,0,-(depth+h)/2,1.41+.34*j,1.27+.11*j,depth-h,.35)
    }
   }
   // Home residents use the interactive human rigs in neighbors.ts.
   if(id==='home')return null
   perform=islandFolk(model,id,i)??resident(model,id,i)
  }else if(rare){
   rareAnimal(model,id)
  }
  parent.add(model)
  const rank=i>=residents.length&&!rare?fieldMonster(id,i-residents.length):null
  const move=rank?monster(model,id,rank.variant,rank.tempo):null
  const health=rank?wildHealth(model,rank.variant===1,rank.hp,rank.reach):null
  if(!move&&!perform)batch(model)
  model.scale.set(1/span,1/rise,1/span).multiplyScalar(rank?.size??1)
  return {model,p,rare,move,perform,health,rank}
 })
 batch(houses)
 // After batching, so the light on the lawn never becomes a shadow caster.
 houses.add(spills)
 let last=-1
 return (t:number,player?:T.Vector3)=>{
  const dt=t-last
  last=t
  if(player)local=undefined
  let range=3.15
  let indicator='',nearest=6
  actors.forEach((actor,i)=>{
   if(!actor)return
   const {model,p,rare,move,perform,rank}=actor
   const neighbor=i<residents.length
   const a=t*.55*(rank?.tempo??1)+i*2.4
   const patrol='patrol' in p&&typeof p.patrol==='number'?p.patrol:1
   const pair=residents[i^1]
   const meet=neighbor?.5*T.MathUtils.smoothstep(Math.sin(t*.33),-.6,.65):0
   const stride=neighbor?Math.min(.68,3/Math.hypot(pair!.x-p.x,pair!.z-p.z)):.68
   const x=neighbor?p.x+(pair!.x-p.x)*meet*stride:p.x+1.74*patrol*Math.cos(a)
   const z=neighbor?p.z+2.2+.44*Math.sin(a)+(pair!.z-p.z)*meet*stride:p.z+1.41*patrol*Math.sin(a)
   const floor=fieldFooting(floorAt,x,z,rank?.radius??0)
   const u=floor===null?p.x:x,v=floor===null?p.z:z
   const y=floor??ground(id,seed,u,v)!
   const flies=rare?['sky','deep','lava'].includes(id):(i-residents.length)%2
   const float=move?move(t,a):neighbor?0:flies?1.15+.32*Math.sin(3*a):.14*Math.abs(Math.sin(4*a))
   const distance=player?Math.hypot(u-player.x,v-player.z):999
   const dist=Math.max(0,distance-(rank?.reach??0))
   const face=dist<4?Math.atan2(player!.x-u,player!.z-v):0
   if(perform){
    const dx=u-model.position.x*span,dz=v-model.position.z*span
    const d=Math.hypot(dx,dz)
    const moving=dt>0&&dt<=.3&&d<.65
    const speed=moving?Math.min(1,d/dt):0
    const idle=meet>.36?Math.atan2(pair!.x-u,pair!.z-v):0
    const direction=speed>.12?Math.atan2(dx,dz):dist<4?face:idle
    const turn=direction-model.rotation.y
    model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(moving?1-Math.exp(-dt*9):1)
    const aim=face-model.rotation.y
    const look=T.MathUtils.clamp(Math.atan2(Math.sin(aim),Math.cos(aim)),-.68,.68)
    perform(t,u,v,model.rotation.y,speed,dist<4,look,floorAt,y)
   }else model.rotation.y=dist<4?face:Math.atan2(-1.74*Math.sin(a),1.41*Math.cos(a))
   model.position.set(u/span,(y+float)/rise,v/span)
   actor.health?.sample(t,dist,!!player)
   if(!model.visible||actor.health?.hp===0)return
   if(!rare&&dist<range){
    range=dist;local={name:p.name,x:u,z:v,index:i,model}
   }
   if(dist<nearest){
    nearest=dist
    indicator=neighbor?p.name+'  ·  '+(clueFor(id,i)?.line??(meet>.36?pair!.name+'랑 산책 중이야!':'우리 마을에 온 걸 환영해!')):(rare?'★ 희귀종 발견  ':'야생 몬스터  ')+p.name
   }
  })
  return indicator
 }
}
