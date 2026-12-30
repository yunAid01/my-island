import * as T from 'three'
import {workBeats,workDuration,validHarvestCrop} from '../../world/farming/farm-motion.ts'
import {pickedProduce} from '../farming/crops.ts'
import {box,group,shape} from '../pets/toys.ts'
import {produce} from '../travel/retreat-produce.ts'
import type {Region} from '../../world/land/terrain.ts'

export type Harvest='coconut'|number|Exclude<Region,'home'>
const husk=new T.LatheGeometry([[0,-.17],[.045,-.158],[.115,-.09],[.143,.01],[.128,.092],[.082,.135],[0,.14]].map(([r,y])=>new T.Vector2(r,y)),18)
const templates=new Map<Harvest,T.Group>()
function serving(crop:Harvest){
 let fruit=templates.get(crop)
 if(!fruit){
  fruit=new T.Group()
  fruit.name='produce-'+crop
  if(crop==='coconut'){
   // A husk with a flat crown and a pointed heel, capped by its woody star.
   shape(fruit,husk,0xd08a3a,0,0,0)
   for(let i=0;i<3;i++)box(fruit,0x6d3a1c,.034*Math.cos(i*2.1),.142,.034*Math.sin(i*2.1),.078,.026,.036).rotation.y=-i*2.1
  }else if(typeof crop==='number')pickedProduce(fruit,crop)
  else produce(fruit,crop)
  templates.set(crop,fruit)
 }
 return fruit.clone()
}

// Sample three visual picks from a single harvest. No inventory or garden writes.
export function harvestAnimation(set:T.Group,basket:T.Group){
 const pieces=workBeats.map((at,i)=>{
  const item=group(set)
  item.name='picked-'+i
  return {item,at}
 })
 const destination=new T.Vector3()
 let showing:Harvest=-1
 return (active:boolean,t:number,crop?:Harvest)=>{
  const id=typeof crop==='string'||validHarvestCrop(crop)?crop:0
  const tree=typeof id==='number'?id>=4:id==='coconut'
  const fade=T.MathUtils.smoothstep(t,workBeats[0]!,1.13)*(1-T.MathUtils.smoothstep(t,3.18,workDuration('harvest')))
  pieces.forEach(({item,at},i)=>{
   item.visible=active&&fade>0
   if(!item.visible)return
   if(showing!==id){
    item.clear()
    item.add(serving(id))
   }
   const elapsed=t-at
   const slide=T.MathUtils.smoothstep(elapsed,.018,.565)
   const lift=4*slide*(1-slide)
   const side=i===0?0:i===1?-1:1
   const y=tree?1.87:typeof id==='string'?.75:([.35,.71,.39,.74][id]??.35)
   item.position.set(side*.416,y,1.34+.11*side)
   destination.set(side*.149,.14+.041*(1-Math.abs(side)),side===0?-.086:.061)
    .applyQuaternion(basket.quaternion).add(basket.position)
   item.position.lerp(destination,slide)
   item.position.y+=lift*(tree?.17:.73)
   item.position.x-=lift*.17
   item.rotation.set(.15*lift,side*slide*.51,side*(.11+.27*slide)+lift*.39)
   item.scale.setScalar(fade*(1.04+.157*lift-.41*slide))
  })
  if(active&&fade>0)showing=id
 }
}
