import {type SkylineSite} from '../../../world/sky/skyline.ts'
import {ground} from '../../../world/travel/journey.ts'
import type {IslandId} from '../../../world/land/islands.ts'
import {type Mason,PI,sin,cos,sides} from './mason.ts'
import {rosette} from './greenery.ts'

// The raised floor under every monument: ten metres by seven, paved with single
// slabs inside a kerb, with walls that reach down to the ground on a slope.
export type Floor={wall:readonly number[],kerb:readonly number[],slab:readonly number[],trim:number,lamp:number,leaf?:readonly number[],crystal?:readonly number[]}
export const top=.53
export function terrace(k:Mason,id:IslandId,site:SkylineSite,seed:number,f:Floor){
 const level=(x:number,z:number)=>(ground(id,seed,site.x+x,site.z+z)??site.y)-site.y,down=site.foundation
 k.block(f.wall[0]!,0,-down,0,9.84,down+.38,6.84,undefined,.02)
 for(const [half,out,ry] of [[5,3.5,0],[5,3.5,PI],[3.5,5,PI/2],[3.5,5,-PI/2]] as const)k.within(0,0,0,{ry},()=>{
  // Two courses of wall stones are enough: the rest is under the grass.
  const n=Math.round(half*2/1.12),w=half*2/n
  k.as({cap:.35},()=>{for(let r=0;r<2;r++)for(let i=0;i<n+r;i++){
   const size=r&&(i===0||i===n)?w/2:w,x=r?Math.max(-half+w/4,Math.min(half-w/4,(i-n/2)*w)):(i+.5)*w-half
   k.tile(k.pick(f.wall),x,.05-r*.42,out,size-.03,.4,{rx:PI/2},.09)
  }})
  const m=Math.round(half*2/1.6),long=half*2/m
  k.as({cap:.8},()=>{for(let i=0;i<m;i++)k.block(k.pick(f.kerb),(i+.5)*long-half,.27,out-.13,long-.03,.27+.02*k.roll(),.42)})
 })
 k.as({cap:.55},()=>{for(let j=0;j<5;j++)for(let i=0;i<7;i++){
  const w=9.3/7,d=6.3/5,shift=j%2?.2:-.2
  k.tile(k.pick(f.slab),(i-3)*w+(Math.abs(i-3)===3?0:shift),top-.02*k.roll(),(j-2)*d,w-.045,d-.045)
 }})
 stairs(k,f,level,down)
 for(const s of sides){lantern(k,f,s*1.84,3.72,down);skirt(k,f,s,level)}
}
// Broad worn treads. Each riser is buried, so the low side still meets the path.
function stairs(k:Mason,f:Floor,level:(x:number,z:number)=>number,down:number){
 const foot=Math.min(.086,Math.max(-.39,level(0,4.09)+.059)),rise=(top-foot)/4
 for(let i=0;i<4;i++){
  const y=top-rise*(i+1),z=3.36+.22*i,w=2.42+.15*i,low=Math.min(-down,level(-w/2,z),level(w/2,z))
  k.block(f.wall[0]!,0,low,z,w-.1,y-low-.1,.2,undefined,.02)
  for(let j=0;j<3;j++)k.block(k.pick(f.kerb),(j-1)*w/3,y-.13,z,w/3-.02,.13,.3)
 }
}
// A stone lamp on its own footing. The light sits behind four bars.
function lantern(k:Mason,f:Floor,x:number,z:number,down:number){
 k.block(f.wall[1]??f.wall[0]!,x,-down,z,.62,down+.34,.66)
 k.as({cap:.6},()=>k.block(f.kerb[0]!,x,.34,z,.76,.16,.8))
 k.lathe(f.kerb[1]??f.kerb[0]!,x,.5,z,[[.2,0],[.2,.05],[.11,.13],[.11,.26],[.26,.36],[.26,.42],[0,.42]],10)
 k.as({glow:1,gloss:.5},()=>k.lathe(f.lamp,x,.92,z,[[.15,0],[.19,.14],[.18,.3],[.14,.38]],10))
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2;k.block(f.wall[0]!,x+.2*sin(a),.9,z+.2*cos(a),.05,.42,.05,{ry:a})}
 k.as({cap:.9},()=>k.lathe(f.kerb[0]!,x,1.3,z,[[0,-.01],[.36,0],[.35,.06],[.17,.17],[.08,.27],[0,.3]],10))
 k.orb(f.trim,x,1.63,z,.07,8)
}
// Boulders and plants tucked against the corners, so the floor grows out of the land.
function skirt(k:Mason,f:Floor,s:number,level:(x:number,z:number)=>number){
 const rocks=[[5.12,2.9,.4],[4.72,3.62,.3],[5.2,-2.95,.42]] as const
 for(const [u,z,r] of rocks){
  const x=u*s,y=level(x,z)
  k.as({cap:.75},()=>k.orb(k.pick(f.wall),x,y+r*.25,z,[r,r*.72,r*.86],7,{ry:u*3+s,rz:.2*s}))
  if(f.leaf)rosette(k,f.leaf,x+.22*s,y,z+.2,{count:5,long:.62,wide:.075,droop:.42,lift:.75,steps:2})
  if(f.crystal)k.as({gloss:.75,glow:.2},()=>{for(let i=0;i<3;i++){const h=.5+.3*k.roll(),a=i*2.1+s;shard(k,k.pick(f.crystal!),x+.2*sin(a)+.2*s,y-.1,z+.2+.15*cos(a),.12,h,{rz:-.35*sin(a),rx:.35*cos(a)})}})
 }
}
// Six-sided crystal with a slanted point, standing on its foot.
export function shard(k:Mason,c:number,x:number,y:number,z:number,r:number,h:number,t:{rx?:number,ry?:number,rz?:number}={}){
 k.within(x,y,z,t,()=>{k.prism(c,0,0,0,r*.8,r,h,6,{},r*.62,h*.12)})
}
