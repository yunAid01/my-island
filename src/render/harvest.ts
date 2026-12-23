import * as T from 'three'
import {workBeats,workDuration,validHarvestCrop} from '../world/farm-motion.ts'
import {pickedProduce} from './crops.ts'
import {group} from './toys.ts'
import {produce} from './retreat-produce.ts'
import type {Region} from '../world/terrain.ts'

export type Harvest=number|Exclude<Region,'home'>
const templates=new Map<Harvest,T.Group>()
function serving(crop:Harvest){
 let fruit=templates.get(crop)
 if(!fruit){
  fruit=new T.Group()
  fruit.name='produce-'+crop
  if(typeof crop==='number')pickedProduce(fruit,crop)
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
  const tree=typeof id==='number'&&id>=4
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
   const y=typeof id==='string'?.75:tree?1.87:([.35,.71,.39,.74][id]??.35)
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
