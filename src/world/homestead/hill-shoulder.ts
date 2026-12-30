import {smooth} from '../smooth.ts'

// The west shoulder of the hill: its edge runs on from the lawn by the big
// station straight to the rocks of the tunnel, with no bay cut out of it, so
// that the grass over the tunnel belongs to the lawn. World metres.
const back=-84,front=-60.4
const edge=(z:number)=>-62.6-.45*Math.sin((z+86)*.28)
/** How much of the ground there is raised to the level of the lawn. */
export const shoulderRise=(x:number,z:number)=>x>-44||x<-68||z<-90||z>-60?0:
 smooth(4.4,.2,edge(z)-x)*smooth(-44,-47,x)*smooth(-62.5,-66,z)*smooth(-90,-86,z)
/** The posts of the rail: along the sea, round behind the rocks and on above the slope. */
export const shoulderPosts=[...Array.from({length:7},(_,i)=>{const z=back+2.3+i*2.42;return [edge(z)+.55,z] as const}),
 [-61.6,-64.9],[-59.9,-63],[-57.6,-61.7],[-55.4,front-.35],[-53,front-.4],[-50.5,front-.4],[-48,front-.5],[-45.6,front-.8],[-43.4,-61.6],[-41.2,-62],[-39,-62.3]] as const
// From the rocks on, the walk keeps to the inner side of each stretch of rail.
const bend=shoulderPosts.slice(6),inside=(x:number,z:number)=>bend.slice(1).every(([u,v],i)=>{
 const [a,b]=bend[i]!,dx=u-a,dz=v-b
 return ((x-a)*dz-(z-b)*dx)/Math.hypot(dx,dz)>.35
})
// The lawn ends at its rail.
// null is an edge, undefined leaves the question to the rest of the island.
export function shoulderGround(x:number,z:number,terrain:()=>number):number|null|undefined{
 if(x<-68||x>-34||z<back||z>-59.6)return undefined
 const y=terrain()
 if(y<=.9)return undefined
 return y>6.1&&x>edge(z)+1&&inside(x,z)?y:null
}
