import * as T from 'three'
import {greenLanes,jetty,outside} from '../../../world/homestead/harbor-green.ts'
import {longShoreGap} from '../../../world/homestead/long-shore.ts'
import {homeHeight} from '../../../world/home.ts'
import {rise,span} from '../../../world/harbor.ts'
import {lamps} from '../../grand-station/kit.ts'
import {joiner,type Joiner} from '../../house-kit.ts'
import {wallSign} from '../../shop-room.ts'
import {atelierMesh} from '../../atelier.ts'
import {batch,group} from '../../toys.ts'

const oak=0xb9814f,white=0xfff8ec,stones=[0xe6dcc8,0xd2c6b2,0xb9ad9c,0xcbbfae]
const floor=(x:number,z:number)=>homeHeight(x/span,z/span)*rise
// Dry stone, as round the terraces of the hamlet on the other beach. The wall
// follows the lawn round its three sides to the sea, and opens at the jetty.
function seaWall(k:Joiner){
 const rim:[number,number][]=[]
 for(let i=0;i<=150;i++){
  const a=-.62+i/150*4.1,c=Math.cos(a),d=Math.sin(a);let near=2,far=34
  for(let n=0;n<16;n++){const r=(near+far)/2;if(outside(56+c*r,92+d*r)<.35)near=r;else far=r}
  rim.push([56+c*near,92+d*near])
 }
 let last=rim[0]!,row=0
 for(const p of rim){
  const l=Math.hypot(p[0]-last[0],p[1]-last[1]);if(l<.62)continue
  const x=(p[0]+last[0])/2,z=(p[1]+last[1])/2,ry=Math.atan2(p[0]-last[0],p[1]-last[1]),out=[Math.cos(ry)*-1.6,Math.sin(ry)*1.6] as const;last=p;row++
  // No sea past the jetty, where the east arm now joins the lawn.
  if(longShoreGap(x,z)>(x>jetty.x?-9:0))continue
  if(Math.abs(x-jetty.x)<jetty.half+.2&&z>90||greenLanes[0].some(([a,b])=>Math.hypot(x-a,z-b)<2.2))continue
  const low=Math.min(floor(x+out[0],z+out[1]),floor(x-out[0],z-out[1])),rows=Math.max(1,Math.min(5,Math.ceil((.05-low)/.34)))
  for(let r=0;r<rows;r++)k.within(x,-.08-r*.34,z,{ry},()=>k.box(stones[(row*3+r*5)%4]!,0,0,(r%2-.5)*.22,.5+.06*Math.sin(row*3+r),.33,l-.03,undefined,.05))
  k.within(x,.14,z,{ry},()=>k.box(0xf0e6d2,0,0,0,.6,.11,l-.015,undefined,.04))
 }
}
function pier(k:Joiner,root:T.Group){
 const {x,half,back,front}=jetty,n=Math.round((front-back)/.3)
 for(let i=0;i<n;i++)k.box([0xc99a6a,0xb9814f,0xd6aa7a][i%3]!,x,-.07,back+(i+.5)*.3,half*2+.06*Math.sin(i*5),.12,.27)
 for(const s of [-1,1]){k.box(0x8a5a34,x+s*(half-.2),-.24,(back+front)/2,.18,.2,front-back)
  for(let i=0;i<4;i++){const z=back+1.4+i*2.4;k.pole(0x7a4f30,x+s*half,-.75,z,.13,3);k.ball(white,x+s*half,.78,z,.15,.09,.15);if(i)k.tube(0xe8d9b8,.035,[[x+s*half,.6,z-2.4],[x+s*half,.36,z-1.2],[x+s*half,.6,z]],6)}}
 // A rowing boat, a net drying over the rail, and the day's crates.
 k.within(x+2.7,-1.75,front-3.2,{ry:.12},()=>{k.loft(0x5fa5d8,[[0,.28,1.1],[.28,.62,1.62],[.62,.74,1.85],[.66,.78,1.9]],2.2);k.loft(0x8a5a34,[[.6,.64,1.7],[.67,.62,1.66]],2.2);for(const z of [-.6,.5])k.box(0xc99a6a,0,.72,z,1.3,.07,.3);for(const s of [-1,1])k.tube(oak,.035,[[s*.3,.82,-1.2],[s*.5,.84,1.3]],5)})
 k.crate(oak,x-.8,0,front-1,.5,.2);k.barrel(0x9a653f,0x5d646e,x-.8,back+2.2,.62);k.pole(0x4c5a66,x+.95,1.1,front-.4,.05,2.2);k.cone(0x33505e,x+.95,2.56,front-.4,.2,.18)
 lamps(root,0xffe6ae,[[x+.95,2.34,front-.4]],.15,.5,2.6)
}
// What makes the new lawn a place to live: an arch where the causeway lands,
// lights along both lanes, benches to the sea, a stone wall and a jetty.
export function friendsGreen(home:T.Object3D){
 const root=group(home as T.Group),k=joiner(733);root.name='friends-green';root.scale.set(1/span,1/rise,1/span)
 k.within(32.4,0,84,{ry:Math.PI/2-.12},()=>{
  for(const s of [-1,1]){k.pole(oak,s*1.95,1.4,0,.11,2.8);k.ball(white,s*1.95,2.86,0,.17);for(let i=0;i<5;i++)k.ball([0xff8fab,white,0xffd04f][i%3]!,s*1.95+.13*Math.sin(i*2),.35+i*.5,.12*Math.cos(i*2),.12)}
  k.tube(oak,.1,[[-1.95,2.6,0],[-1,3.15,0],[0,3.35,0],[1,3.15,0],[1.95,2.6,0]],10)
 })
 const board=group(root,32.3,3,84);board.rotation.y=-Math.PI/2-.12;wallSign(board,'항구 친구 동네',2.3,.5,0,0,.1,['#fff8ec','#b9814f','#7a4a2c'])
 const posts:[number,number,number][]=[]
 for(const [x,z] of [[41.8,84.9],[52.6,84.9],[63.4,84.9],[71.6,84.9],[48,101.5],[58.8,101.5],[74.4,101.5],[22.6,90],[28.4,88.1]] as const){const y=floor(x,z);k.pole(0x4c5a66,x,y+1.1,z,.045,2.2);k.ball(0x4c5a66,x,y+.06,z,.15,.09,.15);k.cone(0x33505e,x,y+2.56,z,.2,.18);posts.push([x,y+2.34,z])}
 lamps(root,0xffe6ae,posts,.15,.5,2.6)
 for(const x of [53.4,64.2])k.within(x,0,101.6,{},()=>{for(const s of [-1,1])k.box(0x4c5a66,s*.6,.22,0,.09,.44,.4);k.box(oak,0,.47,0,1.6,.07,.46);k.box(oak,0,.8,-.24,1.6,.34,.06,{rx:-.15})})
 seaWall(k);pier(k,root)
 root.add(k.bake('friends-green-wood'))
 const garden=group(root)
 const put=(kind:'apple'|'posy',x:number,z:number,size:number)=>{const m=atelierMesh(kind);m.position.set(x,floor(x,z),z);m.rotation.y=x*3+z;m.scale.multiplyScalar(size);garden.add(m)}
 for(const [x,z] of [[41.8,77],[52.6,77],[63.4,77],[73,79.6],[38,88.6],[47.6,90.6],[69.2,90.6]] as const)put('apple',x,z,1.15)
 for(let i=0;i<30;i++)put('posy',40.5+i*1.15+.3*Math.sin(i*3),87.6+.35*Math.sin(i*2.3)+(i%3===0?.4:0),.75+.2*Math.sin(i*5))
 batch(garden)
}
