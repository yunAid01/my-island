import * as T from 'three'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {yarn} from '../geometry.ts'
import {sewn} from '../sewing.ts'
import {bend,softSleeve} from '../../parts/soft-body.ts'
import {sleeveCut} from './second-drop.ts'

// Sleeves with a cut of their own (short, puffed, striped). One geometry in
// sleeve units is shared by the standing arm, the seated arm, the snack arm
// and the shop stand; each rides on the sleeve it covers.
const sleeves:Partial<Record<DesignerOutfit['designer'],true>>={jersey:true,lemon:true,track:true,wave:true,spa:true,dungarees:true,tangerine:true,pink:true}
export const hasSleeve=(o:DesignerOutfit|undefined)=>!!o&&!!sleeves[o.designer]
const cuts=new Map<string,T.BufferGeometry>()
function cutOf(o:DesignerOutfit){
 let g=cuts.get(o.id)
 if(!g)cuts.set(o.id,g=bend(sewn(p=>sleeveCut(p,o)),softSleeve))
 return g
}
type Mount='arm'|'ride'|'snack'|'stand'
const worn=new WeakMap<T.Object3D,T.Mesh>()
export function sewSleeve(mount:T.Object3D,o:DesignerOutfit|undefined,side:number,kind:Mount){
 let mesh=worn.get(mount)
 if(!o||!hasSleeve(o)){if(mesh)mesh.visible=false;return}
 if(!mesh){
  mesh=new T.Mesh(undefined,yarn);mesh.name='designer-sleeve';mesh.castShadow=mesh.receiveShadow=true
  if(kind==='arm'){mesh.position.y=-.098;mesh.scale.set(side*.269,.32,.291)}
  // The seated upper arm runs from the shoulder downwards along its own axis.
  else if(kind==='ride'){mesh.rotation.x=Math.PI;mesh.scale.set(side*1.12,1,1.12)}
  else mesh.scale.x=side
  worn.set(mount,mesh);mount.add(mesh)
 }
 mesh.geometry=cutOf(o);mesh.visible=true
}
export function snackSleeve(cloth:T.Mesh,cuff:T.Mesh,side:number,fabric:T.MeshStandardMaterial){
 const o=fabric.userData.outfit as DesignerOutfit|undefined
 if(cloth.userData.outfit===o)return
 cloth.userData.outfit=o
 sewSleeve(cloth,o,side,'snack');cuff.visible=!hasSleeve(o)
}
