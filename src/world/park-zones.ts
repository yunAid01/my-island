// Two new districts on the empty south lawns of 꾸버랜드. The zoo paddock in
// the south-west is fenced off; visitors watch from the platform on its east
// side. The flower festival in the south-east is a walkable plaza ringed by
// raised beds. Neither touches a paved avenue, a choppable tree or a route.
type Point={x:number,z:number}
export const zooSite={x:-56.3,z:8.3,hx:5.6,hz:4.3}
export const zooGoal={x:zooSite.x+zooSite.hx+1.4,z:zooSite.z-zooSite.hz+.8}
export const zooAnimals=[
 {kind:'giraffe',x:-58.6,z:6.4,roam:2.1},
 {kind:'elephant',x:-55.2,z:10.2,roam:1.5},
 {kind:'zebra',x:-53.2,z:6.2,roam:1.8},
 {kind:'zebra',x:-59.4,z:10.6,roam:1.2}
] as const
export type ZooKind=typeof zooAnimals[number]['kind']
export const flowerSite={x:56.3,z:8.6,hx:5.6,hz:4.6}
export const flowerGoal={x:flowerSite.x,z:flowerSite.z+.2}
export const flowerBeds=[-1,1].flatMap(sx=>[-1,1].map(sz=>({x:flowerSite.x+sx*3.4,z:flowerSite.z+sz*2.6,hx:1.55,hz:1.1})))
const inside=(p:Point,r:{x:number,z:number,hx:number,hz:number})=>Math.abs(p.x-r.x)<r.hx&&Math.abs(p.z-r.z)<r.hz
export function zooBlocked(x:number,z:number){return inside({x,z},zooSite)}
export function flowerBlocked(x:number,z:number){return flowerBeds.some(b=>inside({x,z},b))}
// An animal wanders a small loop around its home spot inside the paddock.
export function zooPose(i:number,t:number){
 const a=zooAnimals[i]!,speed=a.kind==='elephant'?.11:a.kind==='giraffe'?.14:.2
 const u=t*speed+i*1.7,walk=(Math.sin(u*.9)+1)/2
 const x=a.x+Math.cos(u)*a.roam,z=a.z+Math.sin(u)*a.roam*.7
 const yaw=Math.atan2(-Math.sin(u)*a.roam,Math.cos(u)*a.roam*.7)
 return {x,z,yaw,stride:walk>.25?1:0,phase:u*6}
}
