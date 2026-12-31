import * as T from 'three'
import {ownRooms,type Hall} from '../../world/halls/own-rooms.ts'
import {blocks,type Bed} from '../../world/halls/layout.ts'
import {joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {bugModel} from '../wildlife/insect-model.ts'
import {glassShell} from '../plaza-gardens/glass-shell.ts'
import {honeyShell} from '../plaza-gardens/honey-shell.ts'
import {daylight,lawns,paved} from '../plaza-gardens/room-kit.ts'
import {crown,greens,lathe} from '../plaza-gardens/plants.ts'
import type {ShopScene} from '../shops/shop-goods.ts'
import {bead} from './parts.ts'
import {lawnTop,plantings} from './plantings.ts'
import {vivaria} from './insect-stand.ts'
import type {gardenHands} from './hands.ts'
const looks={
 garden:{back:0x8fc3a4,floor:[0xf4e6d0,0xeadbc2,0xf9efdd,0xe3e6cf],trim:0xcdb998,lawn:0x9ccf74,edge:0xd8c6a0,cover:0x3f9a62,sky:0xf4fff4,ground:0xa8c79a},
 bugs:{back:0xd98f26,floor:[0xfdeccb,0xf9e0b4,0xfff4de,0xe9e6b8],trim:0xc98f45,lawn:0xa9d36a,edge:0xe0a03a,cover:0xc9762a,sky:0xfffaf0,ground:0xe6b97a}
} as const
/** An empty hall with one wide lawn; everything on it is the owner's work. */
export function hallScene(hall:Hall){
 const look=looks[hall],{plan,room}=ownRooms[hall],scene=new T.Scene();scene.background=new T.Color(look.back)
 const root=group(scene),k=joiner(hall==='garden'?1661:1662),{x:wide,z:deep}=plan
 const sky=hall==='garden'?glassShell(k,scene,wide,deep):undefined;if(!sky)honeyShell(k,wide,deep)
 paved(k,wide,deep,look.floor,look.trim);lawns(k,[{x:0,z:-.15,w:wide-1.25,d:deep-1.4}],[look.lawn],look.edge)
 // The notebook lies open on a little stand by the door.
 const s=plan.stands[0]!
 for(const e of [-1,1])k.box(0x9a6a45,s.x+e*.4,.4,s.z,.08,.8,.5);k.box(0xb98357,s.x,.42,s.z,.8,.06,.4);k.box(0xc99a68,s.x,.86,s.z,1.08,.08,.72,{rx:.3})
 for(const e of [-1,1]){k.box(look.cover,s.x+e*.21,.925,s.z,.44,.03,.52,{rx:.3});k.box(0xfffaf0,s.x+e*.2,.955,s.z,.38,.035,.46,{rx:.3,rz:e*.05});for(let i=0;i<4;i++)k.box(0xcdbb9a,s.x+e*.2,.985-(i-1.5)*.027,s.z-.02+(i-1.5)*.085,.27,.008,.014,{rx:.3})}
 lathe(k,0xd97a52,s.x+.36,.44,s.z,[[.07,0],[.1,.14],[.08,.14],[0,.12]],12);bead(k,0x6fbd5c,[s.x+.36,.62,s.z],.09,1)
 for(const [x,z] of [[-wide+.75,-deep+.9],[wide-.75,-deep+.9],[-wide+.75,2.4],[wide-.75,2.4]] as const){k.pole(0xfdfaf2,x,3.55,z,.015,1.2);lathe(k,0xa9744a,x,2.75,z,[[.05,0],[.24,.08],[.32,.28],[.26,.28]],14);crown(k,greens,x,3.0,z,9,.55,.08,.35,1.4)}
 root.add(k.bake(room+'-room'))
 const {lamp,light}=daylight(scene,wide,deep,look.sky,look.ground);lamp(0xffe0b0,8,10,-6,3.2,1);lamp(0xffe0b0,8,10,6,3.2,1);lamp(0xffd9a0,7,9,0,3.2,-5)
 const wings=sky?[0,2].map((kind,i)=>({i,bug:bugModel(kind)})):[];for(const w of wings)scene.add(w.bug.root)
 const beds=plantings(scene),glass=sky?undefined:vivaria(scene,lawnTop),day=new T.Color(0xcdeee4),dusk=new T.Color(0x3d5688)
 return {scene,show(list:readonly Bed[],now:number,hidden:number){beds.show(list,now,hidden);glass?.show(list,hidden)},
  complete(hands:ReturnType<typeof gardenHands>,list:()=>readonly Bed[],each:()=>void,title:()=>string,roomKey:NonNullable<ShopScene['roomKey']>):ShopScene{
   return {scene,title,roomKey,holding:hands.holding,floorPrompt:hands.prompt,floorAction:hands.action,floorBlocked:(x,z)=>blocks(list(),x,z),clearFloor:hands.clear,
    light(now){light(now);sky?.color.copy(day).lerp(dusk,.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(scene.userData.night as number|undefined)??0))))},
    tick(t){each();beds.tick(t);glass?.tick(t);for(const {bug,i} of wings){const a=t*(.3+.08*i)+i*2.6;bug.root.position.set((i*2-1)*4+2.6*Math.cos(a),1.8+.3*Math.sin(a*2.3),-1+3.6*Math.sin(a*.9));bug.root.rotation.set(.15,Math.atan2(-2.6*Math.sin(a),3.3*Math.cos(a*.9)),0);bug.flap(t)}}
   }
  }}
}
