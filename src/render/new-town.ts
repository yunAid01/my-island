import type * as T from 'three'
import type {TownKey} from '../world/new-town.ts'
import type {Settlement} from '../world/settlement.ts'
import {exchangeRoom} from './exchange-room.ts'
import {exchangeMenu} from './exchange-menu.ts'
import {mineRoom,mineShopRoom,type MineScene} from './mine-room.ts'
import {mineMenu} from './mine-menu.ts'
import {mining} from './mining.ts'
import {joinLateAnimals} from './town-animals.ts'
import type {ShopScene} from './shop-goods.ts'
type Actor={root:T.Group,work:(action:string,t:number)=>void}
type Context={state:()=>Settlement,save:()=>unknown,locked:()=>boolean,now:()=>number,notice:(text:string)=>void,say:(text:string)=>void}
export function newTown(ctx:Context){
 joinLateAnimals();const scenes=new Map<TownKey,ShopScene>(),shares=exchangeMenu(ctx),gear=mineMenu(ctx)
 let digging:ReturnType<typeof mining>|undefined
 function scene(key:TownKey){
  let s=scenes.get(key);if(!s){s=key==='exchange'?exchangeRoom():key==='mine'?mineRoom():mineShopRoom();scenes.set(key,s);if(key==='mine')digging=mining(s as MineScene,ctx)}return s
 }
 return {scene,open:()=>shares.open()||gear.open(),desk:{exchange:(_item:string)=>shares.show(),mineshop:(item:string)=>{if(item==='keeper')gear.show(1);else gear.show(0,item==='lamp'?'h0':'p'+item.slice(4))},mine:(item:string)=>digging?.begin(Number(item.slice(4)))} satisfies Record<TownKey,(item:string)=>string|void>,
  leave(actor:Actor){digging?.leave(actor)},inside(key:string|undefined,actor:Actor,dt:number,moving:boolean){if(key==='mine')digging?.step(actor,dt,moving)},busy:()=>!!digging?.busy(),packet:(key:string|undefined)=>key==='mine'?digging?.packet():undefined}
}
