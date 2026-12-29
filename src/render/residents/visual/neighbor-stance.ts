import * as T from 'three'
import {porchGesture,type LineCue} from '../../../world/residents/life/porch.ts'
import {villagerMotion} from '../../../world/residents/life/villager-motion.ts'
import {followProps} from './neighbor-props.ts'
import {fitResident,homeHeadY} from './home-proportions.ts'
import {homeFootWidth,homeAnkle,sturdyShoes} from './sturdy-shoes.ts'

// How a neighbour walks, waves, sits down and naps, whoever drew them.
type Limb={arm:T.Group,hand:T.Group,leg?:T.Group|undefined,sole:T.Object3D,side:number}
type Parts={root:T.Group,body:T.Group,head:T.Group,pair:readonly Limb[],seed:number,prop:string,hair?:T.Mesh,face:T.Mesh,headY?:number,sturdy?:boolean,
 open:T.Material,blink:T.Material,speech:T.Material}
export function neighborStance({root,body,head,pair,seed,prop,hair,face,open,blink,speech,sturdy=false}:Parts){
 // Nobody sinks through a long hem when they sit down.
 const low=pair.some(p=>p.leg)?1:.45
 const width=homeFootWidth,ankle=homeAnkle
 sturdyShoes(pair);fitResident(body,head,face,pair,sturdy)
 const motion=villagerMotion(width,.31,seed)
 const down=new T.Vector3(0,-1,0),shin=new T.Vector3()
 const carries=['party','camera','phone','peach','keys','crown','heart'].includes(prop)
 function animate(t:number,speed:number,greet:boolean,speaking=false,cue?:LineCue,running=false){
  const act=porchGesture(prop,cue)
  const pose=motion(t,root.position.x,root.position.z,root.rotation.y,speed,greet,speaking,running)
  const {idle,weight,stride,shift,drop,lag,wave,nod,glance,voice}=pose
  face.material=pose.blink>.43?blink:voice>.43?speech:open
  body.position.set(shift,-drop-act.dip,0)
  body.rotation.set(.026*nod+(running?.095:0),-(running?.13:.102)*stride,.042*weight-.025*nod)
  head.position.y=homeHeadY+.008*idle
  const bow=prop==='crown'?.17:prop==='puppy'?.064:.11
  head.rotation.set(-.168+.023*idle+bow*nod+.034*voice+act.bow,
   .16*glance+.069*stride+act.turn,-.045*weight+.066*pose.aware+act.tilt)
  followProps(root,t,lag,act)
  if(hair?.morphTargetInfluences)hair.morphTargetInfluences[0]=lag+.12*idle-.57*act.tilt
  for(let i=0;i<pair.length;i++){
   const {arm,leg,hand,side,sole}=pair[i]!,foot=pose.feet[i]!
   sole.position.set(foot.x,foot.lift,foot.z)
   sole.rotation.set(running?Math.min(.24,foot.lift*1.3)*Math.sign(-foot.z):0,foot.turn,0)
   // Fit the lower limb from the swaying hip to the ankle without pitching the sole.
   if(leg){
   leg.position.set(width*side+shift,.421-drop-act.dip,.012*side*stride)
   shin.set(foot.x-leg.position.x,foot.lift+ankle-leg.position.y,foot.z-leg.position.z)
   leg.scale.y=shin.length()/.308
   leg.quaternion.setFromUnitVectors(down,shin.normalize())
   }
   const steady=side>0&&carries
   // Lift the greeting arm a little before the wave, even with planted feet.
   const swing=-(running?.92:.55)*stride*side+.04*idle-(running?.28:0)-(side<0?.16*pose.aware:0)
   arm.position.set(side*.377,.81,0)
   arm.rotation.x=steady?-1.02+.019*idle-.38*act.reach:side<0?swing*(1-wave):swing
   const offer=side>0?.73*act.reach:0
   arm.rotation.z=side<0?-Math.max(1.79*wave,act.open)+.026*idle:.034*idle+offer+act.open
   if(steady)hand.quaternion.copy(body.quaternion).multiply(arm.quaternion).invert()
   else hand.rotation.set(.08*lag,0,.11*lag)
  }
 }
 function sit(){
  body.position.y=-.19*low
  for(const {leg,sole,side} of pair){
   sole.position.set(side*(width+.014),0,.25)
   if(!leg)continue
   leg.position.set(side*width,.245,-.03)
   shin.set(sole.position.x-leg.position.x,ankle-leg.position.y,sole.position.z-leg.position.z)
   leg.scale.y=shin.length()/.308
   leg.quaternion.setFromUnitVectors(down,shin.normalize())
  }
 }
 // Down on the grass: hips on the ground, legs out in front, toes up.
 function lounge(asleep:boolean,t:number){
  const breath=Math.sin(t*(asleep?1.3:2.1)+seed)
  body.position.y=-.33*low+.008*breath
  body.rotation.x=-.13
  for(const {leg,sole,side} of pair){
   sole.position.set(side*(width+.084),.13,.44);sole.rotation.x=-1.15
   if(!leg)continue
   leg.position.set(side*(width+.004),.1,.02)
   shin.set(sole.position.x-leg.position.x,.02,sole.position.z-leg.position.z)
   leg.scale.y=shin.length()/.308
   leg.quaternion.setFromUnitVectors(down,shin.normalize())
  }
  if(!asleep)return
  face.material=blink
  head.rotation.x=.2+.035*breath;head.rotation.z=.17
 }
 return {animate,sit,lounge}
}
