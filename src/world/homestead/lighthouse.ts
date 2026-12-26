// The lighthouse beside the terminal. A single turn of steps climbs round the
// outside to a deck over the sea, so every spot on it has just one height.
export const tower={x:47,z:-77.4,deck:3.55,inner:4.05,outer:5.7,wall:6.2,height:10,start:.42,end:5.35,gate:6.08} as const
const turn=Math.PI*2
// 0 faces south, a quarter turn faces east.
export const bearing=(x:number,z:number)=>(Math.atan2(x-tower.x,z-tower.z)+turn)%turn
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
export const seaSeats=[1.05,1.85,2.65,3.45].map(yaw=>({x:tower.x+1.95*Math.sin(yaw),z:tower.z+1.95*Math.cos(yaw),yaw}))
export const seatAt=(x:number,z:number)=>seaSeats.find(s=>Math.hypot(x-s.x,z-s.z)<.05)
export const onDeck=(x:number,z:number)=>Math.hypot(x-tower.x,z-tower.z)<tower.deck
