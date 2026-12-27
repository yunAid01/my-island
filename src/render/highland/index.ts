import {railStairs} from './rail-stairs.ts'
import * as T from 'three'
import {activeCliffGuards,highlandLanes,highlandLevel,highlandOutside,highlandReserved,highlandTrees,stairs,stairY} from '../../world/homestead/highland.ts'
import {hillHamletReserved} from '../../world/residents/club/hill-hamlet.ts'
import {parkLanes} from '../../world/homestead/hill-park.ts'
import {dkrcFlags} from './dkrc-flags.ts'
import {terrainMesh} from '../garden-terrain-sample.ts'
import {northCliffConnectors,guardFoot} from './cliff-connectors.ts'
import {hillPicnic,shoreDescent} from './picnic.ts'
import {districtLane} from '../../world/harbor-district.ts'
import {stationReserved} from '../../world/city.ts'
import {rise,span} from '../../world/harbor.ts'
import {atelierMesh} from '../atelier.ts'
import {lamps} from '../grand-station/kit.ts'
import {joiner,type Joiner} from '../house-kit.ts'
import {wallSign} from '../shop-room.ts'
import {batch,group} from '../toys.ts'

const stone=[0xe6dcc8,0xd2c6b2,0xcbbfae,0xddd1bb],oak=0xb9814f,iron=0x4c5a66,white=0xfff8ec
// One broad flight of stone steps climbs the cliff to the terminal.
function flight(k:Joiner,root:T.Group){
 const {x,half,bottom,top}=stairs,n=40,run=(bottom-top)/n
 for(let i=0;i<n;i++){const z=bottom-(i+.5)*run,y=stairY(z);k.box(stone[(i*3)%4]!,x,y-.16,z,half*2+.1,.42,run+.07,undefined,.03);if(i%2)k.box(0xf3ead6,x,y+.055,z+run*.42,half*2-.1,.03,.07)}
 for(const s of [-1,1])for(let i=0;i<20;i++){
  const z=bottom-(i+.5)*run*2,y=stairY(z),rows=Math.max(1,Math.ceil((y+.5)/.62)),u=x+s*(half+.28)
  for(let r=0;r<rows;r++)k.box(stone[(i+r*2)%4]!,u+.02*Math.sin(i*3+r*5),y+.18-(r+.5)*.62,z,.56,.6,run*2-.03,undefined,.05)
  k.box(0xf6eedd,u,y+.26,z,.7,.16,run*2+.05,{rx:Math.atan2(highlandLevel,bottom-top)})
 }
 const posts:[number,number,number][]=[]
 for(const s of [-1,1])for(let i=0;i<=5;i++){const z=bottom-i*(bottom-top)/5,y=stairY(z),u=x+s*(half+.28);k.box(0xf0e6d2,u,y+.5,z,.62,.5,.62);k.pole(iron,u,y+1.4,z,.05,1.4);k.cone(0x33505e,u,y+2.36,z,.22,.2);posts.push([u,y+2.14,z])
  if(i<5){const z2=z-(bottom-top)/5,y2=stairY(z2);for(const h of [.62,.95])k.tube(h>.8?oak:iron,h>.8?.06:.035,[[u,y+h+.25,z],[u,y2+h+.25,z2]],7);for(let j=1;j<6;j++){const t=j/6;k.pole(iron,u,y+(y2-y)*t+.72,z+(z2-z)*t,.022,.78)}}}
 lamps(root,0xffe6ae,posts,.16,.5,2.6)
 // Flower boxes and a carved arch where the climb begins.
 for(const s of [-1,1])k.pot(0xd98f5a,0x4d9450,s>0?0xff8fab:0xffd04f,x+s*(half+1.05),bottom+.5,1.5)
 for(const s of [-1,1])k.pole(oak,x+s*(half+.28),2.1,bottom+.1,.13,4.2)
 k.tube(oak,.12,[[x-half-.28,4.1,bottom+.1],[x-1.1,4.75,bottom+.1],[x,4.95,bottom+.1],[x+1.1,4.75,bottom+.1],[x+half+.28,4.1,bottom+.1]],10)
 for(let i=0;i<13;i++){const t=i/12*2-1;k.ball([0xff8fab,white,0xffd04f,0x6fae5a][i%4]!,x+t*(half+.2),4.95-.85*t*t+.06*Math.sin(i*4),bottom+.2,.15,.14,.13)}
 wallSign(root,'하늘 언덕 · 꾸익역',2.9,.56,x,4.18,bottom+.14,['#fff8ec','#b9814f','#7a4a2c'])
}
// Flagstones laid by hand from the top step past the terminal to the sea bridge.
type Lane=readonly (readonly [number,number])[]
export type HillPreview={lanes:readonly Lane[],reserved:(x:number,z:number)=>boolean,railGap?:(x:number,z:number)=>boolean,treeMap?:(x:number,z:number)=>readonly [number,number]}
function trail(k:Joiner,extra:readonly Lane[]=[]){
 for(const lane of [...highlandLanes.slice(1),...parkLanes,...extra])lane.slice(1).forEach(([u,v],i)=>{
  const [a,b]=lane[i]!,l=Math.hypot(u-a,v-b),n=Math.ceil(l/.82),ry=Math.atan2(u-a,v-b),cx=Math.cos(ry),sx=-Math.sin(ry)
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,x=a+(u-a)*t,z=b+(v-b)*t
   for(const s of [-1,0,1]){
    const wave=Math.sin(j*2.7+s*4.1+i),off=s*.82+(j%2?.2:-.2)
    k.box(stone[(j*3+s+5)%4]!,x+cx*off,highlandLevel+.005,z+sx*off,.76+.06*wave,.07+.008*s,.74-.05*wave,{ry:ry+.05*wave},.03)
   }
  }
 })
}
// Preserve the original rims elsewhere; the north cliff matches the stone stair.
function rim(k:Joiner,sample:ReturnType<typeof terrainMesh>,railGap?:(x:number,z:number)=>boolean){
 let count=0
 const posts=new Set<string>()
 for(const {from:[u,v],to:p,north} of activeCliffGuards()){
  if(railGap?.(u,v)||railGap?.(p[0],p[1])||railGap?.((u+p[0])/2,(v+p[1])/2))continue
  const l=Math.hypot(p[0]-u,p[1]-v),ry=Math.atan2(p[0]-u,p[1]-v)
  if(!north){
   // The eastern stair owns the first corner post.
   if(count++){k.pole(white,u,highlandLevel+.45,v,.085,.95);k.ball(count%2?0xffd9a0:white,u,highlandLevel+.98,v,.12)}
   k.within((u+p[0])/2,highlandLevel,(v+p[1])/2,{ry},()=>{for(const y of [.4,.74])k.box(white,0,y,0,.05,.09,l)})
   continue
  }
  for(const [x,z] of [[u,v],p]){
   const key=x+':'+z;if(posts.has(key))continue;posts.add(key)
   guardFoot(k,x,highlandLevel,z,sample)
   k.box(0xc4beb0,x,highlandLevel+.42,z,.47,.13,.47,undefined,.04)
   k.box(0xa46943,x,highlandLevel+.72,z,.17,.61,.17)
   k.box(0xc18b57,x,highlandLevel+1.04,z,.24,.13,.24)
  }
  k.within((u+p[0])/2,highlandLevel,(v+p[1])/2,{ry},()=>{
   k.box(0xa46943,0,1.04,0,.14,.13,l)
   k.box(0x5d645b,0,.52,0,.07,.07,l)
   for(const t of [-.25,0,.25])k.pole(0x5d645b,0,.77,t*l,.035,.49)
  })
 }
}
export function greenery(root:T.Group,extraReserved:(x:number,z:number)=>boolean=()=>false,treeMap:(x:number,z:number)=>readonly [number,number]=(x,z)=>[x,z],sample=terrainMesh(false)){
 const garden=group(root)
 const put=(kind:'apple'|'posy',x:number,z:number,size:number)=>{
  const m=atelierMesh(kind)
  let y=sample(x,z)
  if(kind==='apple'){
   // The bottom ring is 0.38 m across the radius before scaling.
   const r=.38*size
   for(const dx of [-r,r])for(const dz of [-r,r])y=Math.min(y,sample(x+dx,z+dz))
   y-=.02
  }
  m.position.set(x,y,z);m.rotation.y=x*3+z;m.scale.multiplyScalar(size);garden.add(m)
 }
 highlandTrees.forEach(([x,z],i)=>{const [u,v]=treeMap(x,z);put('apple',u,v,1.05+.25*Math.sin(i*2.3))})
 // Flowers in loose drifts over the lawn, thicker beside the way.
 let seed=57;const roll=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<60;i++){const x=(roll()-.5)*112,z=-74-roll()*68,n=2+Math.floor(roll()*3);for(let j=0;j<n;j++){const u=x+roll()*2.4,v=z+roll()*2.4;if(highlandOutside(u,v)<-3&&!highlandReserved(u,v,.4)&&!hillHamletReserved(u,v,.4)&&!stationReserved(u,v)&&!extraReserved(u,v)&&!districtLane(u,v,1.9))put('posy',u,v,.8+.4*roll())}}
 batch(garden)
}
export function openHill(home:T.Object3D,preview?:HillPreview,tide={value:0}){
 const root=group(home as T.Group),k=joiner(941);root.name='open-hill';root.scale.set(1/span,1/rise,1/span)
 const sample=terrainMesh(false)
 railStairs(k);flight(k,root);trail(k,preview?.lanes);rim(k,sample,preview?.railGap);northCliffConnectors(k,sample);dkrcFlags(root,k);hillPicnic(k,highlandLevel);shoreDescent(k,root,tide)
 const spots:[number,number,number][]=[]
 for(const [x,z] of [[25.4,-65.8],[35.5,-67.6],[42.8,-71.9],[53,-88],[49.6,-101]] as const){k.pole(iron,x,highlandLevel+1.1,z,.045,2.2);k.cone(0x33505e,x,highlandLevel+2.56,z,.2,.18);spots.push([x,highlandLevel+2.34,z])}
 lamps(root,0xffe6ae,spots,.15,.5,2.6)
 root.add(k.bake('hill-stone'));greenery(root,preview?.reserved,preview?.treeMap,sample)
}
