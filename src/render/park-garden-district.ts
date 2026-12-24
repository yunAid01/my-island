import * as T from 'three'
import {gardenBeds,gardenBridge,gardenLand,gardenPosts,gardenSite} from '../world/park-garden-district.ts'
import {shape} from './toys.ts'
import {parkNativeRoof} from './park-roof-native.ts'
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
 // Soft, deterministic grass colour over the flat walking plane. Only one
 // indexed mesh, with fine curved lawn bands instead of a monotone slab.
 const lawn=new T.BufferGeometry(),pos:number[]=[],colors:number[]=[],indices:number[]=[]
 const shade=new T.Color(),deep=new T.Color(0x789a69),light=new T.Color(0xb9d99a),rings=22,segments=64
 for(let r=0;r<=rings;r++)for(let s=0;s<=segments;s++){
  const a=s/segments*pi*2,k=r/rings*.999,px=x+Math.cos(a)*rx*k,pz=z+Math.sin(a)*rz*k
  pos.push(px,-.071,pz)
  shade.copy(deep).lerp(light,.60+.17*Math.sin(px*.38+Math.cos(pz*.17)*1.5)+.16*Math.cos(pz*.61)*Math.sin(px*.41))
  colors.push(shade.r,shade.g,shade.b)
  if(r<rings&&s<segments){const i=r*(segments+1)+s;indices.push(i,i+1,i+segments+1,i+1,i+segments+2,i+segments+1)}
 }
 lawn.setAttribute('position',new T.Float32BufferAttribute(pos,3));lawn.setAttribute('color',new T.Float32BufferAttribute(colors,3));lawn.setIndex(indices);lawn.computeVertexNormals()
 const lawnMesh=new T.Mesh(lawn,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}));lawnMesh.name='park-garden-lawn';scene.add(lawnMesh)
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
 const leaf=new T.IcosahedronGeometry(1,0),bloom=new T.IcosahedronGeometry(1,0)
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
   const sway=.14*Math.sin(a*2.6+d*1.9),h=.68+.1*Math.sin(a*4.3+d*3.1)
   shape(plantings,leaf,tint,px-.11,h-.08,pz,.17,.18,.1).rotation.z=.65
   shape(plantings,leaf,0x6b9657,px+.11,h-.07,pz,.16,.19,.11).rotation.z=-.65
   if((a+d)%3===0){
    block(plantings,0x4d794d,px+sway*.5,.61,pz,.045,.32,.045)
    const cx=px+sway,cy=h+.18,col=[rose,0xf9d46a,0xf5eee1,0xb69bd8][i]!
    for(let k=0;k<5;k++){
     const a=k*pi*2/5+sway
     shape(plantings,bloom,col,cx+.105*Math.cos(a),cy+.035*Math.sin(a*2),pz+.105*Math.sin(a),.095,.066,.095)
    }
    shape(plantings,bloom,0xf8be57,cx,cy+.045,pz,.066,.045,.066)
   }
  }
 }
 // Distinct shell-roof pavilion, continuous level floor and four solid posts.
 block(landmark,0xd9b88b,gardenSite.x,-.04,gardenSite.z,6.9,.08,6.8)
 for(const p of gardenPosts){
  block(landmark,stone,p.x,.16,p.z,.66,.38,.66)
  block(landmark,cream,p.x,1.75,p.z,.38,3.0,.38)
  block(landmark,teal,p.x,3.22,p.z,.57,.21,.57)
  block(landmark,0xe2bd77,p.x,3.38,p.z,.68,.1,.68)
  block(landmark,0xcaab7b,p.x,.42,p.z,.49,.12,.49)
  for(const s of [-1,1])block(landmark,0xe3c699,p.x+s*.21,1.82,p.z,.055,2.37,.41)
 }
 try{scene.add(parkNativeRoof())}catch{
  const roof=new T.ConeGeometry(1,1,8)
  shape(landmark,roof,teal,gardenSite.x,4.12,gardenSite.z,4.76,1.58,4.76).rotation.y=pi/8
  shape(landmark,roof,0x79bcb0,gardenSite.x,4.92,gardenSite.z,3.15,.65,3.15).rotation.y=pi/8
  // Brushed metal ridge ribs and cream eaves make the silhouette read as a
  // patterned pavilion roof rather than overlapping cones.
  for(const [r,y,c] of [[4.76,3.35,0xd9c490],[3.16,4.62,0xebd49d],[.65,5.15,0xedcf82]] as const){
   const rim=shape(landmark,new T.TorusGeometry(r,.075,4,8),c,gardenSite.x,y,gardenSite.z)
   rim.rotation.x=-pi/2;rim.rotation.z=pi/8
  }
  const up=new T.Vector3(0,1,0)
  for(let j=0;j<24;j++){
   const a=pi/8+j*pi/12,edge=Math.cos(pi/8)/Math.cos((j%3)*pi/12-pi/8)
   const from=new T.Vector3(gardenSite.x+4.69*edge*Math.cos(a),3.37,gardenSite.z+4.69*edge*Math.sin(a))
   const to=new T.Vector3(gardenSite.x+2.08*edge*Math.cos(a),4.26,gardenSite.z+2.08*edge*Math.sin(a))
   const v=to.clone().sub(from),mid=from.clone().add(to).multiplyScalar(.5)
   const rib=shape(landmark,new T.CylinderGeometry(.035,.052,v.length(),5),j%3===0?0xd7c391:0x63a49c,mid.x,mid.y,mid.z)
   rib.quaternion.setFromUnitVectors(up,v.normalize())
  }
  shape(landmark,bloom,0xeec65d,gardenSite.x,5.48,gardenSite.z,.37,.45,.37)
 }
 for(const p of gardenPosts){
  shape(landmark,new T.CylinderGeometry(.15,.20,.46,8),0xffe09e,p.x,2.81,p.z)
  block(landmark,teal,p.x,3.1,p.z,.32,.13,.32)
  block(landmark,teal,p.x,2.51,p.z,.29,.1,.29)
 }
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