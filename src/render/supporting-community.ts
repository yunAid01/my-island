import * as T from 'three'
import {resident} from './residents.ts'
import {box,oval} from './toys.ts'
import {supportingRoster,type Expedition} from '../world/supporting-residents.ts'
import {supportingSites,visibleSupporters} from '../world/supporting-sites.ts'
import {span,rise,ground} from '../world/journey.ts'
import type {Voice} from './travel-dialogue.ts'
type Point={x:number,z:number}
const colours=[0x9a596c,0xe9b34b,0x65a8a6,0x8399d6,0x80a65e,0xd28b58]
export type SupportLocal={island:Expedition,seed:number,slot:number,name:string,role:string,x:number,z:number,model:T.Group}
export let supportLocal:SupportLocal|undefined
// Reuse existing studio characters and add a distinct coat tint and badge;
// create only when the player is close. Never create an island-wide crowd.
export function supportingModel(island:Expedition,slot:number){
 const model=new T.Group(),perform=resident(model,island,slot%4)
 const dye=new T.Color(colours[slot]!)
 model.traverse(node=>{
  if(node instanceof T.InstancedMesh&&node.name==='costume'){node.setColorAt(0,dye);node.instanceColor!.needsUpdate=true}
 })
 const badge=slot%2===0?oval(model,colours[slot]!,.19,.71,.365,.105,.105,.041):box(model,colours[slot]!,.19,.71,.365,.16,.12,.06)
 badge.rotation.z=(slot-2)*.06
 model.scale.set(1/span,1/rise,1/span).multiplyScalar([.94,1,.89,.98,1.03,.92][slot]!)
 return {model,perform}
}
export function supportingCommunity(parent:T.Object3D,island:Expedition,seed:number){
 const people=supportingRoster(island)
 let sites:ReturnType<typeof supportingSites>|undefined
 const figures=new Map<number,ReturnType<typeof supportingModel>>()
 const floorAt=(x:number,z:number)=>ground(island,seed,x,z)
 return (t:number,player?:Point,voice?:Voice)=>{
  if(!player){for(const f of figures.values())f.model.visible=false;return}
  supportLocal=undefined
  const visible=visibleSupporters(sites??=supportingSites(island,seed),player)
  const active=new Set(visible.map(v=>v.index))
  for(const [index,f] of figures)f.model.visible=active.has(index)
  for(const {index,at,distance} of visible){
   const person=people[index]!
   let f=figures.get(index)
   if(!f){f=supportingModel(island,index);f.model.name='support-'+island+'-'+index;parent.add(f.model);figures.set(index,f)}
   const y=floorAt(at.x,at.z)
   if(y===null){f.model.visible=false;continue}
   f.model.visible=true
   f.model.position.set(at.x/span,y/rise,at.z/span)
   const near=distance<4.5||voice?.members.includes(index+4)
   const yaw=near?Math.atan2(player.x-at.x,player.z-at.z):index*1.23
   f.model.rotation.y=yaw
   f.perform(t+index*.67,at.x,at.z,yaw,0,!!near,0,floorAt,y)
   if(distance<3.15&&!supportLocal)supportLocal={island,seed,slot:index,...person,x:at.x,z:at.z,model:f.model}
  }
  const closest=visible[0]
  return closest&&closest.distance<6?{label:people[closest.index]!.name+' · '+people[closest.index]!.role,distance:closest.distance}:undefined
 }
}
