import {tossArm} from '../pets/toy-toss.ts';import type {IslandId} from '../../world/land/islands.ts'
import {poseAvatar} from './player-avatar.ts'
import type {Harvest} from '../online/harvest.ts'
import {snackMotion} from '../plaza/snack-motion.ts'
import type {Snack} from '../../world/plaza/snack.ts'
import type {FishingPose} from '../../world/talk/pair.ts'
import {castAction} from '../fishing/angling/cast-action.ts'
import {fight} from '../combat/load.ts';import {impact} from '../combat/impact.ts'
import {playerCycle} from '../../world/land/stride.ts'
import {strideLeg} from './stride-rig.ts'
import type {Tool} from '../../world/forge/equipment.ts'
import {carriedTools} from '../forge/carried-tools.ts'
import {playground} from '../plaza/playground.ts'
import {labor} from './labor.ts'
import {satchel} from '../hud/satchel.ts'
import {syncOutfit} from '../wardrobe/outfit.ts'
import {syncPlayerClothes} from '../player-clothes.ts'
import {face} from './expression.ts'; import {drawLocalReaction} from '../reactions/local-reaction.ts'
import {tailored} from '../wardrobe/tailoring.ts'; import {softArm,softClothes} from '../parts/soft-body.ts'
import {playerHand} from './player-hand.ts'; import {cradle,holdCards,relaxedArmFit,slimSleeves} from './player-arm-fit.ts'
import {ridingLimbs} from './rider.ts'; import {restPose,type RestStyle} from './rest-pose.ts'
import {landRider} from '../vehicles/land-rider.ts'
import {idleGlance,stepSquash,plushCharacter} from './idle-life.ts'
import * as T from 'three'
import {group,batch} from '../pets/toys.ts'

const skin=0xffe4bd,ivory=0xfff6d8
function wardrobe(body:T.Group,park:boolean,cloth:number){
 const shirt=group(body)
 shirt.name='home-outfit'
 tailored(shirt,'shirt',cloth,0,.61,0,.855,.612,.663)
 tailored(shirt,'brim',ivory,0,.865,0,.56,.122,.52)
 tailored(shirt,'brim',park?0x68ae55:0x259cad,0,.349,0,.85,.079,.645)
 softClothes(...shirt.children)
 satchel(shirt,park)
 batch(shirt)
 return shirt
}

export function friend(scene:T.Scene,park:boolean){
 const root=group(scene),body=group(root),head=group(body,0,1.39,0)
 head.name='portrait-head';body.name='portrait-body'
 const hair=park?0x3b302c:0x241f29,cloth=park?0xb3e579:0x55cede
 const express=face(head,park),shirt=wardrobe(body,park,cloth)
 tailored(head,park?'bangs':'part',hair,0,0,0,1,1,1)
 const knot=group(head,.546,-.13,-.484)
 knot.name='portrait-knot'
 if(park){
  tailored(knot,'pouch',0xd15540,.018,0,0,0.276,0.274,0.228)
  tailored(knot,'pouch',hair,.108,-.028,-.116,.355,.345,.328).rotation.z=.54
 }
 const sleeves:T.MeshStandardMaterial[]=[]
 const legs:T.Group[]=[],arms:T.Group[]=[]
 const limbs:ReturnType<typeof strideLeg>[]=[]
 for(const s of [-1,1]){
  tailored(head,'ear',skin,s*.724,-.061,0,0.268,0.336,0.226)
  tailored(head,'ear',0xf6b78e,s*.775,-.059,.086,0.11,0.152,0.046)
  const arm=group(body,s*.377,.795,0)
  const sleeve=softArm(tailored(arm,'shirt',cloth,0,-.098,0,.269,.32,.291),s)
  sleeve.material=sleeve.material.clone();sleeve.material.userData.animatedSleeve=true;sleeves.push(sleeve.material)
  const cuff=tailored(arm,'brim',ivory,0,-.236,0,.236,.056,.254)
  playerHand(arm,s,skin,0,-.291,0,.224,.256,.23)
  const limb=strideLeg(body,s,park)
  limbs.push(limb)
  const leg=limb.leg
  batch(arm)
  arm.children.find(m=>m instanceof T.Mesh&&m.geometry===cuff.geometry)!.name='portrait-cuff'
  arms.push(arm);legs.push(leg)
 }
 function dress(t:number,wave:boolean){
  body.scale.setScalar(1);express(t,wave)
  const travelling=syncOutfit(head),selected=syncPlayerClothes(root,travelling)
  const avatarColor=poseAvatar(root,head,t,wave,follow,travelling||selected!==undefined)
  shirt.visible=!travelling&&selected===undefined&&avatarColor===undefined
  const dye=travelling?head.userData.sleeve:selected??avatarColor??head.userData.guestColor??cloth
  sleeves.forEach(m=>m.color.setHex(dye))
  seated.tint(dye);drawLocalReaction(root,park)
  knot.rotation.x=.095*Math.sin(t*3.2)+.23*follow
  knot.rotation.z=-.07*follow
 }
 let follow=0
 const cycle=playerCycle()
 const seated=ridingLimbs(body,park)
 const land=landRider(body,head,seated)
 function releaseStride(){
  body.position.set(0,0,0)
  body.rotation.set(0,0,0)
  head.scale.setScalar(1)
  for(const limb of limbs)limb.neutral()
 }
 const held=carriedTools(arms[0]!),sampleCast=castAction(),fitArms=relaxedArmFit(arms)
 let tasting:ReturnType<typeof snackMotion>|undefined
 function prepareRide(t:number){
  tasting?.hide()
  held.hide()
  seated.rig.visible=true
  releaseStride();head.position.y=1.39
  dress(t,false)
  arms.forEach(o=>o.visible=false);legs.forEach(o=>o.visible=false)
 }
 let casting=false
 const rest=restPose({body,head,arms,limbs},park?1:0)
 const work=labor(root,body,head,arms,legs)
 const play=playground(root,body,arms,legs,park,rest,d=>{
  head.rotation.set(-.2+d.nod,-.58*d.turn,-.54*d.lean)
  limbs.forEach((limb,i)=>{
   const foot=d.limbs[i]!
   limb.place(d.hop+foot.lift,foot.kick,-1.6*foot.lift,foot.out,d.spin)
  })
 })
 plushCharacter(root);root.userData.rest=(...args:Parameters<typeof rest>)=>{fitArms(true);rest(...args)}
 return {root,limbs,snack(snack?:Snack){
  if(!snack){tasting?.hide();return}
  held.hide();impact.eat?.(root)
  arms.forEach(arm=>arm.visible=false)
  tasting??=snackMotion(body,head,sleeves)
  tasting.pose(snack)
 },play(...args:Parameters<typeof play>){
  if(args[0]||args[3]>0||args[6]?.crush){held.hide();fitArms(false)}
  if(['picnic','chair','swing','sled','bounce'].includes(args[0])){releaseStride();if(args[0]!=='bounce')fitArms(true)}
  play(...args)
 },work(action:string,t:number,crop?:Harvest){
  if(action){held.hide();fitArms(false);releaseStride()}
  work(action,t,crop)
 },strike(tool:'sword'|'spear',age:number){
  if(age<0||age>=.78||!held.grip.visible||held.grip.userData.tool!==tool)return
  fight()?.strikeFrame(root,{body,head,arms,legs,limbs,grip:held.grip},tool,age)
 },cast(packet?:FishingPose,elapsed=0){
  casting=!!packet
  if(!packet)return
  held.hide();fitArms(false)
  const a=sampleCast(packet.phase,packet.seconds+elapsed,packet.net)
  body.position.copy(a.body.position)
  body.quaternion.copy(a.body.quaternion)
  head.position.y=1.39
  head.rotation.copy(a.head)
  // Solve both knees against fixed feet, then lift the whole pose at takeoff.
  body.position.y-=a.lift
  limbs.forEach(l=>l.step(0,0,0))
  body.position.y+=a.lift
  arms.forEach((arm,i)=>{
   const lead=i?a.left:a.right
   arm.position.copy(lead.position)
   arm.quaternion.copy(lead.quaternion)
  })
 },cheer(t:number,lift:number,pose:number){
  if(pose<=0)return
  held.hide()
  dress(t,true)
  if(casting)return
  body.position.y+=lift
  head.rotation.z=.13*pose*Math.sin(t*5)
  head.rotation.x+=.18*pose
  legs.forEach((leg,i)=>{
   leg.rotation.x=lift*(i?.58:-.85)
   arms[i]!.rotation.x=-1.77*pose
   arms[i]!.rotation.z=(i?1:-1)*(.25+pose*.29)
  })
 },swim(t:number,moving:boolean,shallow=false){
  held.hide();tasting?.hide();seated.rig.visible=false;fitArms(true)
  arms.forEach(o=>o.visible=true);legs.forEach(o=>o.visible=true)
  releaseStride()
  const stroke=t*(moving?5.5:2.6),bob=.045*Math.sin(stroke*2)
  body.rotation.set(shallow?.38:1.01,.08*Math.sin(stroke),.06*Math.sin(stroke))
  body.position.set(0,shallow?.20+bob:.78+bob,0)
  head.position.y=1.39;head.rotation.set(shallow?-.32:-.96,0,.05*Math.sin(stroke))
  dress(t,false)
  arms.forEach((arm,i)=>{
   const phase=stroke+i*Math.PI,side=i?1:-1
   arm.position.set(side*.377,.795,0)
   arm.rotation.set(-.88+.86*Math.sin(phase),.32*Math.cos(phase),side*(1.06+.44*Math.cos(phase)))
  })
  limbs.forEach((limb,i)=>{limb.neutral();legs[i]!.rotation.x=.32*Math.sin(stroke*1.7+i*Math.PI)})
 },slide(t:number){
  held.hide();releaseStride();dress(t,false);fitArms(true)
  body.rotation.x=-.36;body.position.y=.22
  head.rotation.x=.08
  arms.forEach((arm,i)=>{arm.rotation.set(-1.55,0,(i?1:-1)*.38)})
  legs.forEach(leg=>leg.rotation.x=-1.10)
 },landPose(...args:Parameters<typeof land>){
  prepareRide(args[2])
  land(...args)
 },ridePose(t:number,inverse:T.Quaternion,sit=1,reach?:Parameters<typeof seated.pose>[2]){
  prepareRide(t)
  head.rotation.set(-.105+.025*Math.sin(2*t),.12*Math.sin(t*1.31),.024*Math.sin(t*1.8))
  seated.pose(inverse,sit,reach)
 },restPose(t:number,style:RestStyle='lap'){
  held.hide();tasting?.hide();casting=false;seated.rig.visible=false;fitArms(true)
  arms.forEach(o=>o.visible=true);legs.forEach(o=>o.visible=true)
  releaseStride();rest(t,style);dress(t,false)
 },holdCards(t:number,turn=0,nod=0,reach=0){
  // Both mittens meet in front of the chest; one leaves the fan to play a card.
  this.animate(t,0,false);fitArms(false)
  head.rotation.x+=nod;head.rotation.y+=turn
  holdCards(arms,reach)
 },toss(age:number,flat:boolean){held.hide();fitArms(false);return tossArm(body,arms[1]!,age,flat)
 },cradle(){
  held.hide();fitArms(true);cradle(arms)
 },animate(t:number,walk:number,wave:boolean,distance=0,tool:Tool='',relic?:IslandId,gear?:string,rank=1){
  tasting?.hide()
  casting=false
  seated.rig.visible=false;head.rotation.y=0
  arms.forEach(o=>o.visible=true);legs.forEach(o=>o.visible=true)
  const gait=cycle(t,distance,walk>0)
  const swing=gait.arms,run=gait.run*gait.weight
  const breath=Math.sin(t*2.68+(park?1.37:0))
  const lean=.047*gait.weight+.069*run,still=1-gait.weight
  body.rotation.set(lean,-.134*gait.torso,-.042*gait.shift)
  body.position.set(.037*gait.shift,gait.rise,-.4*Math.sin(lean))
  // The big head squashes as each foot lands; the planted feet are untouched.
  const squash=stepSquash(gait.rise,gait.weight)
  head.scale.set(squash.x,squash.y,squash.x)
  head.position.y=1.39+.011*breath-.24*gait.rise
  head.rotation.x=-.22+.027*breath-.74*lean-.11*gait.rise
  head.rotation.y=.097*gait.torso+(.03*Math.sin(t*1.21)+idleGlance(t,park?1:0))*still
  head.rotation.z=wave?.13*Math.sin(t*7):.063*gait.shift
  follow=(gait.shift-.52*gait.torso)
  dress(t,wave)
  limbs.forEach(l=>l.step(gait.phase,gait.run,gait.weight))
  const tapered=slimSleeves(head);arms.forEach((arm,i)=>{
   const s=i?1:-1
   arm.position.set(s*.377,.795,0)
   arm.rotation.y=0
   arm.rotation.x=s*swing*(.52+.21*run)-lean
   arm.rotation.z=wave&&i?2.09+.31*Math.sin(t*16):s*((tapered?.18:.225)+.045*run+.012*breath)
  })
  held.update(tool,t,swing,relic,gear,rank);fitArms(!tool,tapered);impact.pose?.(root,{body,head,arms,legs,limbs})
 }}
}
