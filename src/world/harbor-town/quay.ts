import {span} from '../scale.ts'
import {lighthouseGround,lighthouseSolid} from './lighthouse.ts'

// The white harbour lies low and wide on both sides of the old pier. All
// numbers are world metres; the paving is level with the pier deck.
const pier=14*span,deck=-.56
type Rect={left:number,right:number,back:number,front:number}
const inside=(r:Rect,x:number,z:number)=>x>=r.left&&x<=r.right&&z>=r.back&&z<=r.front

// East: a link from the kiosk terrace, a lane beside the aquarium and the plaza
// before its doors, then a breakwater the tall ship lies behind. West: one long
// lane in front of the domed houses, as far as the end of the waterpark.
export const quays={
 link:{left:6.75,right:8,back:pier+7.72,front:pier+9.45},
 lane:{left:7.75,right:13.6,back:95.2,front:107.2},
 plaza:{left:11.5,right:35.4,back:105.1,front:111.6},
 mole:{left:35.2,right:55.6,back:108.6,front:111.6},
 west:{left:-45.2,right:-9.2,back:93.2,front:96.6}
} as const satisfies Record<string,Rect>
// Broad steps down to the sand, so the beach and the harbour are one walk.
export const eastSteps={left:8.6,right:12.6,back:92.3,front:95.2,foot:-1.54} as const
export const westSteps={left:-9.2,right:-6.5,back:93.5,front:96.3,foot:-1.74} as const

// Solid things standing on the paving, as half sizes about a centre.
export const quayProps=[
 {id:'whale-fountain',x:18.4,z:109.4,w:1.75,d:1.35},
 {id:'catch-gantry',x:32.6,z:109.4,w:1.9,d:.75},
 {id:'palm',x:12.6,z:110.7,w:.5,d:.5},{id:'palm',x:28.7,z:110.7,w:.5,d:.5},{id:'palm',x:34.7,z:106.2,w:.5,d:.5},
 {id:'palm',x:12.9,z:96,w:.5,d:.5},{id:'palm',x:-10.1,z:93.5,w:.5,d:.45},{id:'palm',x:-37.3,z:93.7,w:.5,d:.5},
 {id:'anchor',x:8.6,z:106.2,w:.75,d:.55},{id:'beacon',x:54,z:110.1,w:1.05,d:1.05}
] as const
// Low houses behind the west lane. The middle one stands a step higher.
export const domeHouses=[
 {x:-13.6,z:91.1,w:2.7,d:2.1,lift:0,name:'돛 고치는 집'},
 {x:-20.2,z:90.9,w:3.1,d:2.3,lift:.55,name:'항해사의 집'},
 {x:-26.8,z:91.1,w:2.7,d:2.1,lift:0,name:'등대지기의 집'},
 {x:-33.2,z:90.9,w:2.9,d:2.2,lift:.55,name:'지도 그리는 집'}
] as const
// Looking out to sea at the west end, and the ship along the breakwater.
export const belvedere={x:-41.4,z:91,r:2.2} as const
export const tallShip={x:45.4,z:104.2} as const

export const onQuay=(x:number,z:number)=>Object.values(quays).some(r=>inside(r,x,z))
const step=(foot:number,u:number)=>foot+(deck-foot)*Math.max(0,Math.min(1,Math.ceil(u*6)/6))
// undefined is ordinary ground, null is a wall, a rail or something standing here.
export function quayGround(x:number,z:number):number|null|undefined{
 if(inside(eastSteps,x,z))return step(eastSteps.foot,(z-eastSteps.back)/(eastSteps.front-eastSteps.back))
 if(inside(westSteps,x,z))return step(westSteps.foot,(westSteps.right-x)/(westSteps.right-westSteps.left))
 if(onQuay(x,z))return quayProps.some(p=>Math.abs(x-p.x)<p.w&&Math.abs(z-p.z)<p.d)?null:deck
 const island=lighthouseGround(x,z)
 return island!==undefined?island:quaySolid(x,z)?null:undefined
}
// Everything the masonry covers, walkable or not.
export function quaySolid(x:number,z:number){
 return lighthouseSolid(x,z)||x>7.2&&x<36&&z>94.6&&z<112.1&&(x>11||z<107.6)||x>=36&&x<56.1&&z>108.1&&z<112.1||x>-45.7&&x<-9&&z>88.4&&z<97.1
}
export function quayReserved(x:number,z:number,margin=0){
 return [quaySolid,(a:number,b:number)=>inside(eastSteps,a,b)||inside(westSteps,a,b)].some(f=>
  [-1,0,1].some(i=>[-1,0,1].some(j=>f(x+i*margin,z+j*margin))))
}
