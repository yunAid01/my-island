import * as T from 'three'
import {fruitReaction} from './snack-fruit.ts'
import {isFruit,snackDuration,type Snack,type SnackKind} from '../world/snack.ts'
import {tailored} from './tailoring.ts'
import {snackModel} from './snack-model.ts'

const ease=T.MathUtils.smoothstep
const down=new T.Vector3(0,-1,0)
const skin=0xffe4bd
export const tastingFocus=(age:number)=>ease(age,0,.64)*(1-ease(age,2.63,snackDuration))

function arm(parent:T.Group,side:number,fabric:T.MeshStandardMaterial){
 const sleeve=new T.Group(),wrist=new T.Group()
 parent.add(sleeve,wrist)
 const cloth=tailored(sleeve,'shirt',0xffffff,0,-.36,0,.27,.98,.272)
 cloth.material=fabric
 tailored(sleeve,'brim',0xfff6d8,0,-.82,0,.263,.178,.261)
 tailored(wrist,'mitt',skin,0,-.46,0,.195,1.48,.188)
 const hand=tailored(parent,'mitt',skin,0,0,0,.226,.222,.231)
 hand.name='snack-hand-'+side
 const thumb=tailored(parent,'mitt',skin,0,0,0,.126,.138,.134)
 const shoulder=new T.Vector3(side*.361,.794,.052),elbow=new T.Vector3(),direction=new T.Vector3()
 const offset=new T.Vector3(-side*.071,.059,.043)
 function bone(part:T.Group,a:T.Vector3,b:T.Vector3){
  direction.subVectors(b,a)
  part.position.copy(a)
  part.scale.y=direction.length()
  part.quaternion.setFromUnitVectors(down,direction.normalize())
 }
 return (target:T.Vector3,lift:number)=>{
  elbow.set(side*(.436+.025*lift),.594+.177*lift,target.z*.485)
  bone(sleeve,shoulder,elbow)
  bone(wrist,elbow,target)
  hand.position.copy(target)
  thumb.position.copy(target).add(offset)
 }
}

export function snackMotion(body:T.Group,head:T.Group,sleeves:T.MeshStandardMaterial[]){
 const rig=new T.Group()
 rig.name='snack-arms';rig.visible=false
 body.add(rig)
 const left=arm(rig,-1,sleeves[0]!),right=arm(rig,1,sleeves[1]!)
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
   body.add(item.root)
  }
  const food=item.root
  if(serving!==food)hide()
  serving=food
  food.visible=rig.visible=true
  const tea=kind==='tea',cookie=kind==='cookie'
  const show=ease(t,0,.35)*(1-ease(t,2.95,snackDuration))
  const lift=ease(t,.43,1.36)*(1-ease(t,tea?2.03:1.57,tea?2.8:2.31))
  const tilt=tea?ease(t,1.05,1.69)*(1-ease(t,1.89,2.45)):0
  const chew=tea?0:Math.sin((t-1.53)*16)*ease(t,1.53,1.72)*(1-ease(t,2.47,2.83))
  const swallow=ease(t,1.81,2.18)*(1-ease(t,2.18,2.59))
  body.rotation.x=.062*lift-.037*swallow
  head.rotation.set(-.206+.32*lift-.24*tilt+.05*chew-.11*swallow,.12*(1-lift),.048*swallow)
  head.position.y+=.012*chew
  mouth.set(0,-.19,.61).applyQuaternion(head.quaternion).add(head.position)
  if(kind==='popcorn'){
   const piece=food.getObjectByName('popcorn-kernel')!
   food.position.set(-.172+.027*chew,.395+.26*show,.333+.193*show)
   food.scale.setScalar(show)
   item.update(t)
   left(grip.set(-.175,-.042,.026).add(food.position),.17)
   edge.set(.071,.232,.038).multiplyScalar(show).add(food.position)
   const pick=ease(t,.716,1.36)*(1-ease(t,1.59,2.28))
   edge.lerp(mouth,pick)
   piece.position.copy(edge).sub(food.position).divideScalar(Math.max(.001,show))
   right(grip.set(.097+.336*(1-ease(t,.19,.68)+ease(t,1.8,2.53)),-.028,.066).add(edge),pick)
   return
  }
  if(isFruit(kind)){
   // Roll the unbroken edge towards the lips. The hands support opposite
   // sides from below as the fruit turns back out to reveal the bite.
   food.rotation.set(-.093*lift,.19-2.19*lift,-.08*(1-lift))
   mouth.sub(edge.set(-.142,.087,.061).applyQuaternion(food.quaternion))
   food.position.set(.022*chew,.451+.24*show,.4+.182*show).lerp(mouth,lift)
   food.scale.setScalar(show)
   item.update(t)
   const spread=.243+.11*(1-show)
   right(grip.set(spread,-.042,.036).add(food.position),lift)
   left(grip.set(-spread,-.042,.036).add(food.position),lift)
   head.rotation.z+=.055*chew
   reaction??=fruitReaction(body)
   reaction(t)
   return
  }
  food.rotation.set(-.43*tilt,0,tea?0:cookie?-.22:.2)
  if(tea)edge.set(0,.108,-.15)
  else if(cookie)edge.set(-.14,0,-.035)
  else edge.set(0,0,-.09)
  mouth.sub(edge.applyQuaternion(food.quaternion))
  food.position.set(tea?.034:cookie?.21:.081,.444+.241*show,.375+.165*show).lerp(mouth,lift)
  food.scale.setScalar(.02+.98*show)
  item.update(t)
  grip.set(tea?.202:cookie?.091:.34,cookie?-.083:-.022,.007)
  right(grip.applyQuaternion(food.quaternion).add(food.position),lift)
  if(tea)left(grip.set(-.146,-.063,.022).applyQuaternion(food.quaternion).add(food.position),lift)
  else left(grip.set(-.363+.115*chew,.53+.16*swallow,.158+.124*show),swallow)
 }
 return {pose,hide}
}
