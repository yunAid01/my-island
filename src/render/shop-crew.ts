import * as T from 'three'
import {shopCrew,shopGreeting,type ShopCrewKey} from '../world/shop-crew.ts'
import {span,rise} from '../world/harbor.ts'
import {batch,box,group,oval} from './toys.ts'
import {tailored} from './tailoring.ts'

const visits=new Map<ShopCrewKey,number>()
export function visitShop(key:ShopCrewKey){
 const n=visits.get(key)??0
 visits.set(key,n+1)
 return shopGreeting(key,n)
}
function keeper(anchor:T.Group,d:(typeof shopCrew)[ShopCrewKey],i:number){
  const model=group(anchor);model.scale.setScalar(.72)
  const body=group(model),skin=i===4?0xffd7a8:0xffe0b7
  const head=group(body,0,1.26,0),face=group(head)
  face.scale.set(i===0?1.12:i===3?.96:1,.97,1)
  tailored(face,'cheeks',skin,0,0,0,1,1,1)
  tailored(face,i===2?'bangs':'part',d.hair,0,.02,0,1.01,1.01,1.01)
  const eyes=group(face)
  for(const s of [-1,1]){
   tailored(face,'ear',skin,s*.72,-.045,0,.22,.28,.23)
   const brow=box(face,0x3b292d,s*.27,.12,.556,i===0?.27:.18,i===0?.095:.046,.042)
   brow.rotation.z=s*(i===0?.17:i===4?-.2:.08)
   oval(eyes,0x2b262c,s*.265,-.055,.559,i===3?.059:.087,i===3?.09:.108,.035)
   oval(eyes,0xfff8de,s*.27-.02,-.025,.59,.022,.024,.01)
   oval(face,0xf1a58e,s*.45,-.21,.48,.105,.05,.024)
   if(i===2){const tie=group(face,s*.65,.16,-.11);tailored(tie,'pouch',d.hair,0,-.06,0,.42,.56,.43);oval(tie,0xf6be66,s*.04,.17,.13,.085,.065,.055)}
  }
  oval(face,0xc66e58,.01,-.24,.56,i===0?.101:.066,.045,.024)
  if(i===3)oval(face,0xe2ebe0,0,-.12,.586,.035,.105,.021)
  if(i===1){for(let k=0;k<3;k++)box(face,d.hair,-.34+k*.23,.39,.35,.2,.21,.17).rotation.z=.32-k*.21}
  const torso=group(body)
  tailored(torso,'shirt',d.shirt,0,.61,0,.78,.58,.58)
  tailored(torso,'brim',0xfff3d5,0,.86,0,.48,.085,.43)
  tailored(torso,'brim',d.shorts,0,.36,0,.75,.26,.57)
  box(torso,0xfff7d9,.2,.69,.31,.17,.11,.033)
  box(torso,d.hair,.2,.69,.337,.085,.024,.013)
  for(const s of [-1,1]){
   tailored(torso,'mitt',skin,s*.19,.22,0,.18,.32,.18)
   tailored(torso,'shoe',0x554346,s*.19,.09,.05,.28,.19,.4)
  }
  batch(torso)
  const arms=[-1,1].map(s=>{
   const arm=group(body,s*.38,.77,0)
   tailored(arm,'shirt',d.shirt,0,-.12,0,.25,.32,.25)
   tailored(arm,'mitt',skin,0,-.265,0,.2,.21,.21)
   batch(arm);arm.rotation.z=s*.13;return arm
  })
  return {anchor,model,head,eyes,arms,d,i}
}
export function indoorShopKeeper(parent:T.Object3D,key:ShopCrewKey){
 const anchor=group(parent)
 anchor.name='indoor-shop-keeper-'+key
 const actor=keeper(anchor,shopCrew[key],Object.keys(shopCrew).indexOf(key))
 actor.model.scale.setScalar(1)
 return anchor
}
export function shopCrewView(home:T.Scene){
 const actors=Object.entries(shopCrew).map(([id,d],i)=>{
  const anchor=group(home,d.x/span,d.y/rise,d.z/span)
  anchor.scale.set(1/span,1/rise,1/span);anchor.name='shop-keeper-'+id
  return keeper(anchor,d,i)
 })
 function tick(t:number,p:{x:number,z:number}){
  for(const {anchor,model,head,eyes,arms,d,i} of actors){
   const distance=Math.hypot(p.x-d.x,p.z-d.z)
   anchor.visible=distance<27
   if(!anchor.visible)continue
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
