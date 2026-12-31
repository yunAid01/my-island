import {eased as smooth} from '../../world/smooth.ts'
import {littleBreak} from './little-breaks.ts'
import type {animalFigure} from '../people/animal-crew.ts'
const {sin,cos,PI}=Math
type Figure=ReturnType<typeof animalFigure>
type Point={x:number,z:number}
type Job={period:number,offset:number,pitch:number,scan:number,left:number,right:number,spread:number,beat:number}
// Existing hand props stay mounted: cafe's cup, tailor's pins, shop acorn,
// pet comb and insect magnifier. Other workers inspect/show stock; no fake
// item transfer or newly allocated prop meshes.
export const jobs={
 cafe:{period:14,offset:1,pitch:.16,scan:.10,left:.36,right:1.23,spread:.14,beat:1.4},
 furniture:{period:18,offset:4,pitch:.10,scan:.34,left:.75,right:.72,spread:.48,beat:.8},
 tailor:{period:15,offset:8,pitch:.23,scan:.12,left:1.04,right:.60,spread:.12,beat:2.2},
 supplies:{period:12,offset:5,pitch:.25,scan:.17,left:.31,right:.98,spread:.10,beat:1.7},
 garage:{period:17,offset:2,pitch:.34,scan:.19,left:.47,right:.43,spread:.24,beat:2.4},
 fishing:{period:16,offset:7,pitch:.15,scan:.30,left:.38,right:.92,spread:.42,beat:1.1},
 boats:{period:19,offset:5,pitch:.04,scan:.38,left:.95,right:.34,spread:.58,beat:.9},
 market:{period:13,offset:3,pitch:.19,scan:.26,left:.72,right:.55,spread:.16,beat:2.6},
 flowers:{period:17,offset:9,pitch:.21,scan:.20,left:.44,right:1.35,spread:.24,beat:1.5},
 exchange:{period:12,offset:6,pitch:.28,scan:.11,left:1.03,right:.24,spread:.16,beat:3.4},
 pets:{period:16,offset:2,pitch:.22,scan:.10,left:.28,right:1.04,spread:.22,beat:2},
 mineshop:{period:19,offset:7,pitch:.11,scan:.29,left:.83,right:.44,spread:.30,beat:1.2},
 hammers:{period:14,offset:4,pitch:.20,scan:.24,left:.52,right:1.28,spread:.18,beat:2.8},
 aquarium:{period:20,offset:5,pitch:.09,scan:.37,left:.95,right:.49,spread:.44,beat:.7},
 insectarium:{period:15,offset:6,pitch:.17,scan:.16,left:.30,right:1.30,spread:.09,beat:1.3},
 sauna:{period:21,offset:4,pitch:.20,scan:.14,left:.52,right:.60,spread:.10,beat:.6},
 garden:{period:18,offset:3,pitch:.30,scan:.20,left:.36,right:.91,spread:.14,beat:1.6},
 studio:{period:14,offset:4,pitch:.18,scan:.24,left:.62,right:.80,spread:.18,beat:1.8},
 ticket:{period:11,offset:1,pitch:.23,scan:.12,left:.67,right:.83,spread:.16,beat:3},
 guide:{period:20,offset:9,pitch:.02,scan:.39,left:.32,right:.88,spread:.66,beat:.6}
} as const satisfies Record<string,Job>
export type StaffJob=keyof typeof jobs
// Pure, bounded role-specific motion sampled on the room/scene clock.
export function jobPose(job:StaffJob,t:number,offset=0){
 const j=jobs[job],age=(((t+offset+j.offset)%j.period+j.period)%j.period)/j.period
 const work=smooth((age-.12)/.16)*(1-smooth((age-.71)/.16)),beat=sin(t*j.beat*PI)
 return {work,pitch:j.pitch*work+.035*sin(t*1.6),yaw:j.scan*work*sin(t*.85),roll:.028*sin(t+offset),
  left:-.17-work*(j.left+.09*beat),right:-.10-work*(j.right-.09*beat),
  leftZ:-.16-work*j.spread*(.82+.18*cos(t*j.beat)),rightZ:.16+work*j.spread*(.82+.18*sin(t*j.beat))}
}
type Blend={time:number,near:number,arrival?:number}
const states=new WeakMap<object,Blend>()
// Ease into a greeting rather than snapping into it when somebody approaches.
export function greetingBlend(identity:object,t:number,near:boolean){
 let state=states.get(identity)
 if(!state||t<state.time){
  state={time:t,near:Number(near)}
  states.set(identity,state)
 }
 state.arrival=near?state.arrival??t:undefined
 // A visitor lingering by the till should still see the shift resume.
 const target=state.arrival===undefined?0:1-smooth((t-state.arrival-2.1)/.85)
 state.near+=(target-state.near)*(1-Math.exp(-(t-state.time)*7))
 state.time=t
 return state.near
}
export function staffWeight(f:Figure,t:number,offset:number,strength=1,lean=0){
 const body=f.head.parent
 if(!body||body===f.model)return
 body.rotation.z=lean;body.rotation.y=(.05*sin(t*1.32+offset)+.022*sin(t*2.15+offset))*strength
 body.scale.y=1+.009*sin(t*2.2+offset)*strength
}
const blend=(a:number,b:number,f:number)=>a+(b-a)*f
const seedOf=new Map(Object.keys(jobs).map((job,k)=>[job,k*1.618+1]))
export function staffMotion(f:Figure,job:StaffJob,t:number,near=false,offset=0,face=0){
 const work=jobPose(job,t,offset),hello=greetingBlend(f.model,t,near),{gain,pose:own}=littleBreak(seedOf.get(job)!+offset,t),free=gain*(1-hello)
 const pose={...work,pitch:blend(work.pitch,own.pitch,free),yaw:blend(work.yaw,own.yaw,free),roll:blend(work.roll,own.roll,free),left:blend(work.left,own.left,free),right:blend(work.right,own.right,free),leftZ:blend(work.leftZ,own.leftZ,free),rightZ:blend(work.rightZ,own.rightZ,free)}
 staffWeight(f,t,jobs[job].offset+offset,1,own.lean*free)
 f.head.rotation.x=blend(pose.pitch,.055*sin(t*1.6),hello)
 f.head.rotation.y=blend(pose.yaw,Math.max(-.65,Math.min(.65,face)),hello+(near?.26*(1-hello)*(1-pose.work):0))
 f.head.rotation.z=blend(pose.roll,.035*sin(t),hello)
 f.eyes.scale.y=(t+offset)%4.8<.14?.1:1
 f.arms[0]!.rotation.set(blend(pose.left,-.72-.30*sin(t*4.6),hello),0,blend(pose.leftZ,-.57,hello))
 f.arms[1]!.rotation.set(blend(pose.right,-.1+.08*sin(t*1.8),hello),0,blend(pose.rightZ,.16,hello))
}
// Indoor shop positions are local room metres; retain their fixed stand and
// collision location. The stand never slides through a counter.
export function roomStaff(f:Figure,job:StaffJob,t:number,visitor?:Point,offset=0){
 const x=(visitor?.x??100)-f.model.position.x,z=(visitor?.z??100)-f.model.position.z
 staffMotion(f,job,t,!!visitor&&Math.hypot(x,z)<3.3,offset,Math.atan2(x,z)-f.model.rotation.y)
}
