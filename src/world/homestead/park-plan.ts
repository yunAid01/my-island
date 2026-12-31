// The hill park on the big north lawn, inside the running track. World metres.
// Two straight walks cross at the fountain: one from the south gate to the
// pavilion over the sea, one from the east gate to the clipped puppies. Each
// quarter has one use, and everything stands in step with the two axes.
export const parkCentre={x:-18.5,z:-128.6} as const
const {x:cx,z:cz}=parkCentre
export const parkLawn={left:-43.1,right:6.1,back:-141.1,front:-116.1} as const
export const onParkLawn=(x:number,z:number,margin=0)=>x>=parkLawn.left-margin&&x<=parkLawn.right+margin&&z>=parkLawn.back-margin&&z<=parkLawn.front+margin
/** Middle of the west and the east quarters. */
export const parkWest=-33.5,parkEast=-3.5
export const parkFountain={x:cx,z:cz,r:3} as const
export const parkCourt=5
export const parkGazebo={x:cx,z:-137.6,r:2.3} as const
// Gates: `across` runs along x for the south gate and along z for the east one.
export const parkGates=[{x:cx,z:-117,yaw:0},{x:5.2,z:cz,yaw:Math.PI/2}] as const
export const gateHalf=1.95
export const parkGoal={x:cx,z:-119.4} as const
/** The fire court of the north-west quarter. */
export const parkFire={x:parkWest,z:-136,ring:3.15,court:4.3} as const
export const parkFireSeats=[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return {x:parkFire.x+Math.cos(a)*parkFire.ring,z:parkFire.z+Math.sin(a)*parkFire.ring}})
/** A big puppy between two small ones closes the west walk. */
export const parkTopiaries=[[-39.6,cz,1.35],[-39.6,cz-3.1,.9],[-39.6,cz+3.1,.9]] as const
export const parkSwings=[{x:-37.4,z:-121},{x:-29.6,z:-121}] as const
export const swingFrame={gap:1.05,leg:2.3,foot:.8} as const
export const parkTables=[[-8.2,-123.4],[1.2,-123.4],[-8.2,-118.9],[1.2,-118.9]] as const
// The third number turns the bench; 0 looks south.
export const parkBenches=[
 [-9.3,cz-2.3,0],[1.6,cz-2.3,0],[-9.3,cz+2.3,Math.PI],[1.6,cz+2.3,Math.PI],[-28.6,cz-2.3,0],[-28.6,cz+2.3,Math.PI],
 [cx-3.4,cz-5.75,0],[cx+3.4,cz-5.75,0],[cx-3.4,cz+5.75,Math.PI],[cx+3.4,cz+5.75,Math.PI],[parkEast,-139.6,0]] as const
export const parkLamps=[[cx-2.1,-119.6],[cx+2.1,-119.6],[cx-2.1,-134.2],[cx+2.1,-134.2],[-6.4,cz-2.1],[-6.4,cz+2.1],[3.6,cz-2.1],[3.6,cz+2.1],[-31.2,cz-2.1],[-31.2,cz+2.1],[-36.6,cz-2.1],[-36.6,cz+2.1]] as const
// Clipped ornamental trees, low enough for the runners' big flag to fly past.
export const parkTrees=[[-24.6,-118.6],[-12.4,-118.6],[-24.6,-138.8],[-12.4,-138.8],[parkWest,-119],[-41,-118.2],[4,-139],[-41,-139]] as const
// Clipped hedges and flower beds: centre and half sizes.
export const parkHedges=[
 [-32.1,-140.75,10.4,.32],[-4.9,-140.75,10.4,.32],[-32.1,-116.45,10.4,.32],[-4.9,-116.45,10.4,.32],
 [-42.75,cz,.32,11.2],[5.75,-135.9,.32,4],[5.75,-121.3,.32,4]] as const
export const parkBeds=[[-6.9,-137.2,2,.5],[-6.9,-134.2,2,.5],[-.1,-137.2,2,.5],[-.1,-134.2,2,.5],[cx-3.6,-121.5,1.3,.5],[cx+3.6,-121.5,1.3,.5]] as const
type Row=readonly [number,number,number,number]
const blocks:readonly Row[]=[...parkHedges,...parkBeds,...parkTopiaries.map(([x,z,h]):Row=>[x,z,h,h]),...parkSwings.map(({x,z}):Row=>[x,z,1.75,.22]),
 ...parkTables.map(([x,z]):Row=>[x,z,1.35,1.15]),...parkBenches.map(([x,z]):Row=>[x,z,.85,.35])]
const pair=[-1,1] as const
const posts:readonly (readonly [number,number,number])[]=[...parkTrees.map(([x,z])=>[x,z,1.1] as const),...parkLamps.map(([x,z])=>[x,z,.34] as const),
 ...parkGates.flatMap(g=>pair.map(s=>[g.x+s*gateHalf*Math.cos(g.yaw),g.z+s*gateHalf*Math.sin(g.yaw),.5] as const)),
 ...parkSwings.flatMap(({x,z})=>pair.flatMap(a=>pair.map(b=>[x+a*swingFrame.leg,z+b*swingFrame.foot,.32] as const))),
 [parkFire.x,parkFire.z,1.3],...parkFireSeats.map(p=>[p.x,p.z,.78] as const),[parkFountain.x,parkFountain.z,parkFountain.r+.3]]
// Four railed sides with a bench each; the south side opens to the walk, the
// north side to the sea.
function gazeboSolid(x:number,z:number){
 const u=Math.abs(z-parkGazebo.z),v=Math.abs(x-parkGazebo.x),out=v*.866+u*.5,along=Math.abs(u*.866-v*.5)
 return out>1.28&&out<2.25&&along<(out<1.75?.95:1.2)||Math.hypot(v-1.15,u-1.99)<.33
}
export function parkBlocked(x:number,z:number){
 if(!onParkLawn(x,z,.3))return false
 return gazeboSolid(x,z)||posts.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||
  blocks.some(([a,b,w,d])=>Math.abs(x-a)<w+.2&&Math.abs(z-b)<d+.2)
}
