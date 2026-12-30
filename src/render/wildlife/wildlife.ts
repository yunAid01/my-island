import {isWildForm,wildForm,type WildForm} from './wild-forms.ts'
import {pivot,pulse,gaze,sides,cream,dark,type Part,type Pose} from './wild-joints.ts'
import {groundAnimal} from '../land/wild-ground.ts'
import {flying} from './wild-flight.ts'
import * as T from 'three'
import {resting} from './wildlife-reaction.ts'
import {carving,type Cut} from '../parts/carvings.ts'
import {anatomy,isAnatomy,type Anatomy} from '../people/anatomy.ts'
import {fauna,isFauna,type Fauna} from './fauna.ts'

export type WildlifePart=Cut|Anatomy|Fauna|WildForm
// Shared, untinted geometry. Clone before applying surface finishes.
export function wildlifeGeometry(cut:WildlifePart){
 return isWildForm(cut)?wildForm(cut):isFauna(cut)?fauna(cut):isAnatomy(cut)?anatomy(cut):carving(cut)
}

// The hierarchy is only a pose calculator. Its leaves are submitted as
// instances by life(), so eyes, paws and wing tips share the island's draws.
export function wildlife(root:T.Object3D,kind:string,tint:number,part:Part):Pose{
 const body=pivot(root)
 if(kind==='빛해파리'){
  part(body,'bell',tint,0,0,0,.71,.51,.68)
  const arms:T.Object3D[]=[]
  for(let k=-2;k<=2;k++){
   const arm=pivot(body,k*.22,-.17,0)
   part(arm,'ribbon',0xff9fef,0,-.35,0,.048,.46+.1*Math.cos(k),.045)
   arms.push(arm)
  }
  return (t:number,{near,side,front}=resting)=>{
   const push=pulse(t%2.65,1.3,.56)
   body.position.set(.16*Math.sin(t*1.3)-.19*side,2.2+.19*Math.sin(t*2.37-2.3)+.28*near,-.19*front)
   body.scale.set(1-.11*push,1+.1*push,1-.11*push)
   arms.forEach((arm,i)=>arm.rotation.z=(i-2)*(.17-.13*push)+.117*Math.sin(2.37*t-i*.56))
  }
 }
 if(kind==='가오리'){
  part(body,'skate',tint,0,0,0,.74,.25,1.1)
  const blink=gaze(part,body,.176,.67,.28)
  const fins=sides.map(s=>{
   const fin=pivot(body,s*.365,0)
   part(fin,s<0?'primaryLeft':'primaryRight',0x287397,s*.573,0,0,.886,.128,.782,s*.094)
   return fin
  })
  const tail=pivot(body,0,0,-.79)
  part(tail,'lash',0x317a89,0,0,-.657,.075,.075,.996)
  return (t:number,{near,side,front}=resting)=>{
   body.position.set(-.37*side,3.7+.18*Math.sin(1.87*t)+.24*near,.34*Math.sin(t*.83)-.37*front)
   body.rotation.set(.053*Math.sin(t*1.87),.23*Math.sin(t*1.14),.08*Math.sin(t*.78))
   fins.forEach((fin,i)=>fin.rotation.z=(i?1:-1)*.42*Math.sin(t*1.87-1.17))
   tail.rotation.y=.34*Math.sin(t*1.14-.81)
   blink(t)
  }
 }
 if(kind.includes('토끼')||kind==='청개구리'){
  const frog=kind==='청개구리',sky=kind==='구름토끼',moon=kind==='달토끼'
  const head=pivot(body,0,frog?.59:.83,.176)
  const h=frog?.34:.409
  part(body,frog?'moss':'hare',tint,0,h,-.103,.361,frog?.31:.392,.461)
  part(head,frog?'mask':'rabbitCheeks',tint,0,0,0,.459,frog?.255:.393,.384)
  if(frog)part(head,'muzzle',cream,0,-.109,.255,.348,.118,.146)
  if(!frog){
   for(const s of sides)part(head,'muzzle',0xfff9e8,s*.072,-.127,.355,.104,.083,.071)
   part(head,'muzzle',dark,0,-.073,.415,.044,.031,.023)
   part(body,'muzzle',0xfff9e8,0,.356,-.544,.159,.158,.151)
  }
  const blink=gaze(part,head,frog?.209:.027,frog?.37:.333,frog?.249:.174)
  const ears:T.Object3D[]=[],hips:T.Object3D[]=[]
  const heel=pivot(root,0,.087,.126)
  for(const s of sides){
   if(frog)part(head,'muzzle',tint,s*.249,.191,.247,.154,.159,.145)
   else{
    const ear=pivot(head,s*.176,.277,-.02)
    const len=sky?.341:s>0?.456:.39
    part(ear,'lop',tint,0,.255,0,.121,len,.109)
    part(ear,'lop',sky?0x89d9fc:0xffa7a4,0,.266,.052,.073,len*.75,.066)
    ears.push(ear)
   }
   const hip=pivot(body,s*.269,.331,-.184)
   hips.push(hip)
   part(hip,'haunch',tint,0,-.031,.017,.194,frog?.211:.265,.33)
   part(hip,'shin',tint,0,-.137,.042,.111,.148,.141)
   part(heel,'paw',tint,s*.286,0,0,.137,.087,.277)
   const elbow=pivot(body,s*.159,frog?.266:.36,.229)
   part(elbow,'shin',tint,0,.037,.014,.094,.133,.102,s*.25)
   part(elbow,'paw',cream,-s*.016,-.084,.096,.084,frog?.151:.17,.113,s*.25)
   part(head,'muzzle',0xffaa91,s*(frog?.31:.271),-.056,frog?.264:.302,.066,.036,.029)
  }
  return (t:number,{near,side}=resting,hop)=>{
   const cycle=t%(frog?4.6:6.4),duration=moon?.886:frog?.45:.39
   const u=T.MathUtils.clamp(hop===undefined?(cycle-2)/duration:(hop-.16)/.68,0,1)
   const lift=4*u*(1-u)*(frog?.46:moon?.54:.31)
   const crouch=hop===undefined?pulse(cycle,1.84,.16)+pulse(cycle,2.12+duration,.12):pulse(hop,.11,.11)+pulse(hop,.93,.08)
   // Feet stay flat through compression. Only the ballistic arc lifts them.
   heel.position.y=.087+lift
   heel.rotation.x=lift*.65
   body.position.y=lift
   body.scale.y=1-.138*crouch+.018*Math.sin(t*3.4)
   head.rotation.set(.139*crouch-.24*lift+.046*Math.sin(t*5)-.15*near,.21*Math.sin(t*1.49)+.52*side,.034*Math.sin(t*2))
   for(const hip of hips)hip.rotation.x=.13+.38*crouch-.84*lift
   ears.forEach((ear,i)=>{
    const s=i?1:-1
    const spread=(sky?-.63*s:i?-.11:.32)+s*.21*pulse(cycle,3.85+i*.14,.24)
    ear.rotation.set(-.8*lift+.13*crouch-.26*near,.15*side,spread*(1-.66*near))
   })
   blink(t)
  }
 }
 if(kind==='흰동가리'||kind==='펭귄'||kind==='붉은박쥐'||kind.includes('새'))return flying(root,body,kind,tint,part)
 return groundAnimal(root,body,kind,tint,part)
}
