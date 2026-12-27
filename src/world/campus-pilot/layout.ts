// Fictional, compressed school-life diorama inspired by public campus
// silhouettes. No actual geographic coordinates, doors or security layout.
// Deliberately separate from the future-city map, travel and gameplay.
export const campusHall={x:15,z:-19,w:35,d:15,h:10.8,base:2.6} as const
export const campusPlaza={x:15,z:12,w:36,d:23} as const
export const campusFountain={x:14,z:13,r:3.7} as const
export const campusAvenue={x:-13,z0:35,z1:-61,width:10.4} as const
export const campusBlocks=[
 {x:-35,z:-7,w:28,d:16,h:12.2,base:2.1,color:0xd1aa82,kind:'academic'},
 {x:-36,z:-38,w:23,d:17,h:15.5,base:4.7,color:0xe1c6a0,kind:'library'},
 {x:16,z:-45,w:27,d:16,h:13.7,base:4.7,color:0xb77955,kind:'academic'},
 {x:45,z:-29,w:17,d:21,h:12.6,base:3.5,color:0xd39b75,kind:'academic'},
 {x:44,z:-53,w:18,d:12,h:10.8,base:5.3,color:0xd9c7a9,kind:'academic'},
 {x:-35,z:-61,w:27,d:13,h:10.5,base:6.5,color:0xc58b69,kind:'academic'},
 {x:6,z:-65,w:21,d:13,h:12.2,base:6.5,color:0xd3b897,kind:'academic'}
] as const
export const campusBounds={left:-66,right:67,front:49,back:-88} as const
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
export const campusGrade=(z:number)=>clamp((23-z)/95)*6.1
// Gentle grassy terrain, with a distinct raised flat plaza terrace beneath
// the iconic hall. This is invented visual geometry, not real survey data.
export function campusGround(x:number,z:number){
 const grade=campusGrade(z)
 const side=clamp((x+5)/9)
 const t=clamp(-z/7)
 const terrace=z>-31?2.25*t:2.25+clamp((-31-z)/42)*3.3
 return grade*(1-side)+terrace*side
}
export const campusPath=(x:number,z:number)=>Math.abs(x-campusAvenue.x)<campusAvenue.width/2+2.5&&z>=campusAvenue.z1&&z<=campusAvenue.z0
export function campusBuilding(x:number,z:number,margin=0){
 return [campusHall,...campusBlocks].some(b=>Math.abs(x-b.x)<b.w/2+margin&&Math.abs(z-b.z)<b.d/2+margin)
}
