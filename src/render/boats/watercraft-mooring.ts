import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {tideLine} from '../../world/harbor/marina.ts'
import {craftOrder,ownsWatercraft,watercraft,watercraftSwell,type Watercraft,type WatercraftKit} from '../../world/boats/watercraft.js'
import {clubBerths,clubDock} from '../../world/boats/watercraft-site.ts'
import {clubGangwayModel} from './watercraft-gangway.ts'
import {watercraftModel} from './watercraft-model.ts'
import {personalVessel} from './personal-vessels.ts'
import {selectedWater,transportEnabled,variantDockShift} from '../../world/vehicles/local-transport.ts'
import type {PersonalCraft} from '../../world/boats/personal-fleet.ts'
import {yard} from './boat-form.ts'
import {wallSign} from '../shops/shop-room.ts'
// Your fleet rides at its lines on the club's floating dock. The next boat
// waits there too, with its price on a buoy.
const near=48,order=['raft','motorboat','yacht','banana'] as const
export function watercraftMooring(home:T.Object3D,state:()=>{miles:number,watercraft?:WatercraftKit},role:()=>number=()=>0){
 const root=new T.Group();root.name='watercraft-mooring'
 root.position.set(0,tideLine/rise,0);root.scale.set(1/span,1/rise,1/span);home.add(root)
 const fleet=new Map<Watercraft,T.Object3D>(),looks=new Map<Watercraft,PersonalCraft>(),hulls=new Map<PersonalCraft,T.Object3D>(),tags=new Map<Watercraft,T.Object3D>()
 let lines:T.Object3D|undefined,wait=0
 function berth(id:Watercraft,look:PersonalCraft=id){
  let boat=fleet.get(id)
  if(boat&&looks.get(id)!==look){boat.removeFromParent();boat=undefined}
  if(!boat){boat=hulls.get(look);if(!boat){boat=look===id?watercraftModel(id).root:personalVessel(look).root;hulls.set(look,boat)}const {x,z,yaw}=clubBerths[id];boat.position.set(x,0,z);boat.rotation.y=yaw;root.add(boat);fleet.set(id,boat);looks.set(id,look)}
  return boat
 }
 function tag(id:Watercraft){
  let buoy=tags.get(id)
  if(!buoy){
   buoy=new T.Group();const y=yard(),{x,z}=clubBerths[id]
   y.lathe((_,h)=>h>.12&&h<.26?0xfff5dc:0xea7a5c,[[0,-.3],[.24,-.26],[.36,-.05],[.36,.12],[.3,.26],[.16,.38],[.07,.42],[0,.42]],[0,0,0],undefined,18)
   y.tube(0xa96c40,[[0,.35,0],[0,1.75,0]],.045)
   y.launch(buoy as T.Group,.7)
   wallSign(buoy,watercraft[id].name+'  '+watercraft[id].price.toLocaleString('ko-KR')+'마일',1.9,.5,0,1.55,.03)
   const back=buoy.children.at(-1)!.clone();back.rotation.y=Math.PI;back.position.z=-.03;buoy.add(back)
   buoy.position.set(x+1.75,0,z+1.6);root.add(buoy);tags.set(id,buoy)
  }
  return buoy
 }
 function moor(){
  // Planked pontoon on dark floats, guide piles, and slack lines to each stern.
  const y=yard(),group=new T.Group(),{left,right,z,depth}=clubDock,width=right-left;root.add(group);clubGangwayModel(group)
  for(let i=0;i<7;i++)y.slab(0x35586b,[left+(i+.5)*width/7,.1,z],[width/7-.16,.34,depth-.14],.09)
  const count=Math.round(width/.36)
  for(let i=0;i<count;i++)y.slab([0xc99a62,0xd6aa72,0xbd8c55][i*7%3]!,[left+(i+.5)*width/count,.33,z],[width/count-.03,.09,depth],.03)
  for(const s of [-1,1])y.slab(0xa8764a,[(left+right)/2,.29,z+s*depth/2],[width+.06,.17,.09],.03)
  for(const x of [left+.1,(left+right)/2,right-.1]){
   y.lathe((_,h)=>h>1.32?0xfff5dc:0x8a5a37,[[0,-1.4],[.15,-1.4],[.14,1.32],[.17,1.33],[.17,1.44],[.05,1.55],[0,1.56]],[x,0,z-depth/2-.14],undefined,14)
   y.ring(0x2b4a63,.2,.035,[x,.42,z-depth/2-.14],[Math.PI/2,0,0])
  }
  for(const id of order){
   const {x,z:bz}=clubBerths[id],stern=bz-{raft:1.75,motorboat:2.2,yacht:3.3,banana:3.1}[id],high={raft:.3,motorboat:.55,yacht:.8,banana:.95}[id]
   for(const s of [-1,1]){
    const px=x+s*.42
    y.lathe(0x2b4a63,[[0,0],[.12,0],[.09,.05],[.08,.17],[.13,.23],[.12,.28],[0,.31]],[px,.37,z+.3],undefined,14)
    y.tube(0xe8cf9b,Array.from({length:7},(_,i)=>{const q=i/6;return [px-s*.14*q,.56+(high-.56)*q-.16*Math.sin(q*Math.PI),z+.3+(stern-z-.3)*q] as const}),.02,6)
   }
  }
  y.launch(group,.7);return group
 }
 return (t:number,at:{x:number,z:number})=>{
  root.visible=Math.hypot(at.x-(clubDock.left+clubDock.right)/2,at.z-clubDock.z)<near
  if(!root.visible)return
  lines??=moor()
  const own=state(),next=craftOrder.find(id=>!ownsWatercraft(own,id))
  // One hull is laid per visit of the clock, never four in a single frame.
  if(t>wait){const look=(id:Watercraft)=>transportEnabled(own)?selectedWater(own,role(),id):id;const missing=craftOrder.find(id=>(!fleet.has(id)||looks.get(id)!==look(id))&&(ownsWatercraft(own,id)||id===next));if(missing){berth(missing,look(missing));wait=t+.12}}
  for(const [id,boat] of fleet){
   boat.visible=ownsWatercraft(own,id)||id===next
   const {x,z,yaw}=clubBerths[id],heavy=id==='yacht'?.45:id==='motorboat'?.75:1
   boat.position.y=watercraftSwell(x*3,z*3,t)*.5*heavy
   boat.position.z=z+variantDockShift(looks.get(id)??id)
   boat.rotation.set(.028*heavy*Math.sin(t*1.15+x),yaw+.025*Math.sin(t*.33+z),.035*heavy*Math.sin(t*1.42+z))
  }
  if(next)tag(next)
  for(const [id,buoy] of tags){buoy.visible=id===next;buoy.position.y=.06*Math.sin(t*1.6);buoy.rotation.set(.05*Math.sin(t*1.3),0,.06*Math.sin(t*1.7))}
 }
}
