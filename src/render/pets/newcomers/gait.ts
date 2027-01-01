import * as T from 'three'
import type {DanceStep} from '../../../world/quests/dance.ts'
import type {Newcomer} from './shapes.ts'

type Joints={root:T.Object3D,stage:T.Object3D,body:T.Object3D,head:T.Object3D,tail:T.Object3D,arms:readonly T.Object3D[],feet:readonly T.Object3D[]}
const {sin,cos,abs,max,min,PI}=Math,damp=T.MathUtils.damp
// How each of them walks: 냥냥이 trips along, 토실이 bounces, 몽글이 waddles.
const manner={nyang:{stride:.2,bounce:.03,sway:.055,wag:3.1},tosil:{stride:.23,bounce:.085,sway:.035,wag:7},mongsil:{stride:.18,bounce:.026,sway:.1,wag:5}} as const
/** The steps of a short-legged figure: a planted foot keeps its place on the ground while the body passes over it. */
export function gait(id:Newcomer,{root,stage,body,head,tail,arms,feet}:Joints){
 const {stride:reach,bounce,sway,wag}=manner[id]
 let phase=.5,moving=0,speed=0,lastYaw=root.rotation.y,turn=0
 return (t:number,distance:number,dt:number,dance?:DanceStep)=>{
  const yaw=root.rotation.y-lastYaw,pace=distance/max(.001,dt);lastYaw=root.rotation.y
  turn=damp(turn,max(-5,min(5,Math.atan2(sin(yaw),cos(yaw))/max(.001,dt))),7,dt)
  speed=damp(speed,pace,12,dt);moving=damp(moving,min(1,pace/.5),20,dt)
  const fast=T.MathUtils.smoothstep(speed,1.35,7.8),support=.56-.34*fast
  phase=(phase+distance*support/(reach*root.scale.x))%1
  const beat=2*PI*phase,weight=sin(beat+.28)*moving,push=.5-.5*cos(2*beat-.46),breath=sin(2.6*t)
  stage.rotation.y=dance?.spin??0;stage.position.y=.72*(dance?.hop??0)
  if(dance){
   body.position.set(.53*dance.shift,.355+.56*dance.bob,0);body.rotation.set(.42*dance.nod,dance.turn,1.24*dance.lean)
   head.rotation.set(-.16+dance.nod,-.28*dance.turn,-.82*dance.lean)
  }else{
   body.position.set(-.02*weight,.355+.006*breath+push*moving*(bounce+.04*fast),0)
   body.rotation.set(.12*fast,.08*weight,sway*weight-.018*turn)
   // The head stays nearly level over the swaying body and looks about when they stand.
   head.rotation.set(-.16-.08*fast-.03*push*moving,.17*sin(t*1.5)*(1-moving)+.036*turn-.05*weight,.045*sin(t*1.9)*(1-moving)-.6*sway*weight)
  }
  body.scale.set(1+.008*breath,1-.006*breath,1+.008*breath)
  feet.forEach((foot,i)=>{
   const side=i?1:-1,q=(phase+i*.5)%1,swing=max(0,(q-support)/(1-support)),arc=16*swing*swing*(1-swing)*(1-swing)
   const step=dance?.limbs[i],stride=.5+(swing*swing*(3-2*swing)-q)/support
   if(step){foot.position.set(side*.088,.103+.5*step.lift,.05+.45*step.kick);foot.rotation.x=-1.6*step.lift}
   else{foot.position.set(side*.088,.103+arc*moving*(.06+.05*fast),.05+reach*stride*moving);foot.rotation.x=arc*(1-2*swing)*.6*moving}
   // Arms rest against the tummy with the paws turned in, and swing a little.
   const arm=arms[i]!
   if(step)arm.rotation.set(-.34-step.reach,0,side*.86*step.open)
   else arm.rotation.set(-.3+stride*moving*.7,.05*side,side*(.3+.3*fast+.03*breath))
  })
  const swish=sin(wag*t)
  tail.rotation.set(0,(id==='nyang'?.2:.3)*swish-.09*turn+.15*weight,id==='nyang'?.22*sin(wag*t-.5):.1*abs(swish))
 }
}
