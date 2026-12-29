import * as T from 'three'
import {parkArch,parkFountain,parkGazebo,parkTopiary} from '../../../world/homestead/hill-park.ts'
import {lathe} from '../../grand-station/kit.ts'
import type {Joiner} from '../../house-kit.ts'
import {atelierMesh} from '../../atelier.ts'
import {batch,group} from '../../toys.ts'
import {waterMaterial} from '../../waterpark/parts.ts'
import {onParkTrack} from './track.ts'

const {PI,cos,sin}=Math
const pale=0xe9e0cf,kerb=[0xe6dcc8,0xd2c6b2,0xddd1bb],leaf=[0x74a95a,0x67994f,0x83b767]
// The village's big round puppy, clipped from a bush and set in a flower bed.
export function topiary(k:Joiner,y:number){
 const {x,z,r}=parkTopiary
 k.within(x,y,z,{},()=>{
  for(let i=0;i<18;i++){const a=i/18*PI*2;k.box(kerb[i%3]!,r*cos(a),.08,r*sin(a),.24,.26,.47,{ry:-a},.06)}
  k.pole(0x87603f,0,.05,0,r-.06,.2)
  k.ball(leaf[0]!,0,.62,0,.72,.62,.62);for(const s of [-1,1])k.ball(leaf[1]!,s*.42,.3,.42,.25,.2,.32)
  k.ball(leaf[0]!,0,1.5,0,.82,.72,.7)
  for(const s of [-1,1]){
   k.ball(leaf[1]!,s*.86,1.62,-.02,.26,.42,.24,{rz:s*.5})
   k.ball(0x2f3b2c,s*.29,1.62,.62,.085,.1,.06);k.ball(0xfff8ec,s*.27,1.66,.675,.028)
  }
  k.ball(leaf[2]!,0,1.33,.55,.36,.25,.26);k.ball(0x3a3330,0,1.44,.8,.1,.07,.06)
  k.ball(0xf08a8a,0,1.25,.78,.15,.055,.06)
  // A bow of real blossoms round the neck.
  for(let i=0;i<9;i++){const a=PI*(i+.5)/9;k.ball(i%2?0xffd37a:0xff9fb0,.56*cos(a),.98-.06*sin(a),.52*sin(a)+.06,.085)}
  for(let i=0;i<26;i++){
   const a=i/26*PI*2,q=1.02+.17*(i%2),h=.3+.05*sin(i*2.1)
   k.pole(0x588041,q*cos(a),h-.08,q*sin(a),.018,.24);k.ball([0xff8fab,0xfff3e2,0xffd061][i%3]!,q*cos(a),h+.08,q*sin(a),.1,.085,.1)
  }
 })
}
export function fountainStone(k:Joiner,y:number){
 const {x,z,r}=parkFountain
 lathe(k,pale,x,y-.04,z,[[r+.06,0],[r-.02,.1],[r-.03,.36],[r+.05,.44],[r,.5],[r-.2,.5],[r-.27,.42],[r-.3,.1],[0,.1]],36,p=>1-.07*(Math.floor(Math.atan2(p.z,p.x)*18/PI+36)%2))
 lathe(k,0xddd1bb,x,y,z,[[0,.06],[.52,.06],[.5,.2],[.24,.34],[.17,.8],[.26,.98],[.98,1.2],[1.05,1.28],[.98,1.3],[.3,1.14],[.13,1.16],[.11,1.62],[.2,1.7],[.42,1.78],[.42,1.84],[0,1.8]],28)
 k.ball(0xeab54c,x,y+1.93,z,.13)
 // Lily pads rest on the pool, clear of the falling water.
 for(let i=0;i<5;i++){const a=i*1.31+.4,u=x+1.72*cos(a),v=z+1.72*sin(a);k.pole(i%2?0x6fae62:0x86bf6e,u,y+.355,v,.17+.03*(i%3),.02);if(i%2===0)for(let j=0;j<6;j++)k.ball(j?0xffc3d3:0xffe08a,u+(j?.065*cos(j*1.257):0),y+.4,v+(j?.065*sin(j*1.257):0),.05,.045,.05)}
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
// Loose drifts of the island's own flowers beside the park's edges.
export function parkFlowers(root:T.Object3D,y:number){
 const beds=group(root as T.Group),put=(x:number,z:number,i:number)=>{
  if(onParkTrack(x,z))return
  const m=atelierMesh('posy');m.position.set(x,y,z);m.rotation.y=i*2.3;m.scale.multiplyScalar(.85+.25*sin(i*1.7));beds.add(m)
 }
 for(let i=0;i<22;i++){const a=i/22*PI*2;if(Math.abs(cos(a))>.35||sin(a)<0)put(parkFountain.x+(parkFountain.r+.42)*cos(a),parkFountain.z+(parkFountain.r+.42)*sin(a),i)}
 for(let i=0;i<20;i++){const a=i/20*PI*2;if(Math.abs(sin(a))<.75)put(parkGazebo.x+2.95*cos(a),parkGazebo.z+2.95*sin(a),i+31)}
 for(const s of [-1,1])for(let i=0;i<5;i++)put(parkArch.x+.62*cos(i*1.25),parkArch.z+s*(parkArch.half+.28+.3*Math.abs(sin(i*1.25))),i+57)
 batch(beds)
}
