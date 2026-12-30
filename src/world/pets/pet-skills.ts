import type {DanceStep} from '../quests/dance.ts'
import type {Floor} from '../park/parade.ts'
import {caresFor,type PetId} from './pet-looks.ts'

type Seat=0|1
const tricks={
 boksul:{kind:'love',name:'하트 뿅뿅'},
 tiger:{kind:'roar',name:'아기 맹수의 포효'},
 curl:{kind:'spin',name:'빙글빙글 솜사탕'},
 plaza:{kind:'stars',name:'광장 별똥별'},
 park:{kind:'bloom',name:'사뿐사뿐 꽃길'},
 wawa:{kind:'song',name:'꼬리 왈츠'},
 dragon:{kind:'fire',name:'불 뿜기'}
} as const
const blueFire={kind:'comet',name:'별빛 불 뿜기'} as const
export function skillFor(seat:Seat,id:string){
 if(!caresFor(seat,id))return
 return id==='dragon'&&seat===1?blueFire:tricks[id]
}
export type Trick=NonNullable<ReturnType<typeof skillFor>>['kind']
export const skillDuration=2.9

export function skillClock(){
 const ready=[new Map<PetId,number>(),new Map<PetId,number>()] as const
 let end=-Infinity
 const wait=(seat:Seat,id:PetId,t:number)=>Math.max(0,Math.ceil((ready[seat].get(id)??-Infinity)-t))
 function start(seat:Seat,id:PetId,t:number){
  if(!skillFor(seat,id)||!Number.isFinite(t)||t<end||wait(seat,id,t))return false
  ready[seat].set(id,t+8)
  end=t+skillDuration
  return true
 }
 return {start,wait,busy:(t:number)=>t<end,cancel:()=>{end=-Infinity}}
}

// Keep the landing pad clear, including the space between the owner and the pet.
export function skillSpot(owner:{x:number,y:number,z:number},seat:Seat,floor:Floor){
 for(const side of seat?[1,-1]:[-1,1])for(const [dx,dz] of [[1.46,.75],[1.47,-.54],[.88,1.34]] as const){
  const x=owner.x+side*dx,z=owner.z+dz,y=floor(x,z)
  if(y===null||Math.abs(y-owner.y)>.48)continue
  const free=(x:number,z:number)=>{
   const h=floor(x,z)
   return h!==null&&Math.abs(h-y)<.34
  }
  if(free((owner.x+x)/2,(owner.z+z)/2)&&free(x-.28,z)&&free(x+.28,z)&&free(x,z-.28)&&free(x,z+.28))
   return {x,y:y+.008,z,side}
 }
}

const {sin,cos,PI}=Math
const smooth=(v:number)=>{
 const n=Math.max(0,Math.min(1,v))
 return n*n*(3-2*n)
}
const leap=(age:number,start:number,duration:number)=>{
 const u=(age-start)/duration
 return Math.max(0,4*u*(1-u))
}

// A short arrival, anticipation, action, and landing. Act on the same joints
// used by all five outfits so the paws stay inside the costume sleeves.
export function performanceAt(kind:Trick,t:number){
 const show=smooth(t/.32)*smooth((skillDuration-t)/.34)
 const power=smooth((t-.54)/.33)*smooth((2.53-t)/.42)
 const wind=leap(t,.23,.42)
 const beat=sin((t-.5)*PI*3),sway=cos((t-.5)*PI*3)
 let hop=0,bob=-.12*wind,lean=0,nod=.16*wind,turn=0,spin=0,shift=0
 let open=.24,reach=.14,kick=0,step=0
 switch(kind){
 case 'love':
  hop=.44*leap(t,.52,.57)+.24*leap(t,1.39,.43)
  open+=power*(.61+.61*beat);reach+=.94*power
  lean=.12*power*sway;nod-=.24*hop
  break
 case 'roar':
  hop=.65*leap(t,.49,.67)
  bob-=.1*leap(t,1.13,.27)
  nod-=.29*power;reach+=.83*power;open+=power*(.95+.31*beat)
  turn=.17*power*sway;kick=.24*hop
  break
 case 'spin':
  spin=4*PI*smooth((t-.49)/1.88)
  open+=1.31*power;step=sin(spin*2)*power
  lean=.15*power;hop=.3*leap(t,1.99,.47)
  break
 case 'stars':
  hop=.61*leap(t,.5,.65)+.32*leap(t,1.77,.47)
  reach+=1.23*power;open+=power*(1.1+.24*beat)
  turn=.24*power*sway;nod-=.32*power
  break
 case 'bloom':
  step=beat*power;lean=-.13*step;shift=.33*step
  open+=power*(1.07+.32*sway);nod+=.17*power*sway
  break
 case 'song':
  step=sway*power;lean=.18*step;turn=.33*step
  hop=.28*leap(t,.53,.45)+.28*leap(t,1.2,.45)+.28*leap(t,1.87,.45)
  open+=power*(.85+.58*beat);reach+=.42*power
  break
 case 'fire':case 'comet':
  bob-=.063*power;nod-=.072*power;turn=power*.16*sin(t*4.2)
  open+=power*1.16;reach+=.36*power
  break
 }
 const limb=(s:number)=>({open,reach:reach-s*step*.27,out:0,lift:Math.max(0,s*step)*.17,kick:kick+s*step*.15})
 const pose:DanceStep={spin,turn,lean,shift,hop,bob,nod,limbs:[limb(-1),limb(1)]}
 return {pose,power,show}
}
