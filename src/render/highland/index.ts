import * as T from 'three'
import {highlandLanes,highlandLevel,highlandOutside,highlandReserved,highlandTrees,stairs,stairY} from '../../world/homestead/highland.ts'
import {descentRailGap,parkLanes} from '../../world/homestead/hill-park.ts'
import {hillPicnic,shoreDescent} from './picnic.ts'
import {crossing} from '../../world/homestead/lighthouse.ts'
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
function trail(k:Joiner){
 for(const lane of [...highlandLanes.slice(1),...parkLanes])lane.slice(1).forEach(([u,v],i)=>{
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
// A low white rail keeps everyone a step away from the cliff.
function rim(k:Joiner){
 const edge=(a:number):[number,number]=>{const c=Math.cos(a),s=Math.sin(a);let near=20,far=92;for(let i=0;i<18;i++){const r=(near+far)/2;if(highlandOutside(c*r,-109+s*r)<-.55)near=r;else far=r}return [c*near,-109+s*near]}
 let last=edge(.62),count=0
 for(let i=1;i<=760;i++){
  const a=.62-i/760*(Math.PI*2-1.24-.0)+0,p=edge(a);if(Math.hypot(p[0]-last[0],p[1]-last[1])<2.3)continue
  const [u,v]=last,l=Math.hypot(p[0]-u,p[1]-v),ry=Math.atan2(p[0]-u,p[1]-v);last=p
  if(descentRailGap(u,v)||descentRailGap(p[0],p[1])||Math.max(v,p[1])>-73&&Math.abs(u)<37||u>40&&Math.min(Math.abs(v-crossing.z),Math.abs(p[1]-crossing.z))<crossing.half+.5)continue
  k.pole(white,u,highlandLevel+.45,v,.085,.95,undefined);k.ball(count++%2?0xffd9a0:white,u,highlandLevel+.98,v,.12)
  k.within((u+p[0])/2,highlandLevel,(v+p[1])/2,{ry},()=>{for(const y of [.4,.74])k.box(white,0,y,0,.05,.09,l)})
 }
}
function greenery(root:T.Group){
 const garden=group(root)
 const put=(kind:'apple'|'posy',x:number,z:number,size:number)=>{const m=atelierMesh(kind);m.position.set(x,highlandLevel,z);m.rotation.y=x*3+z;m.scale.multiplyScalar(size);garden.add(m)}
 highlandTrees.forEach(([x,z],i)=>put('apple',x,z,1.05+.25*Math.sin(i*2.3)))
 // Flowers in loose drifts over the lawn, thicker beside the way.
 let seed=57;const roll=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<60;i++){const x=(roll()-.5)*112,z=-74-roll()*68,n=2+Math.floor(roll()*3);for(let j=0;j<n;j++){const u=x+roll()*2.4,v=z+roll()*2.4;if(highlandOutside(u,v)<-3&&!highlandReserved(u,v,.4)&&!stationReserved(u,v)&&!districtLane(u,v,1.9))put('posy',u,v,.8+.4*roll())}}
 batch(garden)
}
export function openHill(home:T.Object3D){
 const root=group(home as T.Group),k=joiner(941);root.name='open-hill';root.scale.set(1/span,1/rise,1/span)
 flight(k,root);trail(k);rim(k);hillPicnic(k,highlandLevel);shoreDescent(k)
 const spots:[number,number,number][]=[]
 for(const [x,z] of [[25.4,-65.8],[35.5,-67.6],[42.8,-71.9],[53,-88],[49.6,-101]] as const){k.pole(iron,x,highlandLevel+1.1,z,.045,2.2);k.cone(0x33505e,x,highlandLevel+2.56,z,.2,.18);spots.push([x,highlandLevel+2.34,z])}
 lamps(root,0xffe6ae,spots,.15,.5,2.6)
 root.add(k.bake('hill-stone'));greenery(root)
}
