import * as T from 'three'
import {box,shape,group,batch} from '../pets/toys.ts'
import {waterparkDeck as deck} from '../../world/waterpark/waterpark.ts'
import {bucketCycle,bucketTilt,splashIsland as isle,splashMushrooms,splashTower as tower} from '../../world/waterpark/waterpark-west.ts'
import {aqua,coral,cream,navy,poolClock,teal,wood} from './parts.ts'

const tube=new T.CylinderGeometry(1,1,1,16)
// Falling water: streaks that run down an open sheet.
let falling:T.MeshBasicMaterial|undefined
export function fallingWater(){
 if(falling)return falling
 falling=new T.MeshBasicMaterial({color:0xc9f6fb,transparent:true,opacity:.62,depthWrite:false,side:T.DoubleSide})
 falling.onBeforeCompile=s=>{
  s.uniforms.parkTime=poolClock
  s.vertexShader='varying vec2 fallUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfallUV=uv;')
  s.fragmentShader='uniform float parkTime;varying vec2 fallUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float lane=sin(fallUV.x*88.)+.6*sin(fallUV.x*37.+1.7);
   float run=sin(fallUV.y*9.+parkTime*8.+lane*2.4);
   diffuseColor.a*=smoothstep(-.9,1.4,lane+run)*(.45+.55*fallUV.y);`)
 }
 falling.customProgramCacheKey=()=>'park-falling'
 return falling
}
function mushroom(root:T.Group,x:number,z:number,r:number,c:number){
 const high=2.35
 shape(root,tube,cream,x,deck.y+high/2,z,.15,high,.15)
 const cap=new T.LatheGeometry(([[0,.52],[.34,.49],[.68,.36],[.93,.14],[1,0],[.95,-.05],[.5,-.01],[.16,-.06]] as const).map(([a,b])=>new T.Vector2(a*r,b)),28)
 shape(root,cap,c,x,deck.y+high,z)
 for(let i=0;i<7;i++){const a=i*.9,q=r*(.35+.32*(i%2)),dot=shape(root,tube,cream,x+q*Math.cos(a),deck.y+high+.5-.32*(q/r)**2,z+q*Math.sin(a),.12,.05,.12);dot.rotation.set(Math.sin(a)*q/r*.6,0,-Math.cos(a)*q/r*.6)}
}
export function splashStand(dry:T.Group){
 for(const [i,m] of splashMushrooms.entries())mushroom(dry,m.x,m.z,m.r,i?0xffc45c:coral)
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   shape(dry,tube,teal,tower.x+a*tower.w,deck.y+2.05,tower.z+b*tower.d,.13,4.1,.13)
   shape(dry,tube,cream,tower.x+a*tower.w,deck.y+.14,tower.z+b*tower.d,.2,.28,.2)
  }
  box(dry,navy,tower.x+a*tower.w,deck.y+4.12,tower.z,.2,.2,tower.d*2+.4)
  box(dry,navy,tower.x+a*tower.w,deck.y+4.45,tower.z,.24,.6,.36)
  box(dry,cream,tower.x,deck.y+3.45,tower.z+a*tower.d,tower.w*2,.09,.09)
 }
 // Net to clamber over and coloured flags between the posts.
 for(let i=-4;i<=4;i++)box(dry,cream,tower.x+i*.33,deck.y+1.05,tower.z-tower.d,.05,2.1,.05)
 for(let j=1;j<6;j++)box(dry,cream,tower.x,deck.y+j*.37,tower.z-tower.d,tower.w*2,.05,.05)
 for(let i=-3;i<=3;i++)box(dry,[coral,cream,aqua][(i+3)%3]!,tower.x+i*.42,deck.y+3.26,tower.z+tower.d,.3,.34,.04).rotation.z=.08*i
 // A tiled ring marks where the bucket lands.
 for(let i=0;i<20;i++){const a=i*Math.PI/10;box(dry,i%2?aqua:cream,tower.x+1.05*Math.cos(a),deck.y+.012,tower.z+1.05*Math.sin(a),.31,.03,.2).rotation.y=-a+Math.PI/2}
}
export function splashWater(root:T.Group){
 const bucket=group(root,tower.x,deck.y+4.45,tower.z),wall=new T.LatheGeometry(([[0,-.62],[.56,-.6],[.62,-.5],[.78,.42],[.84,.44],[.84,.5],[.72,.5],[.56,-.46],[0,-.48]] as const).map(([a,b])=>new T.Vector2(a,b)),28)
 shape(bucket,wall,0xf2b340,0,0,0);shape(bucket,new T.TorusGeometry(.71,.045,6,28),coral,0,.05,0).rotation.x=Math.PI/2
 shape(bucket,tube,wood,0,.08,0,.06,tower.w*2,.06).rotation.z=Math.PI/2
 batch(bucket);bucket.name='tipping-bucket'
 const inside=new T.Mesh(new T.CircleGeometry(.68,24),new T.MeshStandardMaterial({color:0x58d2df,roughness:.2}));inside.rotation.x=-Math.PI/2;bucket.add(inside)
 const pour=new T.Mesh(new T.CylinderGeometry(.42,.95,1,20,1,true),fallingWater());pour.name='bucket-pour';root.add(pour)
 const splash=new T.Mesh(new T.RingGeometry(.2,1,28),new T.MeshBasicMaterial({color:0xf2ffff,transparent:true,opacity:.7,depthWrite:false}));splash.rotation.x=-Math.PI/2;root.add(splash)
 for(const m of splashMushrooms){
  const veil=new T.Mesh(new T.CylinderGeometry(m.r*.98,m.r*1.08,2.3,32,1,true),fallingWater());veil.position.set(m.x,deck.y+1.17,m.z);root.add(veil)
 }
 // Jets leap from the floor in turn.
 const jets=[[isle.left+1.1,isle.front-1.1],[isle.left+2.6,isle.front-1],[isle.left+4.1,isle.front-1.1],[isle.right-1.1,isle.back+1],[isle.right-2.6,isle.back+.9],[isle.right-1.2,isle.back+2.5]].map(([x,z])=>{
  const jet=new T.Mesh(new T.CylinderGeometry(.13,.05,1,10,1,true),fallingWater());jet.position.set(x!,0,z!);root.add(jet);return jet
 })
 return (t:number)=>{
  const p=(t%bucketCycle+bucketCycle)%bucketCycle,tilt=bucketTilt(t),fall=Math.max(0,Math.min(1,(p-10)/.35)),gone=Math.max(0,Math.min(1,(p-11.1)/.5))
  bucket.rotation.x=tilt+.02*Math.sin(t*2)*(p/bucketCycle)
  inside.visible=tilt<.4;inside.position.y=-.38+.78*Math.min(1,p/9.4);inside.scale.setScalar(.84+.17*Math.min(1,p/9.4))
  pour.visible=fall>0&&gone<1
  const high=4.1*fall*(1-gone)
  pour.scale.set(1,Math.max(.01,high),1);pour.position.set(tower.x,deck.y+4.1*(1-gone)-high/2,tower.z+.45)
  splash.visible=p>10.3;const s=Math.max(.01,(p-10.3)*1.5);splash.scale.setScalar(s);splash.position.set(tower.x,deck.y+.04,tower.z+.45);splash.material.opacity=Math.max(0,.75-(p-10.3)*.45)
  jets.forEach((jet,i)=>{const h=1.5*Math.max(.02,Math.sin(t*1.5-i*.9))**.7;jet.visible=h>.15;jet.scale.y=h;jet.position.y=deck.y+h/2})
 }
}
