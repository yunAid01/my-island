import {fenceRuns,roadGate,seaGate} from '../../world/homestead/hill-fence.ts'
import type {Joiner} from '../parts/house-kit.ts'

const white=0xfbf3e2,shade=0xeadfc8,oak=0xb67c4c,leaf=[0x82b863,0x78ae5b] as const,rose=[0xff9fb0,0xffd37a,0xfff3e2] as const
const high=.86,bay=2.2
/** White pickets on two rails between square posts, all standing on the lawn. */
export function hillYardFence(k:Joiner,y:number){
 for(const [[a,b],[u,v]] of fenceRuns.map(r=>[r[0]!,r[1]!] as const)){
  const l=Math.hypot(u-a,v-b),n=Math.round(l/bay),step=l/n
  k.within(a,y,b,{ry:Math.atan2(u-a,v-b)},()=>{
   for(let i=0;i<=n;i++)post(k,i*step)
   for(const h of [.28,.62])k.box(shade,-.03,h,l/2,.05,.085,l)
   for(let i=0;i<n;i++){
    const count=Math.round((step-.2)/.31),gap=(step-.2)/count
    for(let j=0;j<count;j++){const z=i*step+.1+(j+.5)*gap;k.box(white,.02,high/2-.02,z,.045,high,.15);k.box(white,.02,high-.02,z,.045,.106,.106,{rx:Math.PI/4})}
   }
  })
 }
 smallGate(k,y,seaGate);smallGate(k,y,roadGate)
}
function post(k:Joiner,z:number){
 k.box(white,0,.5,z,.17,1.06,.17);k.box(shade,0,1.05,z,.25,.06,.25);k.ball(white,0,1.13,z,.09)
}
// By the sea stairs and towards the main road: a low arch of roses, its two leaves standing open against the fence.
function smallGate(k:Joiner,y:number,{x,z,yaw,half}:typeof seaGate|typeof roadGate){
 const {PI,cos,sin}=Math
 k.within(x,y,z,{ry:yaw},()=>{
  for(const s of [-1,1]){k.box(oak,s*half,1.15,0,.19,2.36,.19);k.box(white,s*half,.12,0,.29,.2,.29)}
  const bend=(a:number,h:number)=>[-half*cos(a),h+half*.55*sin(a),0] as const
  k.tube(oak,.075,Array.from({length:9},(_,i):[number,number,number]=>[...bend(PI*i/8,2.27)]),6)
  for(let i=0;i<=16;i++){const [u,h]=bend(PI*i/16,2.36);k.ball(leaf[i%2]!,u,h,0,.16,.14,.18);if(i%2)for(const e of [-1,1])k.ball(rose[(i>>1)%3]!,u,h+.03,e*.16,.06)}
 })
}
