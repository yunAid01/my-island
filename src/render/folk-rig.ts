import * as T from 'three'
import {group} from './toys.ts'
import {sculpture} from './neighbor-model.ts'
import {folkAct,type Act} from './folk-acts.ts'
import {villagerMotion} from '../world/villager-motion.ts'
import {skin,type Build} from './folk-spec.ts'
import {garment,limb} from './folk-body.ts'
import {fitHomeBody} from './residents/visual/home-proportions.ts'; import {roundPosterior} from './posterior-head.ts'
import {homeFootWidth,homeAnkle,sturdyShoes} from './residents/visual/sturdy-shoes.ts'

// The body every islander shares: one skeleton, one walk, one way of sitting
// down. What makes them who they are comes in as a face and `dress`, which
// adds hair, hats and belongings and says whether the right hand is taken.
// Height, half width and half depth of the shared skull; hair is fitted to it.
export const skullPower=.802
export const skullRows:readonly [number,number,number][]=[[-.566,.102,.104],[-.543,.304,.309],[-.491,.454,.421],[-.4,.561,.48],[-.265,.637,.536],[-.129,.664,.554],
 [.04,.679,.562],[.183,.67,.55],[.31,.622,.509],[.45,.503,.403],[.532,.343,.27],[.566,.067,.064]]
export type Expressions={open:T.MeshStandardMaterial,shut:T.MeshStandardMaterial,talk:T.MeshStandardMaterial}
export function folkRig(model:T.Group,s:Build,seed:number,{open,shut,talk}:Expressions,dress:(head:T.Group,body:T.Group,hand:T.Group)=>unknown,sturdy=false){
 const root=group(model),body=group(root),[wide,high]=s.head??[1,1],headY=1.45-.5*(1-high),head=group(body,0,headY,0)
 head.scale.set(wide,high,Math.sqrt(wide))
 const skull=sculpture(open)
 skull.rings(skin,[...skullRows],32,skullPower)
 const face=skull.mesh(head,'folk-face');if(sturdy)roundPosterior(face.geometry)
 garment(body,s)
 const pair=[limb(root,body,s,-1),limb(root,body,s,1)]
 const prop=dress(head,body,pair[0]!.hand)
 const tall=s.tall??(s.style==='robe'?1.08:s.girth>1.1?.96:1)
 root.scale.setScalar(tall)
 const width=sturdy?homeFootWidth:.116,ankle=sturdy?homeAnkle:.113
 if(sturdy){sturdyShoes(pair);fitHomeBody(body)}
 const motion=villagerMotion(width,.31,seed)
 const down=new T.Vector3(0,-1,0),shin=new T.Vector3()
 const glide=s.legs==='hidden',acts=folkAct(seed)
 let low=0,crouch=0,last=-1
 return (t:number,x:number,z:number,yaw:number,speed:number,near:boolean,look=0,floor?:(x:number,z:number)=>number|null,y=0,act?:Act)=>{
  const dt=last<0?1:Math.max(0,t-last),ease=1-Math.exp(-dt*6),seated=act==='sit'||act==='nap'||act==='gaze'
  last=t;low+=(Number(seated)-low)*ease;crouch+=(Number(s.pose==='squat'&&speed<.05&&!seated)-crouch)*ease
  const pose=motion(t,x,z,yaw,speed,near,near&&Math.sin(t*2.5+seed)>.12)
  const {idle,weight,stride,shift,wave,nod,glance,voice,aware}=pose
  const drop=pose.drop+(glide?.5:.25)*low+.13*crouch
  const chatty=act==='talk'&&Math.sin(t*13+seed)>-.1
  face.material=pose.blink>.43||act==='nap'?shut:voice>.43||chatty?talk:open
  body.position.set(shift,-drop*(glide?.4:1),0)
  body.rotation.set(.026*nod,-.102*stride*(glide?.4:1),.042*weight-.025*nod)
  head.position.y=headY+.008*idle
  head.rotation.set(-.15+.023*idle+.11*nod+.034*voice,.16*glance+.069*stride+look*aware,-.045*weight+.066*aware)
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  for(let i=0;i<pair.length;i++){
   const {arm,hand,leg,sole,side}=pair[i]!,foot=pose.feet[i]!
   foot.x+=side*.1*crouch;foot.z+=.34*low
   // Each sole follows its own bit of slope.
   const under=floor?.(x+tall*(cos*foot.x+sin*foot.z),z+tall*(cos*foot.z-sin*foot.x))??y
   const lift=foot.lift+T.MathUtils.clamp((under-y)/tall,-.105,.105)+.1*low
   sole.position.set(foot.x,lift,foot.z)
   sole.rotation.y=foot.turn;sole.rotation.x=-.9*low
   if(leg){
    leg.position.set(width*side+shift,.421-drop,.012*side*stride)
    shin.set(foot.x-leg.position.x,lift+ankle-leg.position.y,foot.z-leg.position.z)
    leg.scale.y=shin.length()/.308
    leg.quaternion.setFromUnitVectors(down,shin.normalize())
   }
   const swing=-.55*stride*side+.04*idle
   if(s.pose==='hook'){arm.rotation.set(-.62+.02*idle,0,-side*.35)}
   else if(s.pose==='read'){arm.rotation.set(-.95+.02*idle,-side*.55,0)}
   else if(s.pose==='carry'&&side<0){arm.rotation.set(-.28+.25*swing,0,-.12+.02*idle)}
   else if(s.pose==='spread'&&!near&&speed<.05){arm.rotation.set(.03*idle,0,side*(.95+.05*idle));hand.rotation.z=0}
   else if(s.pose==='squat'){arm.rotation.set(-.35*crouch+swing*(1-crouch),0,-side*.18*crouch+(side<0?-1.79*wave:0))}
   else if(s.pose==='akimbo'&&!near){arm.rotation.set(.05*idle,0,side*.95);hand.rotation.z=-side*1.6}
   else{
    arm.rotation.x=side<0?swing*(1-wave):swing
    arm.rotation.z=side<0?-1.79*wave+.026*idle:.034*idle
    hand.rotation.z=0
   }
  }
  // Whatever this person is busy with goes on top of the everyday pose.
  acts(act,t,{body,head,right:pair[0]!.arm,left:pair[1]!.arm,carrying:!!prop&&s.pose==='carry'})
 }
}
