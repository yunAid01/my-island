import * as T from 'three'
import {ice,kiln,rising,salt,spotLabel,warmLine,warmSpotAt,warmSpots,type WarmPlace,type WarmSpot} from '../../world/bathhouse/room.ts'
import {interior} from '../../world/shops/shop-interiors.ts'
import {panes} from '../island-rail/parts.ts'
import type {restPose} from '../people/rest-pose.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {counter,type ShopScene} from '../shops/shop-goods.ts'
import {priceCards,shopRoom,type RoomLook} from '../shops/shop-room.ts'
import {joinLateAnimals} from '../plaza/town-animals.ts'
import {roomStaff} from '../staff/work-motions.ts'
import {railJoiner,uprightSign} from './kit.ts'
import {counterGoods,iceRoom,kilnRoom,restFloor,saltRoom} from './room-parts.ts'
import {steamOver} from './steam.ts'
import {lendGown} from './wear.ts'

const look:RoomLook={floor:'board',floorColors:[0xe3bd86,0xdab179,0xe9c793],wall:0xfaf0dc,panel:0x8a5f41,trim:0x5f4132,back:0x33291f,windows:[]}
type Guest={spot?:WarmSpot|undefined,x:number,z:number,since:number}
// Flat on the back: heels, shoulders and the back of a big head all touch the towel.
const flat=-1.04
export function saunaScene(say:(text:string)=>void):ShopScene{
 joinLateAnimals()
 const {x,z,stands}=interior('sauna'),{scene,light}=shopRoom(971,look,x,z),k=railJoiner(977),fire=panes(),cold=panes(),warm=panes()
 kilnRoom(k,fire);iceRoom(k,cold);saltRoom(k,warm);restFloor(k,warm)
 const front=-3.8,top=counter(k,0,front,2.55,0x8a5f41,0xe0b87d);counterGoods(k,top,front)
 scene.add(k.bake('sauna-room'));fire.light(scene,0xff8a3c,1.1,1.1);cold.light(scene,0xbfeaff,.8,.8);warm.light(scene,0xffc890,.8,.8)
 const plaque=(text:string,w:number,px:number,py:number,pz:number,ink='#5f4132')=>uprightSign(scene,text,w,.46,px,py,pz,'#f3e2bd',ink,true)
 plaque('불가마',1.5,kiln.x,2.62,kiln.z+.3,'#b0432f');plaque('얼음방',1.5,ice.x,2.62,ice.z+.3,'#2f6f94');plaque('소금방',1.2,salt.x,1.02,.6,'#b5604a')
 priceCards(scene,stands.flatMap(s=>s.id==='sikhye'||s.id==='egg'?[{text:s.id==='egg'?'맥반석 계란':'살얼음 식혜',cost:s.cost+'마일',x:s.x,y:.42,z:front+.18}]:[]))
 const keeper=animalFigure(scene,'capybara');keeper.model.position.set(0,.24,-4.95)
 const steam=steamOver(scene,[{x:kiln.x,z:-4.6,w:2,d:1,y:.2,puffs:7},{x:ice.x,z:-5,w:1.6,d:.6,y:0,puffs:5}],.26)
 const glow=new T.PointLight(0xff9a50,9,7,1.6);glow.position.set(kiln.x,1.2,-4.7);scene.add(glow)
 const guests=new Map<T.Object3D,Guest>()
 let last=0,heated=-99
 const others=(p:{x:number,z:number},s:WarmSpot)=>[...guests.keys()].some(g=>Math.hypot(g.position.x-p.x,g.position.z-p.z)>.01&&Math.hypot(g.position.x-s.x,g.position.z-s.z)<.9)
 const nearby=(p:{x:number,z:number})=>warmSpots.map(s=>({s,d:Math.hypot(s.x-p.x,s.z-p.z)})).filter(o=>o.d<.95&&!others(p,o.s)).sort((a,b)=>a.d-b.d)[0]?.s
 function settle(root:T.Object3D,s:WarmSpot,t:number){
  const rest=root.userData.rest as ReturnType<typeof restPose>|undefined,body=root.getObjectByName('portrait-body')
  if(!rest||!body)return
  rest(t,'floor',s.place==='rest'?-.2:-.28,0);root.rotation.y=s.yaw
  if(s.pose!=='lie')return
  const head=root.getObjectByName('portrait-head')!,breath=Math.sin(t*1.5)
  body.position.set(0,.1+.008*breath,.72);body.rotation.set(flat,0,0);head.rotation.set(.12,.1*Math.sin(t*.3),0)
 }
 function speak(guest:Guest,place:WarmPlace,t:number,before:number){
  const line=warmLine(place,before-guest.since,t-guest.since,t-heated<90)
  if(place==='kiln'&&t-guest.since>5)heated=t
  if(line)say(line)
 }
 return {scene,light,
  floorPrompt(p){const at=warmSpotAt(p.x,p.z);if(at)return '일어나기';const s=nearby(p);return s&&spotLabel[s.place]},
  floorAction(p){const at=warmSpotAt(p.x,p.z);if(at)return rising(at);const s=nearby(p);return s?{x:s.x,z:s.z,yaw:s.yaw}:false},
  clearFloor(){guests.clear()},
  tick(t,visitor){
   const before=last;last=t
   roomStaff(keeper,'sauna',t,visitor);steam(t);glow.intensity=8+1.6*Math.sin(t*7.3)+Math.sin(t*12.7)
   const here=scene.children.filter(o=>o.userData.rest)
   for(const root of guests.keys())if(root.parent!==scene)guests.delete(root)
   for(const root of here){
    lendGown(root,'robe')
    const p=root.position,guest=guests.get(root)??{x:p.x,z:p.z,since:t}
    guests.set(root,guest)
    // Only somebody who has stopped is resting; walking across a mat is not.
    if(Math.hypot(p.x-guest.x,p.z-guest.z)>.004){guest.x=p.x;guest.z=p.z;guest.since=t}
    guest.spot=warmSpotAt(p.x,p.z);if(!guest.spot||t-guest.since<.12)continue
    settle(root,guest.spot,t)
    if(p===visitor)speak(guest,guest.spot.place,t,before)
   }
  }}
}
