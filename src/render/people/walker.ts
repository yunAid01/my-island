import {finishPet} from '../parts/finishes.ts'
import {carve} from '../parts/carvings.ts'
import {petForms} from '../pets/pet-forms.ts'
import * as T from 'three'
import {batch,group,shape} from '../pets/toys.ts'

import {portrait,type Kind} from './portrait.ts'
import {fleece} from '../pets/fleece.ts'
import type {DanceStep} from '../../world/quests/dance.ts'
export function walker(scene:T.Scene,kind:Kind,plaza=false,dressable=false){
 const tiger=kind==='tiger',pink=kind==='pajamas',curl=kind==='curl',fox=kind==='wawa'
 const ink=0x352329,milk=0xfff9ee
 const fur=tiger?0xffbc39:pink?milk:curl?0xaaa4ab:0xf79d37
 const coat=pink?0xffadbd:fur
 const root=group(scene),stage=group(root),body=group(stage,0,.355),head=group(body,0,.39,.065)
 stage.name='pet-step'
 root.name=kind
 if(pink)root.userData.petName='복슬이'
 root.scale.setScalar(curl?.89:tiger?.96:.93)
 const blink=portrait(head,kind),shirt=group(body),tail=group(body,0,.01,-.23)
 const feet:T.Mesh[]=[],ears:T.Group[]=[],arms:T.Group[]=[]
 const reach=curl?.345:tiger?.407:fox?.37:.381
 const toe=fox?milk:curl?0x99929d:fur
 // A stockier cub, a compact curly pup and the Chihuahua's narrower waist.
 shape(shirt,petForms.belly,coat,0,0,0,tiger?1.08:fox?.88:1,curl?.95:1,fox?.92:1)
 shape(shirt,petForms.belly,pink?0xffcad1:curl?fur:milk,0,-.028,.189,.74,.75,.437)
 if(tiger){
  for(let i=0;i<3;i++)carve('streak',shirt,ink,0,.11-i*.088,-.27,.133-i*.018,.021,.022)
 }
 if(pink){
  if(plaza){
   carve('chest',shirt,0xdd463c,0,.101,.265,.222,.101,.062)
   carve('spark',shirt,0xffdf71,0,.062,.332,.052,.056,.015)
  }
  for(const y of [-.085,.018])carve('pin',shirt,ink,0,y,.316,.024,.026,.012)
 }
 for(const s of [-1,1]){
  const ear=group(head,s*(fox?.291:tiger?.326:.427),fox?.247:tiger?.262:.075,0)
  ear.name='pet-ear';ears.push(ear)
  if(fox){
   shape(ear,petForms.prick,fur,0,0,0)
   shape(ear,petForms.prick,0xffb087,0,.04,.068,.62,.66,.59)
  }else if(tiger){
   shape(ear,petForms.tigerEar,fur,0,0,0,1,1.1,1.22)
   shape(ear,petForms.tigerEar,0xff8874,0,.017,.053,.63,.71,.77)
  }else{
   shape(ear,petForms.flop,curl?0x928995:milk,s*.057,-.085,0,curl?1.34:1,curl?1.12:1,curl?1.4:1)
  }
  batch(ear)
  const foot=shape(stage,petForms.paw,toe,s*.153,.103,.046,tiger?1.1:1,1,tiger?1.08:1)
  foot.name=s<0?'left':'right'
  feet.push(foot)
  const arm=group(body,s*(fox?.226:tiger?.287:.262),.114,.052)
  arm.name=s<0?'left-arm':'right-arm'
  arms.push(arm)
  shape(arm,petForms.sleeve,coat,0,-.123,0,.95,1.18,.96)
  shape(arm,petForms.paw,pink||fox?milk:toe,0,-.258,.036,.72,.78,.68)
  if(tiger)carve('streak',arm,ink,s*.083,-.132,.016,.016,.024,.082).rotation.x=-.22
 }
 const plume=group(tail,0,.173,-.158)
 shape(tail,petForms.tail,fur,0,.043,-.03,fox?1.39:tiger?.79:1,fox?1.22:1,fox?1.2:1)
 shape(plume,petForms.ruff,fox?milk:tiger?ink:fur,0,.047,0,curl?1.2:fox?1:.76,fox?1.36:1,fox?1.28:.93)
 if(tiger)shape(tail,petForms.ruff,ink,0,.095,-.18,.74,.33,.91)
 batch(shirt)
 // Both shins share one draw. Their endpoints follow the heel and hip.
 const shins=new T.InstancedMesh(petForms.sleeve,feet[0]!.material,2)
 shins.instanceMatrix.setUsage(T.DynamicDrawUsage)
 shins.castShadow=shins.receiveShadow=true
 shins.boundingSphere=new T.Sphere(new T.Vector3(0,.22,0),.8)
 stage.add(shins)
 finishPet(root,kind)
 const ordinary=[shirt,tail,...ears,...arms]
 type Suit=ReturnType<typeof fleece>
 const suits:Partial<Record<Suit['style'],Suit>>={}
 let worn:Suit|undefined,clock=0,tucked=false
 // Only Boksul has a special wool expression. All other faces keep their
 // own markings, shading and blink textures whichever hood is on.
 const woolFace=()=>pink&&worn?.style==='sheep'
 function dress(look:'base'|'pajamas'|Suit['style']){
  if(!dressable)return
  const paw=pink?0xfffefa:toe
  const next=look==='base'||look==='pajamas'?undefined:(suits[look]??=fleece(head,body,look,paw,kind))
  if(worn===next)return
  if(worn)for(const part of worn.pieces)part.visible=false
  worn=next
  for(const part of ordinary)part.visible=!worn;for(const ear of ears)ear.visible=!worn&&!tucked
  if(worn)for(const part of worn.pieces)part.visible=true
  head.position.y=worn?.464:.39
  blink(clock,woolFace())
 }
 const bone=new T.Object3D()
 const tau=Math.PI*2
 let phase=.5,moving=0,speed=0,lag=0,lastYaw=root.rotation.y,turn=0
 function move(t:number,distance:number,dt:number,dance?:DanceStep){
  const yaw=root.rotation.y-lastYaw
  lastYaw=root.rotation.y
  turn=T.MathUtils.damp(turn,T.MathUtils.clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw))/Math.max(.001,dt),-5,5),7,dt)
  const pace=distance/Math.max(.001,dt)
  speed=T.MathUtils.damp(speed,pace,12,dt)
  moving=T.MathUtils.damp(moving,Math.min(1,pace/.51),20,dt)
  const fast=T.MathUtils.smoothstep(speed,1.35,7.8)
  // Contact time shortens into a bound. During support, each planted
  // pad travels backwards at the actual speed of the root.
  const support=.57-.36*fast
  phase=(phase+distance*support/(reach*root.scale.x))%1
  const beat=tau*phase
  const weight=Math.sin(beat+.28)*moving
  const push=.5-.5*Math.cos(2*beat-.46)
  const breath=Math.sin(2.95*t)
  const lift=(push-.32)*moving
  lag=T.MathUtils.damp(lag,lift,13,dt)
  body.position.set(-.029*weight,.355+.008*breath+lift*((pink?.051:.04)+.051*fast),0)
  body.rotation.set(.112*fast,.111*weight,.061*weight-.018*turn)
  // Keep the shadow and trail anchor still while the whole animal spins.
  stage.rotation.y=dance?.spin??0
  stage.position.y=.72*(dance?.hop??0)
  if(dance){
   body.position.set(.53*dance.shift,.355+.56*dance.bob,0)
   body.rotation.set(.42*dance.nod,dance.turn,1.24*dance.lean)
  }
  feet.forEach((foot,i)=>{
   const side=i?1:-1,q=(phase+i*.5)%1
   const swing=Math.max(0,(q-support)/(1-support))
   // Smooth toe-off and heel strike with matching stance velocity.
   const arc=16*swing*swing*(1-swing)*(1-swing)
   const stride=.5+(swing*swing*(3-2*swing)-q)/support
   foot.position.y=.103+arc*moving*(.103+.048*fast)
   foot.position.z=.046+reach*stride*moving
   foot.rotation.x=arc*(1-2*swing)*.81*moving
   if(dance){
    const step=dance.limbs[i]!
    foot.position.y=.103+.65*step.lift
    foot.position.z=.046+.58*step.kick
    foot.rotation.x=-2*step.lift
   }
   const dy=body.position.y-.037-foot.position.y,dz=-foot.position.z
   bone.position.set(side*.153+body.position.x*.5,foot.position.y+dy*.5,foot.position.z*.5)
   bone.scale.set(.91,Math.hypot(dy,dz)/.283,.91)
   bone.rotation.x=Math.atan2(dz,dy)
   bone.updateMatrix()
   shins.setMatrixAt(i,bone.matrix)
   arms[i]!.rotation.set(stride*moving*.87-.18,.05*side,side*(.31+.12*fast+.047*breath))
  })
  shins.instanceMatrix.needsUpdate=true
  const look=.19*Math.sin(t*1.7)*(1-moving)
  head.rotation.set(-.255-.082*fast+.049*lag,look+.036*turn-.077*weight,.052*Math.sin(t*2.2)-.049*weight)
  if(dance)head.rotation.set(-.23+dance.nod,-.28*dance.turn,-.82*dance.lean)
  clock=t
  blink(t,woolFace())
  ears.forEach((ear,i)=>{
   const side=i?1:-1
   const listen=Math.max(0,Math.sin(t*1.4+i*.43))**24
   const swing=(lag-.49*lift)*(pink?.67:curl?.52:.23)
   if(worn){
    const flap=worn.ears[i]!
    if(worn.style==='bunny'){
     // One ear folds forward. Both lag behind the bound and swivel to listen.
     flap.rotation.set((i?.56:-.09)-.31*lag-.19*fast+.06*breath,side*.12*listen,
      side*((i?-.49:-.26)+.15*listen+.29*lag+.062*breath)-.033*turn)
    }else flap.rotation.z=side*(-.129+.24*listen+.73*lag+.063*breath)
    worn.arms[i]!.rotation.set(-1.19+.18*moving*Math.cos(beat)*side,-side*.22,-.48*side)
   }
   if(dance){
    const step=dance.limbs[i]!,arm=(worn?.arms??arms)[i]!
    arm.rotation.set(-.34-step.reach,0,side*.86*step.open)
   }
   ear.rotation.set(-.12*fast-.13*listen+.17*lag,side*.09*listen,
    side*((fox?-.5:tiger?-.15:.61)+swing+.087*listen+.027*breath))
  })
  const wag=(tiger?3.4:fox?5.7:6.1)*t
  tail.rotation.set(.17*lag+.05*breath,-turn*.094+.43*Math.sin(wag)+.17*weight,.12*Math.sin(wag-.46))
  plume.rotation.set(.19*lag,.28*Math.sin(wag-.62),-.24*Math.sin(wag-.76))
 }
 move(0,0,0)
 return {root,move,dress,rig:{head,body,arms,tail,coverEars:(covered:boolean)=>{tucked=covered&&(tiger||fox);for(const ear of ears)ear.visible=!worn&&!tucked}}}
}
