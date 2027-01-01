import * as T from 'three'
import {portraitLimbs} from '../avatar/portrait-limbs.ts'
import {clothes,validOutfit,type Outfit} from '../../world/wardrobe/player-clothes.ts'
import {syncOutfit} from '../wardrobe/outfit.ts'
import {seasonBoot,seasonCoat,seasonHat} from '../wardrobe/season-cuts.ts'
import type {SeasonOutfit} from '../../world/wardrobe/season-clothes.ts'
import {yarn} from './geometry.ts'
import {cap,coat,boot} from './classic.ts'
import {cut,fitted} from './sewing.ts'
import {charmsFor} from './ruby-charms.ts'
import {fitHeadwear} from './fit.ts'
import {designerOf,hatless,soloHat} from '../../world/wardrobe/designer-clothes.ts'
import {designerCoat} from './designer/coat.ts'
import {designerHat} from './designer/drawn-hats.ts'
import {floppyEars,swingEars} from './designer/peek-hat.ts'
import {designerLogo} from './designer/logo.ts'
import type {Seat} from './designer/second-drop.ts'
import {fitDesignerLimbs,designerStand} from './designer/limbs.ts'

const patterns=new Map<number,T.BufferGeometry[]>()
const draped=new Map<string,T.BufferGeometry>()
function prepare(root:T.Object3D){
 const head=root.getObjectByName('portrait-head')!,body=root.getObjectByName('portrait-body')!
 const original=root.getObjectByName('home-outfit')!
 const mounts=[head,body,...root.getObjectsByProperty('name','stride-boot')]
 const pieces=mounts.map((node,i)=>{
  const m=new T.Mesh(undefined,yarn)
  m.name=i===0?'boutique-hat':i===1?'boutique-coat':'boutique-boot'
  m.castShadow=m.receiveShadow=true
  node.add(m)
  return m
 })
 return {head,original,pieces,index:0,hat:0,seated:false as Seat,leg:root.getObjectByName('stride-thigh')?.parent}
}
const actors=new WeakMap<T.Object3D,ReturnType<typeof prepare>>()

/** Bathing wear lent out by the bath house while its owner stays where it was put on. */
export type Gown={where:T.Object3D|null,wear:()=>number,off:()=>void}
export function syncPlayerClothes(root:T.Object3D,travelling:boolean){
 const actor=actors.get(root),gown=root.userData.gown as Gown|undefined
 if(gown&&gown.where!==root.parent){gown.off();delete root.userData.gown}
 else if(gown){
  if(actor){fitDesignerLimbs(root,undefined);for(const piece of actor.pieces)piece.visible=false}
  return gown.wear()
 }
 if(!actor)return undefined
 const show=actor.index>0&&!travelling,designer=show?designerOf(clothes[actor.index]):undefined
 fitDesignerLimbs(root,designer)
 const style=designer?.designer,skirt=style==='peach'||style==='flower'||style==='lemon',resting=!!actor.leg?.userData.resting,riding=skirt&&(!!root.getObjectByName('riding-limbs')?.visible||resting&&style!=='lemon')
 const seated:Seat=riding?'ride':style==='lemon'&&(resting||(actor.leg?.rotation.x??0)<-1)?'chair':false
 if(seated!==actor.seated){
  actor.seated=seated
  if(seated&&designer){
   const key=actor.index+seated
   let g=draped.get(key)
   if(!g){g=fitted(p=>designerCoat(p,designer,seated),designer);draped.set(key,g)}
   actor.pieces[1]!.geometry=g
  }else actor.pieces[1]!.geometry=pattern(actor.index)[1]!
 }
 if(actor.hat&&!travelling){fitHeadwear(actor.head,actor.pieces[0]!);swingEars(actor.pieces[0]!,(actor.leg?.getObjectByName('stride-boot')?.position.z??0)*2.5)}
 for(const [i,piece] of actor.pieces.entries())piece.visible=i===0?actor.hat>0&&!travelling:i===1?show:show&&!designer
 return designer?.sleeve??(show?(clothes[actor.index] as {sleeve?:number}).sleeve??clothes[actor.index]!.color:undefined)
}

const tailorSet=(o:Outfit)=>{
 const designer=designerOf(o);if(designer)return [cut(p=>designerHat(p,designer),o),fitted(p=>designerCoat(p,designer),o),cut(()=>{},o)]
 if(!Object.hasOwn(o,'season'))return [cut(cap,o),fitted(coat,o),cut(boot,o)]
 const s=o as SeasonOutfit
 // A tiara is a narrow band that rests in the hair, not around it.
 return [cut(p=>{if(s.hat.startsWith('tiara')){p.scale.set(.87,1,.87);p.position.set(0,.015,.01)}seasonHat(p,s)},o),fitted(p=>seasonCoat(p,s),o),cut(p=>seasonBoot(p,s),o)]
}
// Keep only a full rail of reusable cuts. Evict GPU buffers; a live mount
// retains its CPU geometry and Three may re-upload it on the next frame.
const spare=30
function pattern(index:number){
 let parts=patterns.get(index)
 if(!parts)parts=tailorSet(clothes[index]!)
 patterns.delete(index);patterns.set(index,parts)
 if(patterns.size>spare){
  const old=patterns.keys().next().value!
  for(const g of patterns.get(old)!)g.dispose()
  patterns.delete(old)
 }
 return parts
}
// A sample for one picture: the caller throws the cloth away again.
function decorateDesigner(mesh:T.Mesh,o:Outfit,stand=false){
 const designer=designerOf(o);if(!designer)return
 const logo=designerLogo(designer);if(logo)mesh.add(logo)
 if(stand&&!designer.hatOnly)mesh.add(designerStand(designer))
}
export function outfitSample(index:number){
 const parts=tailorSet(clothes[index]!)
 const pieces=parts.slice(0,2).map((g,i)=>{const m=new T.Mesh(g,yarn);m.position.y=i?0:1.39;if(!i)floppyEars(m,clothes[index]!);if(i){for(const charm of charmsFor(clothes[index]!))m.add(charm);decorateDesigner(m,clothes[index]!,true)}return m})
 for(const side of [-1,1]){const boot=new T.Mesh(parts[2],yarn);boot.position.x=.18*side;pieces.push(boot)}
 return {pieces,dispose:()=>{for(const g of parts)g.dispose()}}
}
// The very hat and coat you would wear, for a stand in the shop.
export function outfitOnStand(index:number){
 return pattern(index).slice(0,2).map((g,i)=>{
  const m=new T.Mesh(g,yarn);m.castShadow=m.receiveShadow=true;m.position.y=i?0:1.39;if(!i)floppyEars(m,clothes[index]!);if(i)decorateDesigner(m,clothes[index]!,true)
  return m
 })
}
export function dressPlayer(root:T.Object3D,wearing?:number,accessory?:number){
 const index=validOutfit(wearing)&&!soloHat(clothes[wearing])?wearing:0,chosen=validOutfit(accessory)?accessory:validOutfit(wearing)?wearing:0,hat=hatless(clothes[chosen])?0:chosen
 let actor=actors.get(root)
 if(!actor){
  if(!index&&!hat)return
  actor=prepare(root)
  actors.set(root,actor)
 }
 if(index===actor.index&&hat===actor.hat)return
 if(index)portraitLimbs(root)
 actor.index=index
 actor.hat=hat
 actor.seated=false
 if(hat){const o=clothes[hat]!,piece=actor.pieces[0]!;piece.geometry=pattern(hat)[0]!;floppyEars(piece,o);piece.userData.coversEars=o.id==='snow'||('season' in o&&(o as SeasonOutfit).hat.startsWith('ushanka'))}
 if(index){
  const parts=pattern(index)
  for(let i=1;i<actor.pieces.length;i++)actor.pieces[i]!.geometry=parts[Math.min(i,2)]!
 }
 actor.pieces[1]!.clear();for(const m of index?charmsFor(clothes[index]!):[])actor.pieces[1]!.add(m);if(index)decorateDesigner(actor.pieces[1]!,clothes[index]!)
 const travelling=syncOutfit(actor.head)
 syncPlayerClothes(root,travelling)
 actor.original.visible=!travelling&&!index
}
