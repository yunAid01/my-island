import type * as T from 'three'
import type {Act} from '../../world/pet-commands/acts.ts'
import type {Companion} from '../../world/pet-home/stay.ts'
import {petNames,petPlace,petStride} from '../../world/pets/pet-looks.ts'
import {seatRole} from '../online/island-storage.ts'
import type {commandStage} from '../pet-commands/stage.ts'
import type {CastContext} from './cast.ts'
import {petChooser} from './chooser.ts'

type Context=Pick<CastContext,'active'|'companions'|'freedom'>&{me:()=>T.Object3D,reset:()=>void,notice:(text:string)=>void}
const {sin,cos,PI}=Math,run=1.7
const listed=(ids:readonly Companion[])=>ids.length>2?ids.length+'마리 모두':ids.map(id=>petNames[id]).join(', ')
/** The owner picks who stays at the house; whoever is called comes running first. */
export function petCalling(ctx:Context,stage:ReturnType<typeof commandStage>){
 const chooser=petChooser()
 let called:{at:number,role:number,places:number[],finish:()=>void}|undefined,clock=0
 function send(seat:0|1,stay:readonly Companion[]){
  const was=ctx.freedom.sorted(seat).home,going=stay.filter(id=>!was.includes(id)),coming=was.filter(id=>!stay.includes(id)),role=seatRole(seat)
  if(called||!going.length&&!coming.length)return
  // Whoever is at school or on the bus is back at once; the others come running.
  const p=ctx.me().position,close=coming.filter(id=>{const at=stage.where(role*petStride+petPlace(role,id));return at&&Math.hypot(at.x-p.x,at.z-p.z)<20})
  ctx.freedom.choose(seat,[...stay,...close])
  if(close.length)called={at:clock,role,places:close.map(id=>petPlace(role,id)),finish:()=>ctx.freedom.choose(seat,stay)}
  ctx.notice(coming.length?'이리 와, 같이 가자! ('+listed(coming)+')':'펫 집에서 마음대로 뛰어놀 거야! ('+listed(going)+')')
 }
 function finish(){const done=called;called=undefined;done?.finish()}
 return {
  choose(){
   const seat=ctx.active()
   if(called)return
   ctx.reset()
   chooser.open(ctx.freedom.sorted(seat),id=>ctx.companions.current(seat,id),stay=>send(seat,stay))
  },
  act(role:number,place:number):Act|undefined{
   const i=called?.role===role?called.places.indexOf(place):-1
   if(i<0)return
   const p=ctx.me().position,a=i*2*PI/5+2.2
   return {x:p.x+1.15*sin(a),z:p.z+1.15*cos(a),yaw:0,run:true,roll:0,hop:0,speed:8,lead:true}
  },
  tick(t:number){clock=t;if(called&&t-called.at>run)finish()},
  finish,
 }
}
