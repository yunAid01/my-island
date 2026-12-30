import * as T from 'three'
import {box,group,shape,batch} from '../pets/toys.ts'
import {species,type Species,type Stage} from '../../world/construction/garden.ts'
const soil=0x82634e,stem=0x5e9058,wood=0x8b684b,pot=0xbb9f75,cream=0xe9dcc2
const cyl=new T.CylinderGeometry(.5,.5,1,10),cone=new T.ConeGeometry(.5,1,12)
const gem=new T.IcosahedronGeometry(.5,0)
const leaf=(()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.28,.30,0,.85);s.quadraticCurveTo(-.3,.32,0,0);return new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.015,bevelSegments:1,steps:1})})()
const canopy=new T.DodecahedronGeometry(.5,0)
const petal=(()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.38,.32,0,.60);s.quadraticCurveTo(-.31,.32,0,0);return new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,steps:1})})()
function branch(g:T.Group,a:T.Vector3,b:T.Vector3,width:number,c:number){const v=b.clone().sub(a),mid=a.clone().lerp(b,.5);const m=shape(g,cyl,c,mid.x,mid.y,mid.z,width,v.length(),width);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())}
function bloom(g:T.Group,x:number,y:number,z:number,c:number,r=.55){
 const flower=group(g,x,y,z);flower.rotation.x=-.32
 for(let i=0;i<6;i++)shape(flower,petal,c,0,0,0,r,r,r).rotation.z=i*Math.PI/3
 shape(flower,gem,0xffd588,0,0,.05,.22,.22,.13)
}
export function botanicalPlant(parent:T.Object3D,id:Species,stage:Stage,wild=false){
 const spec=species[id],g=group(parent)
 if(!wild){box(g,pot,0,.11,0,1.3,.22,1.12);box(g,soil,0,.23,0,1.17,.10,.98)
 // Exhibit label is a physically supported small sign.
 box(g,wood,.43,.44,.43,.075,.36,.075);box(g,cream,.43,.64,.43,.33,.22,.07)}
 if(stage==='seed'){
  shape(g,gem,wood,0,.30,0,.18,.13,.15)
 }else if(stage==='sprout'){
  shape(g,cyl,stem,0,.47,0,.08,.40,.08)
  for(const s of [-1,1])shape(g,leaf,spec.color,0,.51,0,.55,.55,.55).rotation.z=-s*.7
 }else {
 const base=new T.Vector3(0,.28,0)
 if(spec.shape==='tree'||spec.shape==='pine'){
  branch(g,base,new T.Vector3(0,1.85,0),.21,wood)
  if(spec.shape==='pine')for(let i=0;i<3;i++)shape(g,cone,spec.color,0,.94+i*.55,0,1.24-i*.25,1.14,1.14-i*.2)
  else {
   for(let i=0;i<5;i++){const theta=i*2.4,x=Math.sin(theta)*.53,z=Math.cos(theta)*.49,y=1.45+(i%3)*.17;branch(g,new T.Vector3(0,1.07,0),new T.Vector3(x,y,z),.09,wood);shape(g,canopy,spec.color,x,y+.28,z,.9,1.08,.93)}
   shape(g,canopy,spec.color,0,2.10,0,1.18,1.14,1.16)
  }
 }else if(spec.shape==='succulent'){
  for(let i=0;i<7;i++){const a=i*2.4;const l=shape(g,leaf,spec.color,0,.30,0,.91,1.28,.9);l.rotation.set(.35, a, Math.sin(a)*.8)}
  shape(g,cyl,stem,0,.91,0,.09,1.24,.09);if(stage==='flower')bloom(g,0,1.54,0,0xf5b379,.4)
 }else if(spec.shape==='fern'){
  for(let i=0;i<6;i++){const a=i*Math.PI/3,tip=new T.Vector3(Math.sin(a)*.7,1.30,Math.cos(a)*.7);branch(g,base,tip,.045,stem)
   for(let j=1;j<5;j++){const p=base.clone().lerp(tip,j/5);for(const s of [-1,1]){const leafMesh=shape(g,leaf,spec.color,p.x,p.y,p.z,.44,.45,.44);leafMesh.rotation.set(.1,a+s*.75,s*.65)}}}
 }else {
  const n=spec.shape==='vine'?4:3
  for(let i=0;i<n;i++){const a=i*2.4,x=Math.sin(a)*.35,z=Math.cos(a)*.29,h=1.08+i*.20,tip=new T.Vector3(x,h,z)
   branch(g,base,tip,.065,stem);const l=shape(g,leaf,stem,x*.5,.62,z*.5,.64,.64,.64);l.rotation.z=.65*(i%2?1:-1);if(stage==='flower')bloom(g,x,h,z,spec.color,.56);else shape(g,gem,stem,x,h,z,.17,.17,.17)
  }
 }
 }
 batch(g,true);return g
}
