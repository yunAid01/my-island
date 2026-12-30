import * as T from 'three'
import {skylineSite} from '../../world/sky/skyline.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import type {Region} from '../../world/land/terrain.ts'
import {type Island,sides,oak,palettes,sculpture,type Model,type Update} from './landmarks/stone.ts'
import {terrace,harp} from './landmarks/rocks.ts'
import {phoenix,frost} from './landmarks/wild.ts'
import {falls,pearl,sunGate} from './landmarks/water.ts'
import {clockTree} from './landmarks/tree.ts'
import {observatory} from './landmarks/observatory.ts'

function foundation(m:Model,id:Island,depth:number){
 const [shade,main,trim]=palettes[id]
 m.stone(shade,0,-depth/2,0,10,depth,7)
 m.stone(main,0,.13,0,9.95,.26,6.96)
 m.stone(trim,0,.315,0,9.86,.11,6.85)
 m.stone(shade,0,.428,0,9.62,.116,6.59)
 for(const s of sides){
  for(let i=-4;i<=4;i++){
   m.stone(i%2?main:shade,i*1.072,.135,s*3.48,1.032,.208,.039)
   m.jewel(trim,i*1.072,.135,s*3.476,.052,.091,.024)
  }
  for(let i=-2;i<=2;i++)m.stone(trim,s*4.969,.143,i*1.26,.05,.047,1.084)
 }
 for(let i=-3;i<=3;i++)m.stone(main,i*1.35,.503,0,1.33,.054,6.49)
}
const builders:Record<Island,(solid:Model,moving:Model)=>Update>={
 lava:phoenix,sky:harp,ice:frost,amazon:falls,deep:pearl,desert:sunGate,squirrel:clockTree,moon:observatory
}
export function skyline(parent:T.Group,id:Region,seed=0){
 if(id==='home')return (_t:number)=>{}
 const site=skylineSite(id,seed)
 const base=new T.Group()
 base.name=site.name
 base.position.set(site.x/span,site.y/rise,site.z/span)
 base.scale.set(1/span,1/rise,1/span)
 parent.add(base)
 const still=sculpture(),motion=sculpture()
 foundation(still,id,site.foundation)
 terrace(still,id,site,seed)
 const pose=builders[id](still,motion)
 still.finish(base,'architecture')
 const moving=motion.finish(base,'ornament',id==='lava'?0x994012:0x161524)
 let hour:T.Mesh|undefined
 if(id==='squirrel'){
  const hand=sculpture()
  hand.stone(oak,0,.413,0,.163,1.084,.123)
  hour=hand.finish(base,'hour-hand')
  hour.position.set(0,6.719,2.597)
 }
 function frame(t:number){
  pose(moving,t)
  if(hour)hour.rotation.z=-1.145-t*.291/12
 }
 frame(0)
 return frame
}
