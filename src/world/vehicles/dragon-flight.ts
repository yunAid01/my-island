import {smooth} from '../smooth.ts'
import {nearestSafe,type SafeGround} from '../land/safe-spot.ts'
import {stillGround} from '../travel/journey.ts'
import {worldReach} from '../homes/home-bounds.js'
import {seaLimit} from '../boats/open-sea.ts'
import {vehicles} from './garage.ts'
import type {Region} from '../land/terrain.ts'

// 왕용용이 crosses the whole map in the air: over the sea, the hill and every
// roof. The heights were measured in the running game; after building anything
// tall run `node tools/dragon-sky-check.mjs`.
type Peak=readonly [x:number,z:number,radius:number,top:number]
/** Metres above the plaza lawn at which the feet travel, and what stands taller. */
export const skies:Record<Region,{cruise:number,reach:number,peaks?:readonly Peak[]}>={
 home:{cruise:20.5,reach:0,peaks:[[30,-75,13,22.6],[170,-195,12,36.6]]},
 ice:{cruise:22.5,reach:172},lava:{cruise:23.5,reach:172},amazon:{cruise:21,reach:172},deep:{cruise:16,reach:160},
 moon:{cruise:20.5,reach:172},sky:{cruise:25,reach:172},desert:{cruise:20.5,reach:172},
 squirrel:{cruise:22.5,reach:172,peaks:[[0,-6,33,34]]}
}
const room=1.8,slope=34
export const seaTop=-1.96,rising=1.9,quick=5.6*vehicles.dragon.speed
/** How high the feet fly here. Climbs gently before a peak and sinks behind it. */
export function altitude(id:Region,x:number,z:number){
 const {cruise,peaks=[]}=skies[id]
 return peaks.reduce((y,[a,b,r,top])=>Math.max(y,cruise+(top+room-cruise)*smooth(r+slope,r,Math.hypot(x-a,z-b))),cruise)
}
// Friends are only told of places short of worldReach, however far the boats may go.
const homeEdge={x:Math.min(seaLimit.x,worldReach-3),z:Math.min(seaLimit.z,worldReach-3)}
/** The edge of the map, along which the flight slides. */
export function insideSky(id:Region,x:number,z:number){
 if(id==='home')return {x:Math.max(-homeEdge.x,Math.min(homeEdge.x,x)),z:Math.max(-homeEdge.z,Math.min(homeEdge.z,z))}
 const {reach}=skies[id],k=Math.min(1,reach/Math.max(1,Math.hypot(x,z)))
 return {x:x*k,z:z*k}
}
const ring=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]] as const
type Blocked=(x:number,z:number)=>boolean
/** Level ground with room for the four paws. */
export function roomy(id:Region,seed:number,x:number,z:number,blocked:Blocked){
 const y=stillGround(id,seed,x,z),r=vehicles.dragon.radius
 return y!==null&&ring.every(([u,v])=>{
  const h=stillGround(id,seed,x+u*r,z+v*r)
  return h!==null&&Math.abs(h-y)<.9&&!blocked(x+u*r,z+v*r)
 })
}
export type Spot={x:number,y:number,z:number}
export function landingSpot(id:Region,seed:number,x:number,z:number,blocked:Blocked,reach=16):Spot|null{
 const safe:SafeGround=(_zone,_seed,a,b)=>roomy(id,seed,a,b,blocked),at=nearestSafe({zone:id,seed,x,z},safe,reach)
 return at&&{...at,y:stillGround(id,seed,at.x,at.z)??0}
}
/** Metres between the feet and the ground or the sea: all a friend's screen needs to draw the flight. */
export const heightOver=(id:Region,seed:number,p:Spot)=>Math.max(0,p.y-Math.max(seaTop,stillGround(id,seed,p.x,p.z)??seaTop))
/** 0 on the ground, 1 in full flight. */
export const airOf=(over:number)=>smooth(.5,4,over)

type Way={from:Spot,to:Spot,age:number,long:number}
/** One rider's flight: rises on the first step, stays up when let go, lands when asked. */
export function dragonFlight(){
 let up=0,base=0,way:Way|undefined
 return {
  aloft:()=>up>0,landing:()=>!!way,
  reset(){up=0;way=undefined},
  /** Starts the way down. False when no ground is near enough. */
  land(id:Region,seed:number,p:Spot,blocked:Blocked){
   if(way)return true
   const to=landingSpot(id,seed,p.x,p.z,blocked);if(!to)return false
   way={from:{x:p.x,y:p.y,z:p.z},to,age:0,long:Math.max(1.1,(p.y-to.y)/11,Math.hypot(p.x-to.x,p.z-to.z)/8)}
   return true
  },
  step(id:Region,seed:number,p:Spot,dx:number,dz:number,dt:number,blocked:Blocked):Spot&{landed?:true}{
   dt=Math.min(.05,Math.max(0,dt))
   if(way){
    way.age+=dt
    const u=Math.min(1,way.age/way.long),{from,to}=way,k=smooth(0,1,u),across=smooth(0,.8,u)
    if(u===1){up=0;way=undefined;return {...to,landed:true}}
    return {x:from.x+(to.x-from.x)*across,y:from.y+(to.y-from.y)*k,z:from.z+(to.z-from.z)*across}
   }
   const push=Math.hypot(dx,dz)
   if(!up){
    const y=stillGround(id,seed,p.x,p.z)??p.y
    if(push<.05)return {x:p.x,y,z:p.z}
    base=y
   }
   up=Math.min(1,up+dt/rising)
   // Low over the ground everything is still in the way. Only above the roofs is the map open.
   const pace=quick*smooth(-.15,1,up)*dt/Math.max(1,push),free=up>.62
   let x=p.x,z=p.z
   if(free||roomy(id,seed,x+dx*pace,z,blocked))x+=dx*pace
   if(free||roomy(id,seed,x,z+dz*pace,blocked))z+=dz*pace
   const at=insideSky(id,x,z)
   return {...at,y:base+(altitude(id,at.x,at.z)-base)*smooth(0,1,up)}
  }
 }
}
