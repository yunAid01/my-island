import type {Object3D} from 'three'
import {railFloor} from '../../world/island-rail/footing.ts'
import {onTower} from '../../world/homestead/lighthouse.ts'
import {waterparkReserved} from '../../world/waterpark/waterpark.ts'
import {dragonFlight,heightOver,landingSpot,roomy} from '../../world/vehicles/dragon-flight.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'

type Context={
 players:readonly {root:Object3D}[],where:()=>Region,seed:()=>number,
 blocked:(x:number,z:number)=>boolean,notice:(message:string)=>void
}
/** Neither sandstorm nor ice reaches anybody up there. */
export const calmAir={x:0,z:0,fall:false,message:''}
// The flights of the two seats of this screen. Nobody is ever left in the air
// or in the sea: getting off lands first, and anything that ends the ride at
// once puts the rider on the nearest firm ground.
export function dragonSky({players,where,seed,blocked,notice}:Context){
 const flights=players.map(dragonFlight),done:((()=>void)|undefined)[]=[]
 const at=(i:number)=>players[i]!.root.position
 const taken=(x:number,z:number)=>blocked(x,z)||where()==='home'&&(waterparkReserved(x,z)||railFloor(x,z)!==undefined||onTower(x,z))
 return {
  /** No line is cast from the saddle: F does nothing up there, the bag still opens. */
  noCast:<A extends {key:(e:KeyboardEvent)=>boolean}>(angler:A):A=>({...angler,key:e=>e.code==='KeyF'||angler.key(e)}),
  aloft:(i:number)=>!!flights[i]?.aloft(),
  over:(i:number)=>flights[i]?.aloft()?heightOver(where(),seed(),at(i)):0,
  fits:(i:number)=>roomy(where(),seed(),at(i).x,at(i).z,blocked),
  /** True while the dragon still has to come down before `off` happens. */
  land(i:number,off:()=>void){
   const f=flights[i];if(!f?.aloft())return false
   if(f.landing())return true
   if(f.land(where(),seed(),at(i),taken)){done[i]=off;notice('땅으로 내려갈게!')}
   else notice('여기엔 내릴 땅이 없어. 섬 쪽으로 조금 더 날아가 줘!')
   return true
  },
  drop(i:number){
   const f=flights[i];if(!f?.aloft())return
   f.reset();done[i]=undefined
   const p=at(i),to=landingSpot(where(),seed(),p.x,p.z,taken,320)
   if(to)p.set(to.x,to.y,to.z)
  },
  step(i:number,kind:Vehicle|undefined,x:number,z:number,dt:number){
   const f=flights[i]!
   if(kind!=='dragon')return undefined
   const next=f.step(where(),seed(),at(i),x,z,dt,taken)
   if(next.landed){at(i).set(next.x,next.y,next.z);const off=done[i];done[i]=undefined;off?.()}
   return next
  }
 }
}
export type DragonSky=ReturnType<typeof dragonSky>
