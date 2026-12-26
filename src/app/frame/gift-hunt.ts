import type {Object3D,Vector3} from 'three'
import {span} from '../../world/journey.ts'

// The parcels bob and turn on the lawn until someone walks up to one.
export function giftHunt(gifts:readonly Object3D[],t:number,at:Vector3,found:(i:number)=>void){
 gifts.forEach((g,i)=>{
  g.position.y=.46+.09*Math.sin(3*t+i)
  g.rotation.y=t*.75
  if(!g.visible||Math.hypot(g.position.x*span-at.x,g.position.z*span-at.z)>.97)return
  g.visible=false;found(i)
 })
}
export const giftNews=(found:number,all:number)=>found===all?'메리 크리스마스! 선물을 다 찾았어 ♥':'선물을 찾았어!  '+found+' / '+all
