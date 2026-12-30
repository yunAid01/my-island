import * as T from 'three'
import {farmContact as contact,workBeats,workDuration} from '../../world/farming/farm-motion.ts'
const bedZ=1.34,soilY=.18,beats=[.53,.92,1.31]
const smooth=T.MathUtils.smoothstep
export function mitten(v:T.Vector3,arm:T.Group,body:T.Group){
 arm.updateMatrix()
 return v.set(0,-.291,0).applyMatrix4(arm.matrix).applyMatrix4(body.matrix)
}

// Evaluate any frame independently so a late partner packet gets the same contact
// and recoil without having to run the previous frames. The hips stay over both boots.
export function pose(action:string,t:number,body:T.Group,right:T.Group,left:T.Group,anchor:T.Group,steady=false){
 const ramp=(a:number,b:number)=>smooth(t,a,b)
 const duration=workDuration(action)
 const ready=steady?1:ramp(0,.25)*(1-ramp(duration-.29,duration))
 const hold=(a:number,b:number,c:number,d:number)=>ramp(a,b)*(1-ramp(c,d))
 const strike=(at:number)=>hold(at-.163,at,at+.024,at+.224)
 let lean=0,yaw=0,roll=0,sink=0,reach=0,shift=0
 let lift=1.38,reachArm=.52,flare=-.25,open=.25,pitch=0,aim=0,twist=0
 const pulse=(a:number,b:number,c:number,d:number)=>workBeats.reduce((sum,at)=>
  sum+hold(at+a,at+b,at+c,at+d),0)
 const trough=action==='dig'?pulse(-.42,-.147,.074,.386):hold(.19,.75,1,1.49)
 const target=action==='dig'?(.158*hold(1.31,1.46,2.11,2.28)-.159*hold(2.23,2.45,2.91,3.25)):0
 if(action==='chop'){
  const draw=hold(.14,.56,.708,contact),hit=hold(.775,contact,.93,1.134)
  const check=hold(.93,1.134,1.15,1.33)
  const settle=hold(1.04,1.24,1.25,1.59)
  yaw=-.63*draw+.395*hit+.28*check-.09*settle
  lean=-.142*draw+.236*hit+.143*check-.043*settle
  roll=-.139*draw+.095*hit
  shift=-.103*draw+.084*hit
  reach=.039*hit+.024*check
  sink=.059*draw+.094*hit
  lift=1.32+.73*draw+.385*hit+.19*check
  flare=-.21-.66*draw+.46*hit
  reachArm=.62+.72*draw-.33*hit
  open=.42+.46*hit
  pitch=-.36-.79*draw+.18*hit+.122*check-.11*settle
  aim=.1-.97*draw+.123*hit+.07*check
  twist=.18*draw
 }else if(action==='mine'){
  // Up beside the helmet, then down over the front foot into the rock.
  const draw=hold(.18,.6,.7,contact),hit=hold(.73,contact,.98,1.4)
  lean=-.17*draw+.31*hit
  yaw=-.52*draw+.33*hit
  roll=-.1*draw
  sink=.05*draw+.11*hit
  reach=.07*hit
  lift=1.3+1.05*draw+.08*hit
  flare=-.25-.82*draw+.3*hit
  reachArm=.95+.62*draw+.2*hit
  open=.2-.35*hit
  pitch=.02-1.12*draw+.4*hit
  aim=-.12-1.02*draw+.3*hit
 }else if(action==='build'){
  const hit=strike(beats[0]!)+strike(beats[1]!)+strike(beats[2]!)
  const coil=hold(.12,.31,.34,.53)+hold(.57,.71,.76,.92)+hold(.97,1.1,1.15,1.31)
  lean=.19*hit-.054*coil
  yaw=.235*hit-.132*coil
  roll=-.058*hit
  reach=.073*hit
  sink=.08*hit
  lift=1.53+.43*coil-.44*hit
  reachArm=.87-.42*hit
  pitch=-.32-.45*coil+.28*hit
  aim=.32+.056*Math.sin(t*8)
 }else if(action==='dig'){
  const coil=pulse(-.69,-.444,-.37,-.121),scoop=pulse(.01,.22,.25,.48)
  lean=.345*trough-.139*coil-.13*scoop
  yaw=-.159*coil+.14*scoop
  sink=.083*trough
  lift=1.49+.48*trough-.45*pulse(-.31,0,.07,.41)
  reachArm=lift-.16
  open=.25-.74*trough
  twist=.62*scoop
 }else if(action==='water'){
  const bend=hold(.18,.56,1.55,1.91),sweep=Math.sin((t-.79)*5.1)*bend
  lean=.095*bend
  sink=.063*bend
  roll=-.061*bend
  shift=.065*sweep
  yaw=.07*sweep
  lift=1.705+.058*sweep
  reachArm=.58+.59*bend
  pitch=-.14+.46*bend+.04*sweep
  twist=-.1*bend
  aim=.31*sweep
 }else if(action==='plant'){
  const cast=hold(.33,.607,.74,1.04),press=hold(.82,1.026,1.1,1.405)+hold(1.32,1.59,1.68,1.93)
  sink=.151*trough
  lean=.445*trough+.171*press
  yaw=.21*cast-.087*press
  reach=.134*trough
  roll=.065*cast-.04*press
  lift=1.194+.61*cast+.174*press
  reachArm=1.47+.151*trough
  flare=.39-.27*cast
  open=.056+.28*cast
 }else if(action==='harvest'){
  const pull=pulse(-.01,.272,.31,.59)
  const brace=pulse(-.5,-.15,.03,.31)
  lean=.647*brace+.035*pull
  reach=.165*brace+.122*pull
  sink=.163*brace+.064*pulse(.345,.461,.49,.66)
  yaw=.06*brace*Math.sin(t*17)
  lift=1.55+.576*pull
  reachArm=1.55+.576*hold(.89,1.172,3.03,3.3)
  flare=.545
  open=-.545
 }
 body.rotation.set(lean,yaw,roll)
 body.position.set(shift,.4*(1-Math.cos(lean))-sink,-.4*Math.sin(lean)+reach)
 body.updateMatrix()
 right.rotation.set(-lift*ready,0,-.255+(flare+.255)*ready)
 left.rotation.set(-reachArm*ready,0,.255+(open-.255)*ready)
 mitten(anchor.position,right,body)
 const {x,y,z}=anchor.position
 if(action==='water'||action==='dig')aim+=Math.atan2(target-x,bedZ-z)
 if(action==='dig'){
  const down=Math.atan2(y-soilY+.035,Math.hypot(x-target,bedZ-z))
  pitch=T.MathUtils.lerp(-.26,down,pulse(-.31,0,.07,.41))
 }
 anchor.scale.setScalar(ready)
 anchor.rotation.set(pitch,aim,twist,'YXZ')
 anchor.updateMatrix()
 return ready
}

// Freeze each launch point in actor space, independent of subsequent wrist movement.
