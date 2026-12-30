import * as T from 'three'
import {kit,type Kit} from '../city/city-kit.ts'
import {catenary,ink,track} from '../atlas/journey-country.ts'
import {lightsUp} from '../sky/nightfall.ts'

// Scenery of the crossing. The viaduct repeats every 126 (piers every 9, lamps
// every 18, masts every 14) and the islets every 240, so both can be moved
// ahead of the train without anyone seeing the join.
const {PI,sin}=Math
export const spanPeriod=126,spanLength=504,isletPeriod=240,pierStep=9
const deck=0xd9d2c2,curb=0xe8e2d4,leg=0xc9c3b6
export function viaduct(){
 const root=new T.Group(),k=kit(),lamps=kit(),mid=spanLength/2
 root.name='ride-viaduct'
 k.box(deck,mid,-.4,0,spanLength,.8,4.6)
 for(const s of [-1,1]){
  k.box(curb,mid,.42,s*2.2,spanLength,.44,.24);k.box(0xf4efe3,mid,.68,s*2.2,spanLength,.08,.36)
  for(let x=1.5;x<spanLength;x+=3)k.box(deck,x,.42,s*2.34,.34,.5,.1)
 }
 for(let x=6;x<spanLength;x+=pierStep){
  k.cyl(leg,x,-2.3,0,1.25,3,12,.78);k.cyl(0xb4ad9e,x,-3.1,0,1.55,.7,12,.9);k.box(leg,x,-.95,0,1.7,.32,4.5)
  const arc=new T.TorusGeometry(4.5,.4,6,16,PI);for(const s of [-1,1])k.geo(arc,deck,x+4.5,-5.3,s*1.9)
 }
 for(let x=9;x<spanLength;x+=18){
  k.cyl(ink,x,1.75,2.2,.06,2.2,8);k.box(ink,x,2.85,2.05,.05,.05,.36);k.cyl(ink,x,2.8,1.9,.2,.1,10,.4)
  lamps.ball(0xfff1c2,x,2.66,1.9,.15,.17,.15,8)
 }
 track(k,0,spanLength);catenary(k,6,spanLength-8)
 root.add(k.mesh('ride-viaduct-stone'),lamps.mesh('ride-viaduct-lamps',glowing()));return root
}
export const glowing=()=>lightsUp(new T.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:0xffc46b,emissiveIntensity:0}),{emissive:[.12,1.7]})

function pine(k:Kit,x:number,y:number,z:number,s:number){
 k.cyl(0x7f5a3c,x,y+.5*s,z,.13*s,1.1*s,6,.7)
 for(let i=0;i<3;i++)k.cyl([0x3f7f55,0x4b8f5c,0x5a9f63][i]!,x,y+(1.2+i*.75)*s,z,(1.05-i*.27)*s,1.15*s,8,.06)
}
function islet(k:Kit,x:number,z:number,r:number,seed:number){
 k.ball(0xe8d8ae,x,-3.3,z,r*1.35,.55,r*1.2,14)
 k.ball(0x9a8f80,x,-3.2,z,r*1.05,r*.42,r*.9,11);k.ball(0x86ad62,x,-3.1+r*.14,z,r*.92,r*.42,r*.78,12)
 for(let i=0;i<5;i++){const a=i*2.4+seed,d=r*(.12+.11*i);pine(k,x+sin(a)*d,-3.2+r*(.52-.05*i),z+sin(a+PI/2)*d*.8,.9+.22*((i+seed)%3))}
 for(let i=0;i<4;i++){const a=i*1.7+seed*2;k.ball(0x8b8a84,x+sin(a)*r*1.4,-3.2,z+sin(a+PI/2)*r*1.25,.7+.3*(i%2),.55,.6,7)}
}
/** One stretch of islets, a lighthouse and sails, dressed for both sides of the line. */
export function islets(){
 const root=new T.Group(),k=kit(),lamps=kit();root.name='ride-islets'
 islet(k,24,-52,11,1);islet(k,118,-38,6,3);islet(k,196,-74,15,2);islet(k,70,62,9,4);islet(k,168,46,6,5)
 k.ball(0x8b8a84,150,-3.3,-58,6.5,3,4.6,9)
 for(let i=0;i<4;i++)k.cyl(i%2?0xe8585a:0xfaf7ef,150,-1+i*1.6,-58,1.15-i*.11,1.6,14,.92)
 k.cyl(0xfaf7ef,150,5.1,-58,1,.16,14);k.cyl(0xe8585a,150,6.7,-58,.85,.6,12,.08);lamps.cyl(0xfff6d0,150,5.8,-58,.55,1.2,10)
 for(const [x,z,c] of [[48,-26,0xe8585a],[92,27,0x3f9e98],[216,34,0xffd36a]] as const){
  k.box(0xfaf7ef,x,-2.75,z,3.2,.6,1.1);k.box(c,x,-2.48,z,3.3,.12,1.16);k.cyl(0x8a6542,x,0,z,.06,5.2,6)
  const sail=new T.BufferGeometry().setFromPoints([[.1,-2,0],[2,-2,0],[.1,2.3,0],[-.1,-2,0],[-.1,1.7,0],[-1.4,-2,0]].map(p=>new T.Vector3(...p as [number,number,number])))
  sail.computeVertexNormals();k.geo(sail,0xfffdf6,x,0,z);k.geo(sail,0xfffdf6,x,0,z,1,1,-1,0,0,0)
 }
 root.add(k.mesh('ride-islet-land',new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide})),lamps.mesh('ride-islet-lamp',glowing()));return root
}
