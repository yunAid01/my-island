import * as T from 'three'
import {parkBeds,parkFountain,parkTopiaries,parkTrees} from '../../../world/homestead/park-plan.ts'
import {lathe} from '../../grand-station/kit.ts'
import type {Joiner} from '../../parts/house-kit.ts'
import {group} from '../../pets/toys.ts'
import {waterMaterial} from '../../waterpark/parts.ts'

const {PI,cos,sin}=Math
const pale=0xf1e8d8,leaf=[0x82b863,0x78ae5b,0x93c873],petal=[0xff8fab,0xfff6e6,0xffd061]
// Light on triangles: a hundred of them stand in the beds.
const bloom=new T.SphereGeometry(1,6,4),blade=new T.OctahedronGeometry(1),stem=new T.CylinderGeometry(1,1,1,4,1,true)
const scaled=(g:T.BufferGeometry,w:number,h:number,d:number)=>g.clone().scale(w,h,d)
const parts=[scaled(stem,.018,.36,.018),scaled(bloom,.085,.115,.085),scaled(blade,.035,.17,.06)] as const
function tulip(k:Joiner,x:number,y:number,z:number,c:number){
 k.put(parts[0],0x5f9347,x,y+.17,z);k.put(parts[1],c,x,y+.4,z);for(const s of [-1,1])k.put(parts[2],0x6da553,x+s*.07,y+.13,z,{rz:-s*.45})
}
// Tulips in even rows, one colour to a row.
export function flowerBeds(k:Joiner,y:number){
 for(const [b,[x,z,w,d]] of parkBeds.entries())for(const [j,v] of [-.22,.22].entries())for(let i=0;i<9;i++)tulip(k,x+(i-4)*(w-.3)/4.2,y+.12,z+v*d*2,petal[(j+b)%3]!)
}
// The village's big round puppy, clipped from a bush, with two small ones at
// its sides: they wait at the end of the west walk.
export function topiaries(k:Joiner,stoneWork:Joiner,green:Joiner,y:number){for(const [x,z,half] of parkTopiaries)puppy(k,stoneWork,green,x,y,z,half)}
function puppy(k:Joiner,stoneWork:Joiner,green:Joiner,x:number,y:number,z:number,wide:number){
 const half=1.35,size=wide/half
 const at=(q:Joiner,build:()=>void)=>q.within(x,y,z,{ry:PI/2},build,size)
 at(stoneWork,()=>{
  for(const s of [-1,1]){stoneWork.box(pale,0,.1,s*(half-.1),half*2,.28,.2,undefined,.02);stoneWork.box(pale,s*(half-.1),.1,0,.2,.28,half*2-.4,undefined,.02)}
  stoneWork.box(0x7d5a40,0,.05,0,half*2-.3,.2,half*2-.3,undefined,0)
 })
 at(green,()=>{
  const fine=new T.SphereGeometry(1,16,10),blob=(c:number,a:number,b:number,q:number,w:number,h:number,d:number,rz=0)=>green.put(fine.clone().scale(w,h,d),c,a,b,q,{rz},.01)
  blob(leaf[0]!,0,.66,0,.68,.62,.6);blob(leaf[0]!,0,1.52,0,.8,.7,.68)
  for(const s of [-1,1]){blob(leaf[1]!,s*.38,.32,.42,.23,.2,.3);blob(leaf[1]!,s*.84,1.6,-.02,.25,.42,.24,s*.5)}
  blob(leaf[2]!,0,1.35,.53,.35,.24,.25);fine.dispose()
 })
 at(k,()=>{
  for(const s of [-1,1]){k.ball(0x2f3b2c,s*.29,1.64,.6,.085,.1,.06);k.ball(0xfff8ec,s*.27,1.68,.655,.028)}
  k.ball(0x3a3330,0,1.46,.77,.1,.07,.06);k.ball(0xf08a8a,0,1.27,.75,.15,.055,.06)
  // A red collar with one gold bell.
  k.within(0,.98,.02,{},()=>k.tube(0xd96a5b,.07,Array.from({length:17},(_,i):[number,number,number]=>[.57*cos(i*PI/8),0,.52*sin(i*PI/8)]),6))
  k.ball(0xeab54c,0,.93,.6,.09)
  for(const s of [-1,1])for(const e of [-1,1])tulip(k,s*(half-.42),.14,e*(half-.42),petal[0]!)
 })
}
// Three clipped tiers on a straight stem.
export function clippedTrees(k:Joiner,green:Joiner,y:number){
 for(const [x,z] of parkTrees){
  k.pole(0x8a5c3c,x,y+.5,z,.1,1)
  for(const [i,[w,low,h]] of ([[1,.72,.62],[.76,1.42,.56],[.5,2.04,.58]] as const).entries()){
   const g=new T.LatheGeometry([[0,0],[.82,0],[.96,.1],[1,.3],[.9,.62],[.62,.88],[.3,.98],[0,1]].map(([r,v])=>new T.Vector2(r!*w,v!*h)),22);green.put(g,leaf[i]!,x,y+low,z,undefined,.01);g.dispose()
  }
 }
}
export function fountainStone(k:Joiner,green:Joiner,y:number){
 const {x,z,r}=parkFountain
 lathe(k,pale,x,y-.04,z,[[r+.06,0],[r+.06,.1],[r-.02,.14],[r-.03,.36],[r+.05,.42],[r+.04,.5],[r-.2,.52],[r-.27,.44],[r-.3,.1],[0,.1]],48)
 lathe(k,pale,x,y,z,[[0,.06],[.52,.06],[.5,.2],[.24,.34],[.17,.8],[.26,.98],[.98,1.2],[1.05,1.28],[.98,1.3],[.3,1.14],[.13,1.16],[.11,1.62],[.2,1.7],[.42,1.78],[.42,1.84],[0,1.8]],32)
 k.ball(pale,x,y+1.93,z,.13)
 // Four lily pads, one to each side, clear of the falling water.
 for(let i=0;i<4;i++){const a=(i+.5)*PI/2;green.pole(leaf[i%2]!,x+(r-.6)*cos(a),y+.355,z+(r-.6)*sin(a),.2,.02)}
}
// Water falls from the bowl's lip: every drop follows a plain throw.
export function fountainWater(root:T.Object3D,y:number){
 const {x,z,r}=parkFountain,g=group(root as T.Group,x,y,z);g.name='hill-park-water'
 const water=waterMaterial()
 for(const [radius,h] of [[r-.24,.34],[.95,1.235]] as const){const pool=new T.Mesh(new T.CircleGeometry(radius,32),water);pool.rotation.x=-PI/2;pool.position.y=h;g.add(pool)}
 const count=84,drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshStandardMaterial({color:0xd8f6fb,roughness:.12,transparent:true,opacity:.8}),count),at=new T.Matrix4()
 drops.frustumCulled=false;drops.castShadow=false;g.add(drops)
 return (t:number)=>{
  for(let i=0;i<count;i++){
   const top=i%3===0,a=i*2.39996,from=top?.36:1.02,start=top?1.82:1.27,end=top?1.24:.34,out=top?.62:.45
   const fall=Math.sqrt(2*(start-end)/9.8),s=((t*(top?1.05:.9)+i*.618)%1)*fall,d=from+out*s,size=.026+.014*sin(i*3.1)
   drops.setMatrixAt(i,at.makeScale(size,size*1.7,size).setPosition(d*cos(a),start-4.9*s*s,d*sin(a)))
  }
  drops.instanceMatrix.needsUpdate=true
 }
}
