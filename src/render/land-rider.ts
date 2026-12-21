import * as T from 'three'
import type {Vehicle} from '../world/garage.ts'
import type {ridingLimbs} from './rider.ts'

type Mount={seat:number,phase?:()=>number}
const lean={
 bike:[.147,.117],motorbike:[.214,.182],car:[.037,.043],tank:[.077,.019],dragon:[.125,.152]
} as const

export function landRider(body:T.Group,head:T.Group,seated:ReturnType<typeof ridingLimbs>){
 const inv=new T.Quaternion()
 return (kind:Vehicle,model:Mount,t:number,steering:number)=>{
  const bicycle=kind==='bike',bars=bicycle||kind==='motorbike'
  const phase=bicycle?model.phase?.()??0:0
  const [pitch,bank]=lean[kind]
  const roll=-bank*steering+(bicycle?.023*Math.cos(phase):0)
  body.rotation.set(pitch+.011*Math.sin(t*2.8),0,roll)
  // Pivot at the pelvis. The ground anchor remains the network position.
  body.position.set(0,-.4,0).applyQuaternion(body.quaternion)
  body.position.y+=model.seat
  head.rotation.set(-.12-pitch+.018*Math.sin(t*2),.19*steering,-.51*roll)
  const turn=bars?.26*steering:kind==='car'?-.36*steering:0
  // Contact points in saddle coordinates, before the independent torso lean.
  seated.pose(inv.copy(body.quaternion).invert(),1,(side,hand,foot)=>{
   if(bars||kind==='car'){
    const dx=hand.x*Math.sin(turn)
    hand.x*=Math.cos(turn)
    if(bars)hand.z-=dx
    else hand.y+=dx
    // The boot origin is .128 above the sole.
    foot.y+=.128
    foot.z+=.05
   }
   if(bicycle)foot.set(side*.32,-.354+.128-side*.126*Math.cos(phase),.215-side*.126*Math.sin(phase))
  })
 }
}
