import * as T from 'three'
import type {FishingPose} from '../../../world/talk/pair.ts'
import {netAim} from './net-aim.ts'
import type {NetKind} from '../gear/net-models.ts'
import {reachFor} from '../../people/two-hands.ts'
import {celebrate,missSeconds} from '../../../world/quests/celebrate.ts'

type Phase=FishingPose['phase']
const ramp=T.MathUtils.smoothstep

// Fish packets carry time since the last phase change. Both the player and
// the tackle sample the same rig, even if the network draws the rod first.
export function castAction(){
 const body=new T.Object3D(),right=new T.Object3D(),left=new T.Object3D()
 const head=new T.Euler(),hand=new T.Vector3(),palms=new T.Vector3()
 const grip=new T.Vector3(),line=new T.Vector3(),pole=new T.Vector3(),turn=new T.Quaternion(),angles=new T.Euler()
 function mitten(target:T.Vector3,arm:T.Object3D){
  return target.set(0,-.291,0).applyQuaternion(arm.quaternion).add(arm.position)
   .applyQuaternion(body.quaternion).add(body.position)
 }
 return (phase:Phase,seconds:number,net:NetKind|false|undefined,water=0,distance=1.6)=>{
  const t=Math.max(0,seconds),caught=phase==='caught',returning=caught||phase==='miss'
  const {pose,lift}=celebrate(caught?t:-1)
  const cast=phase==='cast',flight=cast?ramp(t,.218,.7):1
  const torsoLoad=cast?ramp(t,0,.169)*(1-ramp(t,.169,.37)):0
  const wristLoad=cast?ramp(t,0,.211)*(1-ramp(t,.211,.407)):0
  const drive=cast?ramp(t,.164,.369)*(1-ramp(t,.369,.7)):0
  // The shaft trails the wrist, overshoots, then settles across cast → wait.
  const age=(cast?t:phase==='wait'?t+.7:0)-.348
  const spring=age>0?Math.sin(27*age)*Math.exp(-8*age):0
  const bite=phase==='bite'?ramp(t,0,.094)*(.79+.21*Math.sin(19*t)):0
  const tug=!net&&returning?(caught?.95:.4)*(1-ramp(t,0,.31)):0
  const pull=returning?ramp(t,net?.32:.076,net?.587:.38)*(1-ramp(t,.536,.854)):0
  const dip=net?ramp(t,.05,.252)*(1-ramp(t,.294,.558)):0
  const sweep=net?ramp(t,.134,.42)*(1-ramp(t,.455,.772)):0
  const gather=caught?ramp(t,.689,.968)*pose:0
  const ready=cast?ramp(t,0,.141):caught?1-ramp(t,3.31,3.6):
   phase==='miss'?1-ramp(t,.788,1.1):1
  const hold=ready-gather
  // The one that got away: shoulders sag, the head drops and shakes slowly.
  const sag=phase==='miss'?ramp(t,.55,.95)*(1-ramp(t,missSeconds-.4,missSeconds)):0
  const breath=phase==='wait'?Math.sin(t*3.2):0
  const shift=drive+dip-pull
  const lean=.037*hold-.139*torsoLoad+.159*drive+.277*dip-.174*pull+.091*(bite+tug)
  const both=net==='scoop'
  const twist=both?hold*(.56*sweep-1.46):-.56*torsoLoad+.3*drive-.312*pull+.34*sweep+.082*hold
  const sink=.057*torsoLoad+.079*drive+.114*dip+.056*pull+.036*bite
   +.067*caughtCrouch(caught,t)
  body.rotation.set(lean,twist,.073*shift-.051*torsoLoad)
  body.position.set(-.061*shift,.4*(1-Math.cos(lean))-sink+.008*breath,
   -.39*Math.sin(lean)+.071*shift)
  head.set(-.22+.208*hold-.64*lean+.235*dip+.148*pose+.046*bite,
   twist*(-.78)+.07*hold-.105*sweep,-.073*shift+.111*pose*Math.sin(t*4.32))
  head.x+=.42*sag;head.y+=.22*sag*Math.sin((t-.7)*7)
  body.rotation.x+=.13*sag;body.position.y-=.035*sag

  // Rotate the lead shoulder away from the face for the backcast. During
  // recovery the thumbs turn inwards to support the fish under its belly.
  right.position.set(-.377+.06*gather-.093*wristLoad-.12*pull,.795,.126*gather+.059*pull)
  left.position.set(.377-.06*gather,.795,.126*gather)
  right.rotation.set(-1.48*hold-.48*wristLoad+.287*drive+.314*dip-.369*pull
   -.086*breath+.121*bite-1.656*gather,0,-.252-.204*hold-.975*wristLoad-.367*pull+.634*gather)
  left.rotation.set(-.686*hold-.86*torsoLoad+.372*drive-.469*bite-.859*pull-1.656*gather,
   0,.252+.429*drive+.734*dip-.751*gather)
  // The big net takes both hands: the right one low before the chest, the left one wherever
  // the pole passes nearest to its shoulder. The body turns to swing it.
  if(both)reachFor(right,grip.set(-.28,.58,.37),hold)
  mitten(hand,right)
  if(both){
   const {pitch,yaw}=netAim({dip,sweep,pull,hand},'scoop',water,distance)
   pole.set(0,0,1).applyEuler(angles.set(pitch,yaw,0,'YXZ')).applyQuaternion(turn.copy(body.quaternion).invert())
   reachFor(left,grip.addScaledVector(pole,T.MathUtils.clamp(pole.dot(line.subVectors(left.position,grip)),.36,.7)),hold)
  }
  mitten(palms,left).lerp(hand,.5)
  palms.y+=.045
  palms.z+=.069
  body.position.y+=lift
  hand.y+=lift
  palms.y+=lift
  const pitch=.571+.452*wristLoad-.434*drive+.029*breath-.116*bite+.603*pull
  const yaw=-.312-1.98*wristLoad+.248*drive-.417*pull
  return {body,head,right,left,hand,palms,lift,pose,pitch,yaw,flight,spring,
   bite,tug,pull,dip,sweep}
 }
}

function caughtCrouch(caught:boolean,t:number){
 if(!caught)return 0
 return ramp(t,.52,.648)*(1-ramp(t,.648,.739))+ramp(t,1.16,1.26)*(1-ramp(t,1.26,1.44))
}
