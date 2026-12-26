import * as T from 'three'
import {resting} from './wildlife-reaction.ts'
import {carving,type Cut} from './carvings.ts'
import {anatomy,isAnatomy,type Anatomy} from './anatomy.ts'
import {fauna,isFauna,type Fauna} from './fauna.ts'

export type WildlifePart=Cut|Anatomy|Fauna
// Shared, untinted geometry. Clone before applying surface finishes.
export function wildlifeGeometry(cut:WildlifePart){
 return isFauna(cut)?fauna(cut):isAnatomy(cut)?anatomy(cut):carving(cut)
}

type Part=(joint:T.Object3D,cut:WildlifePart,color:number,x:number,y:number,z:number,w:number,h:number,d:number,roll?:number)=>void
const dark=0x372739,cream=0xffecd0
const pulse=(t:number,at:number,r:number)=>Math.max(0,1-((t-at)/r)**2)**2
const sides=[-1,1]
function pivot(parent:T.Object3D,x=0,y=0,z=0){
 const joint=new T.Object3D()
 joint.position.set(x,y,z)
 parent.add(joint)
 return joint
}

// The hierarchy is only a pose calculator. Its leaves are submitted as
// instances by life(), so eyes, paws and wing tips share the island's draws.
export function wildlife(root:T.Object3D,kind:string,tint:number,part:Part):(t:number,reaction?:typeof resting,hop?:number)=>void{
 const body=pivot(root)
 function eyes(head:T.Object3D,y:number,z:number,dx=.15,rounded=false){
  const lids=pivot(head,0,y,z)
  const eye=rounded?'muzzle':'eye'
  for(const side of sides){
   part(lids,eye,dark,side*dx,0,0,.056,.074,.041)
   part(lids,eye,0xfffcf4,side*dx-.012,.026,.038,.016,.021,.009)
  }
  return (t:number)=>{lids.scale.y=1-.94*pulse(t%4.2,1.78,.092)}
 }
 if(kind==='빛해파리'){
  part(body,'cap',tint,0,0,0,.71,.51,.68)
  const arms:T.Object3D[]=[]
  for(let k=-2;k<=2;k++){
   const arm=pivot(body,k*.22,-.17,0)
   part(arm,'pin',0xff9fef,0,-.35,0,.048,.46+.1*Math.cos(k),.045)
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
  part(body,'shell',tint,0,0,0,.74,.25,1.1)
  const blink=eyes(body,.18,.67,.28)
  const fins=sides.map(s=>{
   const fin=pivot(body,s*.365,0)
   part(fin,'wing',0x287397,s*.65,0,0,.88,.101,.8,s*.094)
   return fin
  })
  const tail=pivot(body,0,0,-.79)
  part(tail,'pin',0x317a89,0,0,-.657,.075,.075,.996)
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
  part(head,frog?'head':'rabbitCheeks',tint,0,0,0,.459,frog?.255:.393,.384)
  if(frog)part(head,'chest',cream,0,-.124,.361,.319,.105,.091)
  if(!frog){
   for(const s of sides)part(head,'muzzle',0xfff9e8,s*.072,-.127,.355,.104,.083,.071)
   part(head,'muzzle',dark,0,-.073,.415,.044,.031,.023)
   part(body,'muzzle',0xfff9e8,0,.356,-.544,.159,.158,.151)
  }
  const blink=eyes(head,frog?.209:.027,frog?.378:.333,frog?.249:.174,!frog)
  const ears:T.Object3D[]=[]
  const heel=pivot(root,0,.087,.126)
  for(const s of sides){
   if(frog)part(head,'cap',tint,s*.249,.191,.247,.154,.159,.145)
   else{
    const ear=pivot(head,s*.176,.277,-.02)
    const len=sky?.341:s>0?.456:.39
    part(ear,'lop',tint,0,.255,0,.121,len,.109)
    part(ear,'lop',sky?0x89d9fc:0xffa7a4,0,.266,.052,.073,len*.75,.066)
    ears.push(ear)
   }
   part(body,'haunch',tint,s*.269,.286,-.167,.194,.279,.353)
   part(heel,'paw',tint,s*.286,0,0,.137,.087,.277)
   part(body,'paw',cream,s*.141,frog?.19:.296,.311,.084,frog?.161:.192,.113,s*.25)
   part(head,frog?'streak':'muzzle',0xffaa91,s*(frog?.31:.271),-.056,frog?.36:.302,.066,.036,.029)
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
   ears.forEach((ear,i)=>{
    const s=i?1:-1
    const spread=(sky?-.63*s:i?-.11:.32)+s*.21*pulse(cycle,3.85+i*.14,.24)
    ear.rotation.set(-.8*lift+.13*crouch-.26*near,.15*side,spread*(1-.66*near))
   })
   blink(t)
  }
 }
 const fish=kind==='흰동가리',penguin=kind==='펭귄',bat=kind==='붉은박쥐'
 if(fish||penguin||bat||kind.includes('새')){
  const h=fish?1.33:penguin?.544:1.55,toucan=kind==='큰부리새'
  part(body,fish?'puffer':penguin?'owl':bat?'bat':'finch',tint,0,0,0,.42,penguin?.49:.39,.55)
  const bird=!fish&&!bat
  if(bird)part(body,'muzzle',cream,0,-.115,.39,.309,.297,.227)
  else part(body,'chest',cream,0,-.05,.36,.32,.3,.23)
  const head=pivot(body,0,fish?.06:.29,.27)
  part(head,bird?'chick':'head',tint,0,0,0,.438,fish?.323:.4,.396)
  const blink=eyes(head,.05,bird?.36:.406,bird?.175:.15,bird)
  part(head,bird?'bill':'beak',fish||bat?dark:0xffa924,0,-.064,toucan?.56:.412,toucan?.161:.093,toucan?.127:.066,fish||bat?.061:toucan?.38:.157)
  if(fish)part(body,'shell',0xffffff,0,0,-.09,.433,.399,.08)
  const span=bat?.437:fish?.17:.321
  const wings=sides.map(s=>{
   const wing=pivot(body,s*.317,0,0)
   if(bird){
    const primary=s<0?'primaryLeft':'primaryRight'
    part(wing,primary,tint,s*.333,0,-.015,.421,.102,.304)
    if(!penguin){
     part(wing,primary,cream,s*.354,-.027,-.227,.347,.074,.193)
     part(wing,primary,tint,s*.256,-.032,-.279,.231,.066,.22)
     part(body,'paw',0xe6a043,s*.112,-.308,-.14,.058,.063,.121)
    }
    part(head,'muzzle',cream,s*.247,-.069,.298,.094,.066,.049)
   }else part(wing,'wing',tint,s*span*.83,0,0,span,.074,.28)
   if(bat)part(wing,'wing',0x512442,s*span*1.24,0,-.147,span*.62,.062,.174)
   if(bat)part(head,'ear',tint,s*.24,.323,.06,.11,.2,.09,-s*.26)
   if(penguin)part(root,'paw',0xffa924,s*.184,.078,.14,.157,.078,.258)
   return wing
  })
  const tail=pivot(body,0,-.031,-.381)
  if(bird){
   const fan=pivot(tail,0,.131,0)
   fan.rotation.x=.203
   for(const s of [-1,0,1]){
    const feather=pivot(fan,s*.081,0,0)
    feather.rotation.y=-s*.246
    part(feather,'plume',tint,0,0,-.201,.106,.061,s?.26:.309)
   }
  }else part(tail,'wing',tint,0,0,-.214,fish?.084:.22,fish?.266:.083,.26)
  return (t:number,{near,side,front}=resting)=>{
   const flap=(bat?14.9:fish?7.7:11.9)*t
   const glide=pulse(t%3.48,1.68,.84)*(1-near)
   body.position.set(fish?.23*Math.sin(t*1.61):0,h+(penguin?.011*Math.sin(3*t):.128*Math.sin(t*2.22)-.039*Math.cos(flap)),penguin?0:.29*Math.sin(t*1.45))
   body.rotation.set(penguin?.093*glide:.07*Math.cos(t*2.22),.247*Math.sin(t*1.56),.064*Math.sin(t*1.29))
   // Airborne animals break out of their glide and bank away from a visitor.
   // Penguins keep their toes down and answer with a flipper instead.
   if(!penguin){
    body.position.x-=.52*side
    body.position.z-=.52*front
    body.position.y+=(fish?.22:.94)*near
    body.rotation.y-=.38*side
    body.rotation.z+=.21*side
   }
   head.rotation.y=.168*Math.sin(t*2.13)+(penguin?.47:-.19)*side
   wings.forEach((wing,i)=>{
    const roll=penguin?-1.28+.79*glide+near*(.78+.27*Math.sin(t*8+i)):.17+(fish?.34:.815)*(1-glide)*Math.sin(flap)
    wing.rotation.set(.128*Math.cos(flap),0,(i?1:-1)*roll)
   })
   tail.rotation.y=(fish?.52:.14)*Math.sin((fish?7.7:2.64)*t-.73)
   blink(t)
  }
 }
 const lizard=kind.includes('도마뱀'),fox=kind.includes('여우'),fennec=kind==='사막여우'
 const head=pivot(body,0,lizard?.397:fox?.738:.799,lizard?.45:.29)
 part(body,lizard?'horse':fox?'dune':'nut',tint,0,lizard?.279:.469,0,.402,lizard?.21:.381,lizard?.681:.516)
 part(body,'chest',cream,0,lizard?.202:.449,.301,.288,lizard?.111:.306,.211)
 part(head,'head',tint,0,0,0,lizard?.321:.412,lizard?.213:.378,.366)
 part(head,'chest',cream,0,-.097,.311,.229,.125,.157)
 part(head,'beak',dark,0,-.06,.467,.068,.045,.044)
 const blink=eyes(head,.052,.357,lizard?.213:.15)
 const ears:T.Object3D[]=[]
 for(const s of sides){
  if(!lizard){
   const ear=pivot(head,s*.247,.236,.071)
   const size=fennec?.362:fox?.238:.156
   part(ear,'ear',tint,0,.101,0,fennec?.201:.127,size,.112)
   part(ear,'ear',0xffb59f,0,.112,.067,fennec?.126:.069,size*.69,.071)
   ears.push(ear)
  }
  if(fox||lizard){
   for(const z of [-.263,.244]){
    const u=s*(lizard?.338:.191)
    part(root,'paw',lizard?tint:cream,u,lizard?.067:.093,z,.106,lizard?.067:.093,.151)
    part(body,'haunch',tint,u,lizard?.168:.257,z-.045,.112,lizard?.126:.186,.136)
   }
  }else{
   part(body,'haunch',tint,s*.247,.293,-.161,.183,.248,.316)
   part(root,'paw',tint,s*.214,.091,.107,.14,.091,.229)
   part(body,'paw',tint,s*.154,.507,.456,.083,.148,.089,-s*.52)
  }
 }
 const tail=pivot(body,0,lizard?.232:.403,-.368)
 if(lizard){
  part(tail,'pin',tint,0,0,-.49,.13,.106,.591)
  for(let i=0;i<4;i++)part(body,'crest',0xffab52,0,.467,.198-i*.208,.084,.11,.087)
 }else{
  part(tail,'tail',tint,.236,fox?.173:.336,-.185,fox?.26:.314,fox?.448:.632,.247,-.49)
  part(tail,'cap',cream,fox?.39:.441,fox?.482:.732,-.19,.176,.151,.176,-.49)
 }
 return (t:number,{near,side}=resting)=>{
  const sniff=pulse(t%5.37,2.18,.53)*(1-near)
  body.scale.y=1+.027*Math.sin(t*3.9)-.054*sniff
  head.rotation.set(.286*sniff-.16*near,.245*Math.sin(t*1.46)+.51*side,.071*Math.sin(t*2.13))
  ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*(-.31-.22*pulse(t%4.85,3.12+i*.23,.31)+.2*near))
  tail.rotation.y=(fox?.588:lizard?.284:.366)*Math.sin(t*(fox?3.11:lizard?1.88:4.12)-.46)
  tail.rotation.z=lizard?0:.114*Math.sin(t*3.33)
  blink(t)
 }
}
