import {smooth} from '../smooth.ts'
// The lighthouse on its own rock, out in the open sea east of the hill. A single
// turn of steps climbs round the outside to a deck over the water, so every spot
// on it has just one height. Its foot looks back west, down the bridge.
export const tower={x:97,z:-162,face:-Math.PI/2,deck:3.55,inner:4.05,outer:5.7,wall:6.2,height:10,start:.42,end:5.35,gate:6.08} as const
const turn=Math.PI*2
// 0 is the foot of the steps, then on round the tower against the clock.
export const bearing=(x:number,z:number)=>(Math.atan2(x-tower.x,z-tower.z)-tower.face+turn)%turn
export const onTower=(x:number,z:number,margin=0)=>Math.hypot(x-tower.x,z-tower.z)<tower.wall+margin
export const climb=(a:number)=>tower.height*Math.max(0,Math.min(1,(a-tower.start)/(tower.end-tower.start)))
// Metres above the lawn, or null where a wall or a rail stands.
export function towerGround(x:number,z:number){
 const r=Math.hypot(x-tower.x,z-tower.z),a=bearing(x,z)
 if(r<tower.deck)return tower.height
 if(a>tower.gate)return null
 if(r<tower.inner)return a>tower.end?tower.height:null
 if(r<tower.outer)return climb(a)
 return a<tower.start+.1?0:null
}
export const towerWall=(x:number,z:number)=>towerGround(x,z)===null
// Four seats look out over the water. Sitting is told by the spot alone, so a
// friend on any version of the game is seen in the right place.
export const seaSeats=[1.55,2.1,2.65,3.2].map(yaw=>({x:tower.x+2.3*Math.sin(yaw),z:tower.z+2.3*Math.cos(yaw),yaw}))
export const seatAt=(x:number,z:number)=>seaSeats.find(s=>Math.hypot(x-s.x,z-s.z)<.05)
export const onDeck=(x:number,z:number)=>Math.hypot(x-tower.x,z-tower.z)<tower.deck

// The rock: a rough round of stone, level on top and steep to the sea.
export const islet=8.9
const shore=(x:number,z:number)=>{const u=x-tower.x,v=z-tower.z,a=Math.atan2(u,v);return Math.hypot(u,v)-.45*Math.sin(a*3+.6)-.3*Math.sin(a*5+2)}
export const isletRise=(x:number,z:number)=>{const r=shore(x,z);return r>19?0:.34*smooth(19,12.5,r)+.66*smooth(12.8,9.4,r)}
export const onIslet=(x:number,z:number)=>shore(x,z)<islet-.6
// The bridge from the hill's edge, rising a little over its middle.
export const crossing={z:tower.z,from:56.6,to:89.6,half:1.8,arch:1.5} as const
export const archY=(x:number)=>crossing.arch*Math.sin(Math.PI*Math.max(0,Math.min(1,(x-crossing.from)/(crossing.to-crossing.from))))
// Metres above the lawn, null in the parapets, undefined away from the bridge.
export function crossingY(x:number,z:number){
 const side=Math.abs(z-crossing.z)
 if(x<crossing.from||x>crossing.to||side>crossing.half+.6)return undefined
 return side<crossing.half?archY(x):null
}
export const nearCrossing=(x:number,z:number,margin=0)=>x>crossing.from-2.5-margin&&x<crossing.to+margin&&Math.abs(z-crossing.z)<crossing.half+.8+margin
