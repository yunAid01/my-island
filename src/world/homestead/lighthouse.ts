import {smooth} from '../smooth.ts'
// The lighthouse on its own rock, far out in the open sea north-east of the hill.
// A broad turn of steps climbs round the lower tower to a gallery, a second one
// round the slimmer upper tower to a deck over the water. The second turn lies
// inside the first, so every spot has just one height. Its foot looks back to
// the bridge.
export const tower={x:170,z:-195,face:Math.atan2(-73,33),deck:3.55,inner:4.05,outer:5.7,rim:5.95,edge:7.25,foot:7.5,broad:9.1,wall:9.6,base:15,height:25,start:.42,end:5.35,gate:6.08} as const
const turn=Math.PI*2
// 0 is the foot of the steps, then on round the tower against the clock.
export const bearing=(x:number,z:number)=>(Math.atan2(x-tower.x,z-tower.z)-tower.face+turn)%turn
export const onTower=(x:number,z:number,margin=0)=>Math.hypot(x-tower.x,z-tower.z)<tower.wall+margin
const wound=(a:number)=>Math.max(0,Math.min(1,(a-tower.start)/(tower.end-tower.start)))
/** Metres the broad steps have climbed at a bearing, and the upper ones above the gallery. */
export const climb=(a:number)=>tower.base*wound(a)
export const climbUpper=(a:number)=>(tower.height-tower.base)*wound(a)
// Metres above the lawn, or null where a wall or a rail stands.
export function towerGround(x:number,z:number){
 const r=Math.hypot(x-tower.x,z-tower.z),a=bearing(x,z),{base,height}=tower
 if(r<tower.deck)return height
 if(r<tower.outer)return a>tower.gate?null:r<tower.inner?a>tower.end?height:null:base+climbUpper(a)
 if(r<tower.rim)return a<tower.start+.1?base:null
 if(r<tower.edge)return base
 if(r<tower.foot)return a>tower.end&&a<tower.gate?base:null
 if(r<tower.broad)return a>tower.gate?null:climb(a)
 return a<tower.start+.1?0:null
}
export const towerWall=(x:number,z:number)=>towerGround(x,z)===null
// Four seats look out over the water. Sitting is told by the spot alone, so a
// friend on any version of the game is seen in the right place.
export const seaSeats=[1.55,2.1,2.65,3.2].map(yaw=>({x:tower.x+2.3*Math.sin(yaw),z:tower.z+2.3*Math.cos(yaw),yaw}))
export const seatAt=(x:number,z:number)=>seaSeats.find(s=>Math.hypot(x-s.x,z-s.z)<.05)
export const onDeck=(x:number,z:number)=>Math.hypot(x-tower.x,z-tower.z)<tower.deck

// Two rough rounds of stone, level on top and steep to the sea: the rock of the
// tower, and the small one half way out where walkers rest. The terrain sheet
// ends at z -222, so no rock may reach further north.
export const islet=15.4,rest={x:97,z:-162,r:8.9,paved:4.4,bed:1.35} as const
const ragged=(u:number,v:number)=>{const a=Math.atan2(u,v);return Math.hypot(u,v)-.45*Math.sin(a*3+.6)-.3*Math.sin(a*5+2)}
const shore=(x:number,z:number)=>ragged(x-tower.x,z-tower.z),restShore=(x:number,z:number)=>ragged(x-rest.x,z-rest.z)
export function isletRise(x:number,z:number){
 const near=restShore(x,z);if(near<=19)return .34*smooth(19,12.5,near)+.66*smooth(12.8,9.4,near)
 const r=shore(x,z);return r>24.5?0:.34*smooth(24.5,18.5,r)+.66*smooth(19.3,15.9,r)
}
export const onRest=(x:number,z:number)=>restShore(x,z)<rest.r-.6
export const onIslet=(x:number,z:number)=>onRest(x,z)||shore(x,z)<islet-.6
// Two benches there look out to sea, their backs to the round bed with the lamp.
export const restBenches=[-2.5,.64].map(yaw=>({x:rest.x+3.1*Math.sin(yaw),z:rest.z+3.1*Math.cos(yaw),yaw}))
export const restBlocked=(x:number,z:number)=>Math.hypot(x-rest.x,z-rest.z)<rest.bed+.2||restBenches.some(b=>{
 const u=x-b.x,v=z-b.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw);return Math.abs(u*c-v*s)<1.05&&Math.abs(u*s+v*c)<.42})

// Straight stone bridges, rising a little over their middle: from the edge
// of the sports ground to the small rock, and on to the tower. `ux`, `uz` is the way they run.
export type Crossing={x:number,z:number,ux:number,uz:number,long:number,half:number,arch:number,bays:number}
function lay(from:readonly [number,number],to:readonly [number,number],short:number,arch:number,bays:number,ahead=0):Crossing{
 const l=Math.hypot(to[0]-from[0],to[1]-from[1]),ux=(to[0]-from[0])/l,uz=(to[1]-from[1])/l
 return {x:from[0]+ux*ahead,z:from[1]+uz*ahead,ux,uz,long:l-ahead-short,half:1.8,arch,bays}
}
export const crossings:readonly Crossing[]=[
 lay([79.2,-140],[rest.x,rest.z],rest.r-1.5,.9,2),
 lay([rest.x,rest.z],[tower.x,tower.z],islet-1.9,2.3,5,rest.r-1.5)
]
/** Metres along a bridge and to its side. */
export const along=(b:Crossing,x:number,z:number)=>({s:(x-b.x)*b.ux+(z-b.z)*b.uz,w:(z-b.z)*b.ux-(x-b.x)*b.uz})
export const spot=(b:Crossing,s:number,w=0)=>({x:b.x+b.ux*s-b.uz*w,z:b.z+b.uz*s+b.ux*w})
export const archY=(b:Crossing,s:number)=>b.arch*Math.sin(Math.PI*Math.max(0,Math.min(1,s/b.long)))
const beside=(x:number,z:number,ahead:number,side:number)=>crossings.find(b=>{const {s,w}=along(b,x,z);return s>-ahead&&s<b.long&&Math.abs(w)<side+b.half})
// Metres above the lawn, null in the parapets, undefined away from the bridges.
export function crossingY(x:number,z:number){
 const b=beside(x,z,0,.6);if(!b)return undefined
 const {s,w}=along(b,x,z);return Math.abs(w)<b.half?archY(b,s):null
}
export const nearCrossing=(x:number,z:number,margin=0)=>crossings.some(b=>{const {s,w}=along(b,x,z);return s>-2.5-margin&&s<b.long+margin&&Math.abs(w)<b.half+.8+margin})
/** Under a bridge: true in the middle of an arch, where a boat fits through. */
export function underBridge(x:number,z:number):boolean|undefined{
 const b=beside(x,z,0,1.6);if(!b)return undefined
 const bay=b.long/b.bays,{s}=along(b,x,z)
 return Math.abs(s%bay-bay/2)<bay/2-2.3
}
