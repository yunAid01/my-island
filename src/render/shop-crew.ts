import * as T from 'three'
import {shopCrew,shopGreeting,type ShopCrewKey} from '../world/shop-crew.ts'
import {span,rise} from '../world/harbor.ts'
import {animalFigure,sculptAhead} from './animal-crew.ts'
import {group} from './toys.ts'

const visits=new Map<ShopCrewKey,number>()
export function visitShop(key:ShopCrewKey){
 const n=visits.get(key)??0
 visits.set(key,n+1)
 return shopGreeting(key,n)
}
// The same keeper outside the shop and behind its counter.
export function keeperFigure(parent:T.Object3D,key:ShopCrewKey){
 const figure=animalFigure(parent,shopCrew[key].animal)
 figure.model.scale.setScalar(.72)
 return figure
}
export function indoorShopKeeper(parent:T.Object3D,key:ShopCrewKey){
 const anchor=group(parent)
 anchor.name='indoor-shop-keeper-'+key
 keeperFigure(anchor,key).model.scale.setScalar(1)
 return anchor
}
export function shopCrewView(home:T.Scene){
 const actors=Object.entries(shopCrew).map(([id,d],i)=>{
  const anchor=group(home,d.x/span,d.y/rise,d.z/span)
  anchor.scale.set(1/span,1/rise,1/span);anchor.name='shop-keeper-'+id
  return {anchor,id:id as ShopCrewKey,d,i,figure:undefined as ReturnType<typeof keeperFigure>|undefined}
 })
 function tick(t:number,p:{x:number,z:number}){
  let sculpting=false
  for(const actor of actors){
   const {anchor,id,d,i}=actor
   const distance=Math.hypot(p.x-d.x,p.z-d.z)
   anchor.visible=distance<27
   if(!anchor.visible)continue
   if(!actor.figure){
    // One small piece a frame, for one keeper at a time.
    if(sculpting)continue
    sculpting=true
    if(!sculptAhead(d.animal))continue
    actor.figure=keeperFigure(anchor,id)
   }
   const {model,head,eyes,arms}=actor.figure
   const phase=t+i*1.24,near=distance<4.4
   model.rotation.y=near?Math.max(-.62,Math.min(.62,Math.atan2(p.x-d.x,p.z-d.z))):.08*Math.sin(phase*.6)
   head.rotation.x=.055*Math.sin(phase*1.6);head.rotation.z=.04*Math.sin(phase)
   eyes.scale.y=phase%4.8<.14?.1:1
   arms[0]!.rotation.x=near?-.72-.4*Math.sin(phase*4.6):-.17-.18*Math.sin(phase*2.3)
   arms[0]!.rotation.z=near?-.57:-.13
   arms[1]!.rotation.x=.10*Math.sin(phase*2.5)
  }
 }
 return {tick}
}
