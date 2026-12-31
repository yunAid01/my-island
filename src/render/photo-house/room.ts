import {studioRoom as plan,spotSize,wallSpots} from '../../world/photos/studio.ts'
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

const {x:wide,z:deep,stands}=plan,ink=0x2f3d4c,cream=stone.white,red=0xe8574f
const look:RoomLook={floor:'board',floorColors:[0xd9ab74,0xcf9d66,0xe2b782],wall:0xeef4f3,stripe:0xe1ecef,panel:0x4a86b8,trim:0xfbf5e8,rug:[blue.roof,0xfff3d8,blue.light],back:0x2f4f78}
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
// Paper rolled down over the floor, clouds and a hill cut from card before it.
function scenery(k:Joiner){
 const s=stands.find(s=>s.id==='set')!,x=s.x+.75,z=s.z
 k.within(x,0,z,{ry:-Math.PI/2},()=>{
  for(const e of [-1,1]){k.pole(ink,e*1.66,1.35,0,.045,2.7);for(const [a,b] of [[.28,0],[-.14,.24],[-.14,-.24]] as const)k.tube(ink,.025,[[e*1.66,.42,0],[e*1.66+a*.55,.04,b]],3)}
  k.pole(cream,0,2.66,0,.1,3.36,{rz:Math.PI/2});k.box(0xa9dcf0,0,1.42,.04,3,2.46,.03,undefined,0);for(let i=0;i<7;i++){const a=i/6*Math.PI/2;k.box(0xa9dcf0,0,.24-.2*Math.sin(a),.08+.2*(1-Math.cos(a)),3,.09,.05,{rx:-a},0)}
  k.box(0xbfe6d2,0,.025,1,3,.03,1.5,undefined,0)
  for(const [a,b,r] of [[-.95,2.05,.2],[-.72,2.1,.26],[-.45,2.04,.19],[.7,2.3,.16],[.9,2.33,.2],[1.1,2.29,.15]] as const)k.pole(0xffffff,a,b,.1,r,.05,{rx:Math.PI/2},0);k.pole(0xffd75e,.35,1.92,.08,.24,.04,{rx:Math.PI/2},0)
  for(const [a,r,c] of [[-1,.62,0x7cc05e],[-.2,.5,0x9ccf7a],[.9,.7,0x6cb257]] as const){k.pole(c,a,.06,.3,r,.06,{rx:Math.PI/2},0)}
  // A little bench with a cushion to pose on.
  for(const e of [-.5,.5])k.box(cream,e,.2,.95,.12,.4,.44);k.box(timber,0,.42,.95,1.3,.07,.52);k.box(0xf7a3b5,0,.5,.95,1.16,.1,.46)
 })
 const b=stands.find(s=>s.id==='softbox')!
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;k.tube(ink,.028,[[b.x,.7,b.z],[b.x+.3*Math.cos(a),.03,b.z+.3*Math.sin(a)]],3)}
 k.pole(ink,b.x,1.3,b.z,.035,1.5);k.within(b.x,2.12,b.z,{ry:.75,rx:.22},()=>{k.box(ink,0,0,0,.95,.72,.16);k.box(0xfffdf0,0,0,.1,.86,.63,.05,undefined,0);k.box(ink,0,0,-.16,.36,.3,.2)})
}
// Prints pegged on a line along the wall above the desks.
function line(k:Joiner){
 k.within(-wide+.12,0,.9,{ry:Math.PI/2},()=>{
  const y=(x:number)=>2.9-.26*(1-(x/3.1)**2);for(const e of [-1,1])k.ball(brass,e*3.1,2.9,0,.06);k.tube(0xe4cd9c,.016,Array.from({length:13},(_,i)=>{const x=-3.1+i*6.2/12;return [x,y(x),.04] as const}),5)
  for(let i=0;i<8;i++){const x=-2.7+i*.77;if(Math.abs(x+.97)<.9||Math.abs(x-3.08)<.9&&x>2.4)continue;k.within(x,y(x)-.36,.06,{rz:.07*Math.sin(i*2.3)},()=>{polaroid(k,i,0,0,0,.5);k.box(timber,0,.33,.02,.06,.15,.05)})}
 })
}
export function studioScene(photos?:()=>IslandPhotos|undefined):ShopScene{
 const {scene,light}=shopRoom(1741,look,wide,deep),root=group(scene),k=joiner(1747),front=-3.1,top=counter(k,0,front,1.5,blue.roof,cream)
 till(k,1.05,top,front-.42,red)
 // On the counter: a folding camera, today's prints and a jar of sweets.
 k.box(timber,-1.02,top+.05,front-.4,.46,.1,.34);k.box(ink,-1.02,top+.26,front-.42,.42,.34,.2);k.pole(brass,-1.02,top+.27,front-.27,.12,.14,{rx:Math.PI/2});k.pole(0x9fdcf0,-1.02,top+.27,front-.19,.08,.02,{rx:Math.PI/2});k.box(brass,-1.02,top+.45,front-.42,.2,.05,.12)
 for(const [i,x] of [-.42,-.06,.3].entries())k.within(x,top+.02,front-.24,{rx:-Math.PI/2,rz:.2*(i-1)},()=>polaroid(k,i,0,0,0,.27))
 // Shelves of film behind the keeper, a small box for every roll.
 for(const y of [1.35,1.95]){k.box(timber,0,y,-deep+.2,2.3,.07,.36);for(let i=0;i<9;i++){const c=[0xf2b63f,red,0x5f9f63,blue.light,0xc48ad0][(i*2+Math.round(y))%5]!,x=-.98+i*.245;if(i%4===3)turned(k,c,x,y+.035,-deep+.22,[[.09,0],[.09,.24],[0,.24]],14);else{k.box(c,x,y+.19,-deep+.22,.19,.3,.18);k.box(cream,x,y+.17,-deep+.315,.13,.1,.01)}}}
 for(const s of stands.filter(s=>s.id==='desk'))desk(k,s.x,s.z,s.z>0?3:0)
 // Low cabinets under the hung photos, with plants and albums on top.
 for(const s of stands.filter(s=>s.id==='wall')){
  k.box(ink,s.x,.05,s.z,s.w*2-.1,.1,.56);k.box(cream,s.x,.44,s.z,s.w*2,.7,.64);k.box(timber,s.x,.83,s.z,s.w*2+.1,.07,.72)
  for(let i=0;i<4;i++){const x=s.x-s.w+(i+.5)*s.w/2;k.box(0xe6eef0,x,.45,s.z+.33,s.w/2-.08,.58,.03);k.pole(brass,x,.6,s.z+.36,.03,.05,{rx:Math.PI/2})}
  for(let i=0;i<5;i++)k.box([blue.roof,red,0xf2b63f,0x5f9f63,blue.deep][i]!,s.x-Math.sign(s.x)*1.5+i*.12,1.03,s.z-.02,.1,.32+.03*(i%2),.26)
  k.within(s.x+Math.sign(s.x)*1.7,.86,s.z,{},()=>k.pot(cream,0x5f9f63,0xf7a3b5,0,0,.55))
 }
 for(const p of wallSpots){const z=-deep+.04;k.box(timber,p.x,p.y,z,spotSize.w,spotSize.h,.06,undefined,.05);k.box(cream,p.x,p.y,z+.03,spotSize.w-.09,spotSize.h-.09,.02,undefined,0)}
 scenery(k);line(k)
 // A big calendar photo by the entrance on the right.
 k.within(wide-.05,1.95,3.7,{ry:-Math.PI/2},()=>{k.box(timber,0,0,0,1.5,1.05,.08);view(k,1,0,0,.05,1.36,.91)})
 root.add(k.bake('photo-studio-fittings'));wallSign(root,'꾸익 사진관',1.9,.4,0,2.72,-deep+.1,['#fffaf0','#e9b44a','#23508a'])
 const camera=photoTripod(),at=stands.find(s=>s.id==='camera')!;camera.visible=true;camera.position.set(at.x,0,at.z);camera.rotation.y=Math.PI/2;root.add(camera)
 const keeper=animalFigure(root,'redpanda');keeper.model.position.set(0,.24,-4.2)
 const wall=photoWall(scene,-deep+.09,photos)
 // Look up a little on the way to the back wall, where the photos hang.
 return {scene,light,aim:z=>1.15+.7*Math.max(0,Math.min(1,(1.4-z)/3.4)),refresh:wall.refresh,tick(t,visitor){roomStaff(keeper,'studio',t,visitor);wall.tick()}}
}
