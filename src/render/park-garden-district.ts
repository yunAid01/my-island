import * as T from 'three'
import {gardenBeds,gardenBridge,gardenLand,gardenPosts,gardenSite} from '../world/park-garden-district.ts'
import {shape} from './toys.ts'
import {paint} from './park-island.ts'
const cube=new T.BoxGeometry(),pi=Math.PI
const cream=0xffebc2,stone=0xc5b18d,teal=0x3d827d,cedar=0x956240,rose=0xe87892
const block=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(g,cube,c,x,y,z,w,h,d)
const disc=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(g,new T.CylinderGeometry(1,1,1,48),c,x,y,z,w,h,d)
// One baked mesh for each terrain/landmark component, shared materials and no run-time updates.
export function gardenDistrict(scene:T.Scene){
 const terrain=new T.Group(),trail=new T.Group(),landmark=new T.Group(),plantings=new T.Group()
 const {x,z,rx,rz}=gardenLand
 disc(terrain,0xffe0a3,x,-.43,z,rx+.65,.25,rz+.65)
 disc(terrain,0xa6c877,x,-.22,z,rx,.28,rz)
 disc(terrain,0xb4d495,x,-.1,z,rx-.07,.05,rz-.07)
 const {left,right,z:bridgeZ,half}=gardenBridge
 // Deck is exactly at the park walking plane. Piles reach down into the shallows.
 block(trail,cedar,(left+right)/2,-.19,bridgeZ,right-left,.35,half*2)
 for(let v=left;v<right;v+=.56)block(trail,v%2<1?0xd9b888:0xc6a272,v+.27,-.035,bridgeZ,.53,.055,half*2-.14)
 for(const s of [-1,1]){
  for(let v=left+.25;v<right;v+=2.4)block(trail,cedar,v,-.14,bridgeZ+s*(half-.17),.24,1.55,.25)
  block(trail,cream,(left+right)/2,.57,bridgeZ+s*(half-.17),right-left,.13,.18)
  block(trail,cedar,(left+right)/2,.24,bridgeZ+s*(half-.17),right-left,.09,.13)
 }
 // Wide pale ribbon, with inset pavers, separates walking from the planted terraces.
 block(trail,stone,91,-.045,0,13,.05,4.9)
 block(trail,stone,103,-.045,-2.5,12,.05,5.2)
 for(let u=84;u<97.5;u+=.9)for(let k=-2;k<=2;k++)block(trail,cream,u,-.013,k*.9,.86,.025,.86)
 for(let u=97;u<=108.5;u+=.9)for(let k=-4;k<=0;k++)block(trail,cream,u,-.013,k*.9,.86,.025,.86)
 // Leaf-pattern planters: elevated planted beds are solid, never walking surfaces.
 const leaf=new T.IcosahedronGeometry(1,1),bloom=new T.IcosahedronGeometry(1,0)
 for(const [i,b] of gardenBeds.entries()){
  block(plantings,stone,b.x,.16,b.z,b.w,.45,b.d)
  block(plantings,0x806442,b.x,.43,b.z,b.w-.38,.12,b.d-.38)
  for(const s of [-1,1]){
   block(plantings,cream,b.x+s*(b.w/2-.15),.45,b.z,.23,.13,b.d)
   block(plantings,cream,b.x,.45,b.z+s*(b.d/2-.15),b.w,.13,.23)
  }
  for(let a=0;a<Math.floor(b.w/.6);a++)for(let d=0;d<Math.floor(b.d/.65);d++){
   const px=b.x-b.w/2+.45+a*.6,pz=b.z-b.d/2+.4+d*.65
   const tint=[0x497a51,0x6d9957,0x85a65e][(a+d)%3]!
   shape(plantings,leaf,tint,px,.61,pz,.22,.24,.23)
   if((a+d)%3===0)shape(plantings,bloom,[rose,0xf9d46a,0xf5eee1,0xb69bd8][i]!,px,.82,pz,.16,.13,.16)
  }
 }
 // Distinct shell-roof pavilion, continuous level floor and four solid posts.
 block(landmark,0xd9b88b,gardenSite.x,-.04,gardenSite.z,6.9,.08,6.8)
 for(const p of gardenPosts){
  block(landmark,stone,p.x,.16,p.z,.66,.38,.66)
  block(landmark,cream,p.x,1.75,p.z,.38,3.0,.38)
  block(landmark,teal,p.x,3.22,p.z,.57,.21,.57)
 }
 const roof=new T.ConeGeometry(1,1,8)
 shape(landmark,roof,teal,gardenSite.x,4.12,gardenSite.z,4.76,1.58,4.76).rotation.y=pi/8
 shape(landmark,roof,0x79bcb0,gardenSite.x,4.92,gardenSite.z,3.15,.65,3.15).rotation.y=pi/8
 shape(landmark,bloom,0xeec65d,gardenSite.x,5.48,gardenSite.z,.37,.45,.37)
 // Slatted rail along the rear, matching solid collision bed behind each approach.
 for(let k=0;k<8;k++)block(landmark,cream,100.55+k*.7,.53,-11.5,.13,1.03,.15)
 block(landmark,teal,gardenSite.x,.97,-11.5,5.6,.13,.19)
 // Low-cost milestone arch at the connector, not on the walking lane.
 for(const s of [-1,1]){
  block(landmark,stone,80.2,.17,s*3.25,.54,.42,.54)
  block(landmark,teal,80.2,1.46,s*3.25,.28,2.6,.28)
 }
 block(landmark,cream,80.2,2.83,0,.48,.21,6.9)
 block(landmark,teal,80.2,3.13,0,.5,.45,2.4)
 for(const [g,name] of [[terrain,'park-garden-land'],[trail,'park-garden-trail'],[landmark,'park-garden-pavilion'],[plantings,'park-garden-terraces']] as const){
  const mesh=paint(g,name);mesh.castShadow=name==='park-garden-pavilion';scene.add(mesh)
 }
}