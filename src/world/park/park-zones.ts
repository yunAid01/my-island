// Two new districts on the empty south lawns of 꾸버랜드. The zoo paddock in
// the south-west is fenced off; visitors watch from the platform on its east
// side. The flower festival in the south-east is a walkable plaza ringed by
// raised beds. Neither touches a paved avenue, a choppable tree or a route.
type Point={x:number,z:number}
export const zooSite={x:-56.3,z:8.3,hx:5.6,hz:4.3}
export const zooGoal={x:zooSite.x+zooSite.hx+1.4,z:zooSite.z-zooSite.hz+.8}
export const zooAnimals=[
 {kind:'giraffe',x:-56.7,z:8.9,yaw:-2.03,size:.76},
 {kind:'elephant',x:-54.2,z:9.4,yaw:1.3,size:.66},
 {kind:'zebra',x:-55.8,z:5.6,yaw:.6,size:.92},
 {kind:'zebra',x:-59.2,z:10.4,yaw:1.8,size:.58,young:true}
] as const
/** What stands inside the fence, as circles the animals walk round. */
export const zooThings=[[-3.2,-.8,.35],[2.4,-2.2,1.1],[-4.4,-3,.6],[-3.7,-3.4,.42],[4.3,2.7,.5],[-4.6,3.3,.38],[1,3.4,.34],[3.6,2.4,.45],[3.2,2.9,.45],[3.2,-.5,.5]] as const
export const zooPond=(x:number,z:number)=>Math.hypot((x-zooSite.x-2.4)/1.35,(z-zooSite.z+2.2)/.9)<1
/** Whether a body reaching `long` ahead and `wide` to its sides may walk straight from one spot to the other. `crown`: how far a tall one stays off the tree, so its neck keeps clear of the trunk. */
export function zooOpen(x0:number,z0:number,x1:number,z1:number,wide:number,long:number,crown=0){
 const {x,z,hx,hz}=zooSite,n=Math.ceil(Math.hypot(x1-x0,z1-z0)*4)||1
 if(Math.abs(x1-x)>hx-long||Math.abs(z1-z)>hz-long)return false
 for(let i=1;i<=n;i++){const a=x0+(x1-x0)*i/n-x,b=z0+(z1-z0)*i/n-z;if(zooThings.some(([u,v,r],k)=>Math.hypot(a-u,b-v)<r+wide+(k?0:crown)&&Math.hypot(a-u,b-v)<Math.hypot(x0-x-u,z0-z-v)))return false}
 return true
}
export const flowerSite={x:56.3,z:8.6,hx:5.6,hz:4.6}
export const flowerGoal={x:flowerSite.x,z:flowerSite.z+.2}
export const flowerBeds=[-1,1].flatMap(sx=>[-1,1].map(sz=>({x:flowerSite.x+sx*3.4,z:flowerSite.z+sz*2.6,hx:1.55,hz:1.1})))
const inside=(p:Point,r:{x:number,z:number,hx:number,hz:number})=>Math.abs(p.x-r.x)<r.hx&&Math.abs(p.z-r.z)<r.hz
export function zooBlocked(x:number,z:number){return inside({x,z},zooSite)}
export function flowerBlocked(x:number,z:number){return flowerBeds.some(b=>inside({x,z},b))}
