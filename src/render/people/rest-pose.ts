import * as T from 'three'
import type {strideLeg} from './stride-rig.ts'

// Sitting down for a rest: small legs dangling and kicking by turns, mittens in
// the lap, the big head tipping from side to side. Riding, where hands hold a
// bar and boots a stirrup, stays in rider.ts.
// A number is how far out a swing's ropes hang.
export type RestStyle='lap'|'floor'|'sled'|'keys'|number
type Limb=ReturnType<typeof strideLeg>
type Rig={body:T.Group,head:T.Group,arms:readonly T.Group[],limbs:readonly Limb[]}
const down=new T.Vector3(0,-1,0),{smoothstep}=T.MathUtils
const twist=new T.Quaternion(),knee=new T.Vector3(),foot=new T.Vector3(),turn=new T.Euler(),hand=new T.Vector3(),aim=new T.Vector3()
// The cushion is .4 above the feet; a thigh is half as thick as this lift.
export const restHip=.4,restLift=.085
// On a bench they sit a little to the front, so the shins clear its edge.
const calf=.262
// Busy little feet for a while, then a quiet moment.
export const kicking=(t:number)=>.22+.78*smoothstep(Math.sin(t*.83),-.35,.45)
// 0 hangs straight down; heels never swing back into the seat.
export const kickAngle=(t:number,side:number)=>.24+.42*kicking(t)*(.5+.5*Math.sin(t*4.6+(side>0?Math.PI:0)))
// Now and then the head tips to one side and stays there for a moment.
export const headTip=(t:number)=>{const n=Math.floor(t/6.4),u=t-n*6.4;return (n%2?-1:1)*smoothstep(u,1.2,1.9)*(1-smoothstep(u,4.6,5.3))}

function reach(arm:T.Group,side:number,x:number,y:number,z:number,roll=0){
 arm.position.set(side*.377,.795,0)
 aim.copy(hand.set(side*x,y,z)).sub(arm.position).normalize()
 arm.quaternion.setFromUnitVectors(down,aim).multiply(twist.setFromAxisAngle(down,side*roll))
}
export function restPose({body,head,arms,limbs}:Rig,seed=0){
 let last=-9,began=0
 return (clock:number,style:RestStyle='lap',lift=restLift,forward=style==='lap'?.1:0)=>{
  const t=clock+seed*2.3
  if(clock-last>.4||clock<last)began=clock
  last=clock
  // A soft plop onto the cushion, settled within a second.
  const age=clock-began,plop=age<1.2?Math.exp(-5*age)*Math.sin(age*13):0
  const breath=Math.sin(t*2.3),sway=Math.sin(t*1.15),tip=headTip(t),busy=kicking(t),floor=style==='floor',keys=style==='keys'
  body.position.set(0,lift-.07*plop,forward)
  body.rotation.set((keys?.1:floor?-.07:.035)+.012*breath,0,.028*sway)
  head.position.y=1.39+.012*breath-.03*plop
  head.scale.set(1+.05*plop,1-.09*plop,1+.05*plop)
  head.rotation.set((keys?-.02:-.13)+.025*breath+.05*Math.abs(tip),.1*Math.sin(t*.7)+.16*tip,.045*sway+.15*tip)
  limbs.forEach((limb,i)=>{
   const s=i?1:-1
   if(floor||style==='sled'){
    // Legs out in front, boots apart, toes wagging like a puppy's tail.
    const wag=Math.sin(t*4.2+(i?1.1:0))*busy
    knee.set(s*.03,.035,.19);foot.set(s*(floor?.01:.06),-.035,.4)
    limb.sit(knee,foot,turn.set(-1.02+.1*wag,s*(floor?.1+.1*wag:.2+.17*wag),0,'YXZ'))
    return
   }
   const a=kickAngle(t,s)
   knee.set(-s*.015,.012,.285);foot.set(s*.005,knee.y-calf*Math.cos(a),knee.z+calf*Math.sin(a))
   limb.sit(knee,foot,turn.set(-.75*a+.12,-s*.2,0,'YXZ'))
  })
  arms.forEach((arm,i)=>{
   const s=i?1:-1
   if(typeof style==='number')reach(arm,s,style,.795-Math.sqrt(Math.max(0,.14-(style-.377)**2)),.02)
   else if(keys)reach(arm,s,.27,.62+.035*Math.sin(clock*13+i*Math.PI),.33)
   // Leaning back on both hands for a picnic, otherwise mittens on the knees.
   else if(floor)reach(arm,s,.53,.5,-.17)
   else reach(arm,s,.19,.535+.008*breath,.27,1.2)
  })
 }
}
