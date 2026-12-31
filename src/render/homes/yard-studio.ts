import * as T from 'three'
import {laterRoom} from '../../app/later-room.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {YardBook} from './yard-book.ts'
import {capeAt} from '../../world/homestead/capes.ts'
import {onPlot} from '../../world/build/plots.ts'
import {seatRole} from '../online/island-storage.ts'
import {yardCall} from './yard-call.ts'
import {yardView} from './yard-view.ts'
import type {isleRoom} from '../build/room.ts'
import type {Wire} from '../build/share.ts'
import type {Spot as PetSpot} from '../../world/pet-home/spot.ts'

type Options={home:T.Scene,book:YardBook,active:()=>number,stock:()=>Settlement,people:()=>readonly {x:number,z:number}[],player:()=>{x:number,y:number,z:number},onHome:()=>boolean,
 locked:()=>boolean,reset:()=>void,save:()=>boolean,notice:(text:string)=>void,beds:(x:number,z:number)=>boolean}
// The home island at the start of the game: old yard squares only. The building
// table and everything set down freely follow once the island is on screen.
export function yardStudio(ctx:Options){
 const view=yardView(ctx.home,ctx.book),focus=new T.Vector3()
 let room:ReturnType<typeof laterRoom<ReturnType<typeof isleRoom>>>|undefined
 return {
  focus,
  link(world:{obstacles:(x:number,z:number)=>boolean,live:Wire|null,petSpot:(role:number)=>PetSpot|undefined,free:()=>boolean}){yardCall({mine:()=>{const p=ctx.player();return ctx.onHome()&&world.free()&&onPlot(seatRole(ctx.active()),p.x,p.z)},show:()=>room?.use(r=>r.show())});room=laterRoom(()=>import('../build/room.ts').then(m=>m.isleRoom({...ctx,...world})),ctx.notice)},
  show:()=>room?.use(r=>r.show()),
  open:()=>!!room?.ready()?.open(),
  nearby:(x:number,z:number)=>room?.ready()?.nearby(x,z),
  blocked:(x:number,z:number)=>!!room?.ready()?.blocked(x,z),
  // Until the free pieces have arrived nobody can tell what stands on an islet.
  covers(x:number,z:number){const r=room?.ready();return r?r.covers(x,z):!!room&&capeAt(x,z)>=0},
  petHouse(role:number){const r=room?.ready();return r?r.petHouse(role):null},
  refresh:()=>room?.ready()?.refresh(),
  draw(t:number){
   view.draw(t)
   const ready=room?.ready(),lens=ready?.draw(t),at=lens&&ready?.focus()
   if(at)focus.copy(at)
   return lens
  }
 }
}
