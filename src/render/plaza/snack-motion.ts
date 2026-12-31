import * as T from 'three'
import {fruitReaction} from './snack-fruit.ts'
import {isFruit,snackDuration,type Snack,type SnackKind} from '../../world/plaza/snack.ts'
import {tailored} from '../wardrobe/tailoring.ts'
import {softArm} from '../parts/soft-body.ts'
import {snackSleeve} from '../player-clothes/designer/sleeves.ts'
import {playerHand} from '../people/player-hand.ts'
import {snackModel} from './snack-model.ts'
import {tasteFace} from '../people/expression.ts'

const ease=T.MathUtils.smoothstep
const down=new T.Vector3(0,-1,0)
const skin=0xffe4bd
export const tastingFocus=(age:number)=>ease(age,0,.64)*(1-ease(age,2.63,snackDuration))

// Two short rigid links. Rotate the shoulder forward slightly before the
// elbow straightens, then stop at arm's length instead of scaling either bone.
function arm(parent:T.Group,side:number,fabric:T.MeshStandardMaterial|undefined,dye?:number){
 const sleeve=new T.Group(),wrist=new T.Group()
 sleeve.name='snack-sleeve-'+side;wrist.name='snack-forearm-'+side
 parent.add(sleeve,wrist)
 const size=dye===undefined?1:.85
 const cloth=softArm(tailored(sleeve,'shirt',dye??0xffffff,0,-.105,0,.269*size,.358,.272*size),side)
 if(fabric)cloth.material=fabric
 const cuff=tailored(sleeve,'brim',0xfff6d8,0,-.262,0,.236*size,.056,.236*size)
 tailored(wrist,'mitt',skin,0,-.112,0,.191*size,.386,.183*size)
 const hand=playerHand(parent,side,skin,0,0,0,.218*size,.213*size,.226*size)
 hand.name='snack-hand-'+side
 const rest=new T.Vector3(side*.414*size,.51,.139)
 const shoulder=new T.Vector3(),elbow=new T.Vector3(),direction=new T.Vector3(),pole=new T.Vector3()
 function bone(part:T.Group,a:T.Vector3,b:T.Vector3){
  part.position.copy(a)
  part.quaternion.setFromUnitVectors(down,direction.subVectors(b,a).normalize())
 }
 return (target:T.Vector3,grasp=1)=>{
  if(fabric)snackSleeve(cloth,cuff,side,fabric)
  hand.position.lerpVectors(rest,target,grasp)
  shoulder.set(.332*size*side,.79,.094)
  direction.subVectors(hand.position,shoulder)
  const length=direction.length(),reach=Math.min(.118,Math.max(0,length-.493))
  direction.normalize()
  shoulder.addScaledVector(direction,reach)
  const distance=Math.min(.537,length-reach),half=distance/2
  hand.position.copy(shoulder).addScaledVector(direction,distance)
  pole.set(.67*side,-1,-.04)
  pole.addScaledVector(direction,-pole.dot(direction)).normalize()
  elbow.copy(shoulder).addScaledVector(direction,half).addScaledVector(pole,Math.sqrt(.27**2-half**2))
  bone(sleeve,shoulder,elbow)
  bone(wrist,elbow,hand.position)
  hand.quaternion.copy(wrist.quaternion)
 }
}

export function snackMotion(body:T.Group,head:T.Group,sleeves:T.MeshStandardMaterial[],residentDye?:number){
 const rig=new T.Group()
 const host=residentDye!==undefined
 rig.name=host?'host-sip':'snack-arms';rig.visible=false
 body.add(rig)
 const left=arm(rig,-1,sleeves[0],residentDye),right=arm(rig,1,sleeves[1],residentDye)
 const models=new Map<SnackKind,ReturnType<typeof snackModel>>()
 const mouth=new T.Vector3(),grip=new T.Vector3(),edge=new T.Vector3()
 let serving:T.Group|undefined,reaction:ReturnType<typeof fruitReaction>|undefined
 function hide(){
  rig.visible=false;reaction?.(0)
  if(serving)serving.visible=false
 }
 function pose({kind,age:t}:Snack){
  let item=models.get(kind)
  if(!item){
   item=snackModel(kind)
   item.root.name='serving-'+kind
   models.set(kind,item)
   rig.add(item.root)
  }
  const food=item.root
  if(serving!==food)hide()
  serving=food
  food.visible=rig.visible=true
  const tea=kind==='tea'||kind==='sikhye',cookie=kind==='cookie'||kind==='egg'
  if(tea)food.userData.teaColor=body.userData.teaColor
  const show=ease(t,0,.21)*(1-ease(t,2.95,snackDuration))
  const grasp=ease(t,.035,.435)*(1-ease(t,2.96,snackDuration))
  const lift=ease(t,.43,1.36)*(1-ease(t,tea?2.03:1.57,tea?2.8:2.31))
  const tilt=tea?ease(t,1.05,1.69)*(1-ease(t,1.89,2.45)):0
  const chew=tea?0:Math.sin((t-1.53)*16)*ease(t,1.53,1.72)*(1-ease(t,2.47,2.83))
  const swallow=ease(t,1.81,2.18)*(1-ease(t,2.18,2.59))
  const joy=ease(t,2.02,2.26)*(1-ease(t,2.67,3.06))
  const nod=joy*Math.sin((t-2.05)*9)
  body.rotation.x=.074*lift-.037*swallow
  head.rotation.set(-.167+.535*lift-.107*tilt+.038*chew-.052*swallow+.074*nod,.12*(1-lift),.083*joy)
  head.position.y+=.011*chew-.023*lift+.023*nod
  tasteFace(head,t)
  reaction??=fruitReaction(rig)
  reaction(t)
  if(host)mouth.set(0,-.217,.544)
  else mouth.set(0,-.19,.61)
  mouth.multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
  if(kind==='popcorn'){
   const piece=food.getObjectByName('popcorn-kernel')!
   food.position.set(-.172+.027*chew,.395+.26*show,.333+.193*show)
   food.scale.setScalar(show)
   item.update(t)
   left(grip.set(-.175,-.042,.026).add(food.position),grasp)
   edge.set(.071,.232,.038).multiplyScalar(show).add(food.position)
   const pick=ease(t,.716,1.36)*(1-ease(t,1.59,2.28))
   edge.lerp(mouth,pick)
   piece.position.copy(edge).sub(food.position).divideScalar(Math.max(.001,show))
   right(grip.set(.097+.336*(1-ease(t,.19,.68)+ease(t,1.8,2.53)),-.028,.066).add(edge),grasp)
   return
  }
  if(isFruit(kind)){
   // Roll the unbroken edge towards the lips. The hands support opposite
   // sides from below as the fruit turns back out to reveal the bite.
   food.rotation.set(-.093*lift,.19-2.19*lift,-.08*(1-lift))
   mouth.sub(edge.set(-.142,.087,.061).applyQuaternion(food.quaternion))
   food.position.set(.022*chew,.363+.183*show,.35+.119*show).lerp(mouth,lift)
   food.scale.setScalar(show)
   item.update(t)
   const spread=.243+.11*(1-show)
   right(grip.set(spread,-.042,-.047).add(food.position),grasp)
   left(grip.set(-spread,-.042,-.047).add(food.position),grasp)
   head.rotation.z+=.055*chew
   return
  }
  food.rotation.set(-.43*tilt,0,tea?0:cookie?-.22:.2)
  if(tea)edge.set(0,.108,-.15)
  else if(cookie)edge.set(-.14,.034,-.035)
  else edge.set(0,0,-.09)
  mouth.sub(edge.applyQuaternion(food.quaternion))
  food.position.set(tea?.026:cookie?.17:.065,.527+.029*show,.382+.062*show).lerp(mouth,lift)
  food.scale.setScalar(.02+.98*show)
  item.update(t)
  grip.set(tea?.19:cookie?.091:.34,cookie?-.078:-.022,tea?-.043:0)
  right(grip.applyQuaternion(food.quaternion).add(food.position),grasp)
  if(tea)left(grip.set(-.143,-.063,-.047).applyQuaternion(food.quaternion).add(food.position),grasp)
  else left(grip.set(-.316+.035*chew,.53+.16*swallow,.158+.163*show),grasp)
 }
 return {pose,hide,dispose(){hide();rig.removeFromParent()}}
}
