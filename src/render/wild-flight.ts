import type * as T from 'three'
import {resting} from './wildlife-reaction.ts'
import {pivot,pulse,gaze,sides,cream,dark,type Part,type Pose} from './wild-joints.ts'

export function flying(root:T.Object3D,body:T.Object3D,kind:string,tint:number,part:Part):Pose{
  const fish=kind==='흰동가리',penguin=kind==='펭귄',bat=kind==='붉은박쥐'
 const h=fish?1.33:penguin?.544:1.55,toucan=kind==='큰부리새'
 part(body,fish?'skate':penguin?'owl':bat?'nut':'finch',tint,0,0,0,.42,penguin?.49:.39,.55)
 const bird=!fish&&!bat
 if(bird)part(body,'muzzle',cream,0,-.115,.39,.309,.297,.227)
 else part(body,'muzzle',cream,0,-.05,.36,.32,.3,.23)
 const head=pivot(body,0,fish?.06:.29,.27)
 part(head,bird?'chick':'mask',tint,0,0,0,.438,fish?.323:.4,.396)
 const blink=gaze(part,head,.05,bird?.36:.361,bird?.175:.15)
 part(head,bird?'bill':'muzzle',fish||bat?dark:0xffa924,0,-.064,toucan?.56:.412,toucan?.161:.093,toucan?.127:.066,fish||bat?.061:toucan?.38:.157)
 if(fish)part(body,'muzzle',0xffffff,0,0,-.09,.433,.399,.08)
 const span=bat?.437:fish?.17:.321
 const tips:T.Object3D[]=[]
 const wings=sides.map(s=>{
  const wing=pivot(body,s*.317,penguin?.087:0,0)
  const tip=penguin||fish?wing:pivot(wing,s*.32,0,0);tips.push(tip)
  if(bird){
   const primary=s<0?'primaryLeft':'primaryRight'
   part(wing,primary,tint,s*(penguin?.251:.216),0,-.015,penguin?.326:.315,.102,.304)
   if(!penguin){
    part(tip,primary,cream,s*.186,-.027,-.108,.279,.068,.209)
    part(tip,primary,tint,s*.146,-.043,-.215,.239,.063,.178)
    part(body,'paw',0xe6a043,s*.112,-.308,-.14,.058,.063,.121)
   }
   part(head,'muzzle',cream,s*.247,-.069,.298,.094,.066,.049)
  }else part(wing,s<0?'primaryLeft':'primaryRight',tint,s*span*.83,0,0,span,.074,.28)
  if(bat)part(tip,s<0?'primaryLeft':'primaryRight',0x512442,s*(span*1.24-.32),0,-.147,span*.62,.062,.174)
  if(bat)part(head,'pinna',tint,s*.24,.323,.06,.11,.2,.09,-s*.26)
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
 }else part(tail,'plume',tint,0,0,-.214,fish?.084:.22,fish?.266:.083,.26)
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
   if(tips[i]!==wing)tips[i]!.rotation.z=(i?1:-1)*.46*(1-glide)*Math.sin(flap-.88)
   wing.rotation.set(.128*Math.cos(flap),0,(i?1:-1)*roll)
  })
  tail.rotation.y=(fish?.52:.14)*Math.sin((fish?7.7:2.64)*t-.73)
  blink(t)
 }

}
