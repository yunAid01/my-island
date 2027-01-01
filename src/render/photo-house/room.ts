import {studioRoom as plan} from '../../world/photos/studio.ts'
import type {IslandPhotos} from '../../app/photos/index.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {blue,brass,stone,timber,turned} from '../harbor-town/masonry.ts'
import {photoTripod} from '../icons/photo-props.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {group} from '../pets/toys.ts'
import {counter,till,type ShopScene} from '../shops/shop-goods.ts'
import {shopRoom,wallSign,type RoomLook} from '../shops/shop-room.ts'
import {roomStaff} from '../staff/work-motions.ts'
import {polaroid,view} from './prints.ts'
import {photoWall} from './wall.ts'
import {galleryWall,lounge,rug} from './gallery.ts'

const {x:wide,z:deep,stands}=plan,ink=0x2f3d4c,cream=stone.white,red=0xe8574f
const look:RoomLook={floor:'board',floorColors:[0xd9ab74,0xcf9d66,0xe2b782],wall:0xeef4f3,stripe:0xe1ecef,panel:0x4a86b8,trim:0xfbf5e8,back:0x2f4f78,high:4.7}
// A desk for cutting and sticking: mat, rolls of tape, pens, a lamp that bends.
function desk(k:Joiner,x:number,z:number,n:number){
 k.within(x,0,z,{ry:Math.PI/2},()=>{
  for(const [a,b] of [[-1.05,-.5],[1.05,-.5],[-1.05,.5],[1.05,.5]] as const)k.box(cream,a,.42,b,.1,.84,.1);k.box(timber,0,.88,0,2.36,.1,1.36);k.box(cream,.72,.66,0,.62,.32,1.1);for(const y of [.58,.74])k.pole(brass,.72,y,.57,.03,.05,{rx:Math.PI/2})
  k.box(0x4f9d7d,-.12,.945,.12,1.1,.025,.78);for(let i=0;i<5;i++)k.box(0x7fc2a3,-.56+i*.22,.96,.12,.012,.006,.74)
  k.within(-.1,.975,.12,{rx:-Math.PI/2,ry:0},()=>polaroid(k,n,0,0,0,.42));for(const [i,c] of [red,0xf2b63f,0x7fb8e6].entries())turned(k,c,.62+i*.02,.93+.07*i,-.28,[[.13-.01*i,0],[.13-.01*i,.065],[.07,.065],[.07,0]],18)
  turned(k,blue.light,-.88,.93,-.34,[[.11,0],[.12,.24],[.1,.24],[.09,.03],[0,.03]],16);for(let i=0;i<6;i++)k.pole([red,0xf2b63f,0x5f9f63,blue.roof,0xc48ad0,ink][i]!,-.88+.05*Math.cos(i),1.18,-.34+.05*Math.sin(i),.016,.34,{rz:.16*Math.cos(i),rx:.16*Math.sin(i)})
  for(const [i,c] of [0xffb3c8,0xffe08a,0xa9d8b8,0xb9cdf2].entries())k.box(c,.72+.02*(i%2),.94+.012*i,.32,.34,.012,.26,{ry:.12*(i-1.5)})
  k.pole(brass,.98,.95,-.5,.13,.04);k.tube(brass,.022,[[.98,.95,-.5],[1,1.3,-.52],[.82,1.55,-.42],[.55,1.58,-.28]],9);k.cone(red,.47,1.52,-.23,.17,.2,{rz:-.35});k.ball(0xfff0b8,.45,1.45,-.22,.075)
 })
 // A round stool that stays out of the way under the desk.
 turned(k,timber,x+.52,0,z-.35,[[.2,0],[.2,.05],[.05,.09],[.05,.5]],16);turned(k,red,x+.52,.5,z-.35,[[.24,0],[.27,.06],[.22,.12],[0,.13]],20)
}
// Paper rolled down over the floor, clouds and a hill cut from card before it: a fair day, and a starry night.
const skies=[{sky:0xa9dcf0,ground:0xbfe6d2,hills:[0x7cc05e,0x9ccf7a,0x6cb257],orb:0xffd75e},{sky:0x3f4d8f,ground:0x5f6fb0,hills:[0x31417a,0x4a5a9c,0x2c3a6e],orb:0xfff2a8}] as const
function scenery(k:Joiner,s:{x:number,z:number},kind:0|1){
 const {sky,ground,hills,orb}=skies[kind]
 k.within(s.x+.75,0,s.z,{ry:-Math.PI/2},()=>{
  for(const e of [-1,1]){k.pole(ink,e*1.66,1.35,0,.045,2.7);for(const [a,b] of [[.28,0],[-.14,.24],[-.14,-.24]] as const)k.tube(ink,.025,[[e*1.66,.42,0],[e*1.66+a*.55,.04,b]],3)}
  k.pole(cream,0,2.66,0,.1,3.36,{rz:Math.PI/2});k.box(sky,0,1.42,.04,3,2.46,.03,undefined,0);for(let i=0;i<7;i++){const a=i/6*Math.PI/2;k.box(sky,0,.24-.2*Math.sin(a),.08+.2*(1-Math.cos(a)),3,.09,.05,{rx:-a},0)}
  k.box(ground,0,.025,1,3,.03,1.5,undefined,0)
  if(kind)for(const [a,b] of [[-1.15,2.3],[-.7,1.75],[-.25,2.25],[.1,1.6],[.95,2.35],[1.2,1.65],[.72,1.35],[-1.2,1.3]] as const)for(const e of [0,1])k.box(0xfff6c4,a,b,.07,.15,.045,.03,{rz:e*Math.PI/2},0)
  else for(const [a,b,r] of [[-.95,2.05,.2],[-.72,2.1,.26],[-.45,2.04,.19],[.7,2.3,.16],[.9,2.33,.2],[1.1,2.29,.15]] as const)k.pole(0xffffff,a,b,.1,r,.05,{rx:Math.PI/2},0)
  k.pole(orb,.35,1.92,.08,.24,.04,{rx:Math.PI/2},0);if(kind)k.pole(sky,.46,1.98,.1,.2,.04,{rx:Math.PI/2},0)
  for(const [i,[a,r]] of ([[-1,.62],[-.2,.5],[.9,.7]] as const).entries())k.pole(hills[i]!,a,.06,.3,r,.06,{rx:Math.PI/2},0)
  // A little bench with a cushion to pose on.
  for(const e of [-.5,.5])k.box(cream,e,.2,.95,.12,.4,.44);k.box(timber,0,.42,.95,1.3,.07,.52);k.box(kind?0xffd98a:0xf7a3b5,0,.5,.95,1.16,.1,.46)
 })
}
function softbox(k:Joiner,b:{x:number,z:number}){
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;k.tube(ink,.028,[[b.x,.7,b.z],[b.x+.3*Math.cos(a),.03,b.z+.3*Math.sin(a)]],3)}
 k.pole(ink,b.x,1.3,b.z,.035,1.5);k.within(b.x,2.12,b.z,{ry:.75,rx:.22},()=>{k.box(ink,0,0,0,.95,.72,.16);k.box(0xfffdf0,0,0,.1,.86,.63,.05,undefined,0);k.box(ink,0,0,-.16,.36,.3,.2)})
}
// A small box for every roll of film, on the wall over a low cabinet.
function filmShelf(k:Joiner,s:{x:number,z:number}){
 k.within(-wide,0,s.z,{ry:Math.PI/2},()=>{
  k.box(ink,0,.05,.42,2.5,.1,.7);k.box(cream,0,.45,.42,2.6,.72,.78);k.box(timber,0,.84,.42,2.7,.07,.86);for(let i=0;i<4;i++){k.box(0xe6eef0,-.97+i*.645,.46,.82,.56,.58,.03);k.pole(brass,-.97+i*.645,.6,.85,.03,.05,{rx:Math.PI/2})}
  for(const y of [1.35,1.95]){k.box(timber,0,y,.2,2.5,.07,.36);for(let i=0;i<9;i++){const c=[0xf2b63f,red,0x5f9f63,blue.light,0xc48ad0][(i*2+Math.round(y))%5]!,x=-.98+i*.245;if(i%4===3)turned(k,c,x,y+.035,.22,[[.09,0],[.09,.24],[0,.24]],14);else{k.box(c,x,y+.19,.22,.19,.3,.18);k.box(cream,x,y+.17,.315,.13,.1,.01)}}}
  for(let i=0;i<5;i++)k.box([blue.roof,red,0xf2b63f,0x5f9f63,blue.deep][i]!,-.95+i*.12,1.03,.4,.1,.32+.03*(i%2),.26);k.within(.85,.87,.4,{},()=>k.pot(cream,0x5f9f63,0xf7a3b5,0,0,.55))
 })
}
// Costumes to put on for a photo.
function costumes(k:Joiner,s:{x:number,z:number}){
 for(const e of [-.75,.75]){k.pole(brass,s.x,.85,s.z+e,.035,1.7);k.box(brass,s.x,.04,s.z+e,.7,.05,.08)}
 k.pole(brass,s.x,1.68,s.z,.03,1.7,{rx:Math.PI/2})
 for(const [i,c] of [red,0xf2b63f,0x7fb8e6,0x5f9f63,0xc48ad0].entries()){const z=s.z-.56+i*.28;k.box(c,s.x,1.28,z,.42,.52,.09);k.box(c,s.x,.84,z,.56,.46,.12);for(const e of [-1,1])k.box(c,s.x+e*.27,1.4,z,.2,.3,.09,{rz:e*.5});k.tube(ink,.012,[[s.x-.14,1.54,z],[s.x,1.68,z],[s.x+.14,1.54,z]],4)}
}
// Prints pegged on a line along the wall above the desks, between its windows.
function line(k:Joiner){
 k.within(-wide+.12,0,-.25,{ry:Math.PI/2},()=>{
  const y=(x:number)=>3-.2*(1-(x/1.75)**2);for(const e of [-1,1])k.ball(brass,e*1.75,3,0,.06);k.tube(0xe4cd9c,.016,Array.from({length:13},(_,i)=>{const x=-1.75+i*3.5/12;return [x,y(x),.04] as const}),5)
  for(let i=0;i<5;i++){const x=-1.3+i*.65;k.within(x,y(x)-.36,.06,{rz:.07*Math.sin(i*2.3)},()=>{polaroid(k,i,0,0,0,.5);k.box(timber,0,.33,.02,.06,.15,.05)})}
 })
}
export function studioScene(photos:(()=>IslandPhotos|undefined)|undefined,names:readonly string[]):ShopScene{
 const {scene,light}=shopRoom(1741,look,wide,deep),root=group(scene),k=joiner(1747),front=-2.05,top=counter(k,0,front,1.5,blue.roof,cream)
 till(k,1.05,top,front-.42,red)
 // On the counter: a folding camera, today's prints and a jar of sweets.
 k.box(timber,-1.02,top+.05,front-.4,.46,.1,.34);k.box(ink,-1.02,top+.26,front-.42,.42,.34,.2);k.pole(brass,-1.02,top+.27,front-.27,.12,.14,{rx:Math.PI/2});k.pole(0x9fdcf0,-1.02,top+.27,front-.19,.08,.02,{rx:Math.PI/2});k.box(brass,-1.02,top+.45,front-.42,.2,.05,.12)
 for(const [i,x] of [-.42,-.06,.3].entries())k.within(x,top+.02,front-.24,{rx:-Math.PI/2,rz:.2*(i-1)},()=>polaroid(k,i,0,0,0,.27))
 const stand=(id:string)=>stands.filter(s=>s.id===id)
 for(const [i,s] of stand('desk').entries())desk(k,s.x,s.z,i)
 for(const [i,s] of stand('set').entries())scenery(k,s,i?1:0)
 for(const s of stand('softbox'))softbox(k,s)
 for(const s of stand('film'))filmShelf(k,s)
 for(const s of stand('clothes'))costumes(k,s)
 rug(k,0,1.4,5.2,3.4,[blue.roof,0xfff3d8,blue.light]);lounge(k);galleryWall(k,root,names);line(k)
 root.add(k.bake('photo-studio-fittings'));wallSign(root,'꾸익 사진관',2.5,.42,0,4.36,-deep+.45,['#fffaf0','#e9b44a','#23508a'])
 for(const at of stand('camera')){const camera=photoTripod();camera.visible=true;camera.position.set(at.x,0,at.z);camera.rotation.y=Math.PI/2;root.add(camera)}
 const keeper=animalFigure(root,'redpanda');keeper.model.position.set(0,.24,front-1.1)
 const wall=photoWall(scene,-deep+.09,names.length,photos)
 // Look up a little on the way to the back wall, where the photos hang.
 return {scene,light,aim:z=>2+.5*Math.max(0,Math.min(1,(-.5-z)/3.5)),refresh:wall.refresh,tick(t,visitor){roomStaff(keeper,'studio',t,visitor);wall.tick()}}
}
