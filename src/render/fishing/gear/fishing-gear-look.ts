import * as T from 'three'
import {atelierGeometry,atelierMesh,type Part} from '../../atelier/atelier.ts'
import {rods} from '../../../world/fishing/gear/fishing-rods.ts'
import {tackle} from '../../../world/fishing/gear/fishing-kit.js'
import {baitKinds} from '../../../world/fishing/gear/bait.ts'
import type {Gear} from '../../../world/fishing/gear/fishing-gear.ts'
import {rodBlank,type LineLook,type RodLook} from './rod-blank.ts'

// Each catalogue id has its own model in tools/atelier/gear.py. The shaft of a
// rod is drawn here because it bends; its handle and reel are rigid parts.
const looks:Record<typeof rods[number]['id'],RodLook>={
 basic:{blank:0xffbf48,tip:0xffbf48,wrap:0xe4503f,guide:0xf0b04a,bamboo:true,girth:1,rough:.56,metal:0},
 river:{blank:0xf0d6a6,tip:0xbfe3d2,wrap:0x3b9d9a,guide:0x9fc9c2,bamboo:false,girth:.96,rough:.5,metal:0},
 willow:{blank:0x8fae55,tip:0xe3eda4,wrap:0xe9c25a,guide:0xe9c25a,bamboo:true,girth:.8,rough:.55,metal:0},
 ocean:{blank:0x1f5f93,tip:0x7fd0ee,wrap:0xf1794b,guide:0xc9d8e0,bamboo:false,girth:.9,rough:.3,metal:.12},
 coral:{blank:0xef8a72,tip:0xfff0e2,wrap:0xffcf5c,guide:0xffcf5c,band:0xffc3ad,bamboo:false,girth:1.04,rough:.34,metal:.05},
 star:{blank:0x6a52ab,tip:0xf3b8dc,wrap:0xffcf5c,guide:0xffcf5c,band:0x9b86dc,bamboo:false,girth:1.02,rough:.28,metal:.12},
 comet:{blank:0x1d2759,tip:0xd9fbff,wrap:0xdfe9ff,guide:0xf4e3a1,band:0x5fc4ea,bamboo:false,girth:1.08,rough:.2,metal:.22},
 lava:{blank:0x342d35,tip:0xff7541,wrap:0xeb6e36,guide:0xd9ae77,band:0x762727,bamboo:false,girth:1.13,rough:.34,metal:.32}
}
export const rodLooks=rods.map(r=>looks[r.id])
// Tackle from the far islands brings its own models, numbered from 100 up.
export const visiting=new Map<string,()=>T.Object3D>(),visitor=(kind:string,i:number)=>visiting.get(kind+i)?.()
const lines:Record<string,LineLook>={
 basic:{colors:[0xfff3d6],width:1},clear:{colors:[0xcff3fb],width:.68},
 braid:{colors:[0x4fae8c,0xf5d36b],width:1.25},stardust:{colors:[0xffe08a,0xffffff,0xffd0f0],width:1}
}
export const lineLooks=tackle.line.map(l=>lines[l.id]!)
const part=(kind:string,id:string)=>atelierMesh((kind+'_'+id) as Part)
let moltenGrip:T.MeshStandardMaterial|undefined
export const gripModel=(i:number)=>{
 if(rods[i]?.id!=='lava')return visitor('rod',i)??part('grip',rods[i]!.id)
 const mesh=part('grip','comet')
 mesh.material=moltenGrip??=Object.assign(mesh.material.clone(),{color:new T.Color(0xdf8260),emissive:new T.Color(0x8b2816),emissiveIntensity:.18})
 return mesh
}
export const reelModel=(i:number)=>visitor('reel',i)??part('reel',tackle.reel[i]!.id)
export const spoolModel=(i:number)=>part('spool',tackle.line[i]!.id)
export const baitModel=(i:number)=>visitor('bait',i)??part('bait',baitKinds[i]!.id)
let paper:T.MeshStandardMaterial|undefined
export function floatModel(i:number){
 const guest=visitor('float',i);if(guest)return guest
 const id=tackle.float[i]!.id,mesh=part('float',id)
 // The paper lantern keeps a small light of its own after dark.
 if(id==='lantern')mesh.material=paper??=Object.assign(mesh.material.clone(),{emissive:new T.Color(0xc06a18),emissiveIntensity:.42})
 return mesh
}
// Where the line leaves each reel: over a wheel, or off the lip of a spool.
const outlets=[[0,-.2,.07],[0,-.24,.05],[0,-.148,.1],[0,-.14,.1]] as const
export const lineOutlet=(i:number)=>new T.Vector3(...outlets[i]??outlets[1])
export function fullRod(parent:T.Object3D,gear:Pick<Gear,'rod'|'reel'|'line'>,rest:readonly T.Vector3[]){
 parent.add(gripModel(gear.rod),reelModel(gear.reel))
 const blank=rodBlank(parent,rodLooks[gear.rod]!,lineOutlet(gear.reel),lineLooks[gear.line])
 blank.bend(rest,new T.Vector3(1,0,0))
 return blank
}
// The hoop is enamelled teal; a dearer net repaints that enamel and leaves the
// cord that ties the mesh on in its own colour.
const rims=new Map<number,T.BufferGeometry>()
export function rimGeometry(i:number){
 const plain=atelierGeometry('rim')
 if(!i)return plain
 let g=rims.get(i)
 if(!g){
  g=plain.clone();rims.set(i,g)
  const c=g.getAttribute('color'),next=new T.Color(tackle.net[i]!.color)
  for(let k=0;k<c.count;k++)if(c.getZ(k)>c.getX(k)*1.4){const shade=c.getZ(k)/.26;c.setXYZ(k,next.r*Math.min(1,shade),next.g*Math.min(1,shade),next.b*Math.min(1,shade))}
 }
 return g
}
export function netRim(i:number){const mesh=atelierMesh('rim');mesh.geometry=rimGeometry(i);return mesh}
