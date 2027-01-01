import {worldReach} from '../homes/home-bounds.js'
import {seatLimit} from '../homes/house-lots.ts'
import {petStride} from '../pets/pet-looks.ts'
import {tricks,type Bite} from './bite.ts'
// The order is the order of the buttons. Phones exchange the ids, so an id
// never changes its meaning; a page that does not know one ignores it.
export const petCommands={
 attention:{name:'차렷',seconds:20,say:'펫들, 차렷!'},
 sit:{name:'앉아',seconds:20,say:'얌전히 앉았어!'},
 hello:{name:'인사해',seconds:2.8,say:'꾸벅! 안녕!'},
 spin:{name:'돌아',seconds:2.7,say:'빙글빙글!'},
 jump:{name:'점프',seconds:2.7,say:'폴짝폴짝!'},
 roll:{name:'굴러',seconds:3.4,say:'데굴데굴!'},
 dance:{name:'춤춰',seconds:9,say:'다 같이 춤춰!'},
 play:{name:'뛰어놀아',seconds:14,say:'신나게 뛰어놀아!'},
 come:{name:'이리 와',seconds:0,say:'이리 와!'}
} as const
export type PetCommand=keyof typeof petCommands
export const commandIds=Object.keys(petCommands) as PetCommand[]

export const toys={ball:{name:'공',say:'공 물어와!'},disc:{name:'원반',say:'원반이다! 잡아!'}} as const
export type Toy=keyof typeof toys
export const toyIds=Object.keys(toys) as Toy[]

type Place={x:number,y:number,z:number}
/** A throw says where it lands and which pet wins, so all pages agree. */
export type Toss={toy:Toy,to:Place,first:number}
export type Said={command:PetCommand}|{toss:Toss}|{bite:Bite}
// Travels in the existing one-phone-to-one-phone message, not in the pose, so
// pages from before this feature keep accepting the player's position.
export const commandMail=(said:Said)=>({kind:'pet-command',...said})
export function readCommand(mail:unknown):Said|undefined{
 if(!mail||typeof mail!=='object')return
 const {kind,command,toss,bite}=mail as {kind?:unknown,command?:unknown,toss?:Partial<Toss>|null,bite?:Partial<Bite>|null}
 if(kind!=='pet-command')return
 if(typeof command==='string'){const id=commandIds.find(id=>id===command);return id&&{command:id}}
 const seat=(n:unknown,end:number):n is number=>Number.isInteger(n)&&(n as number)>=0&&(n as number)<end
 if(bite&&typeof bite==='object'){
  const {target,first}=bite,trick=tricks.find(id=>id===bite.trick)
  return trick&&seat(target,seatLimit())&&seat(first,petStride)?{bite:{trick,target,first}}:undefined
 }
 if(!toss||typeof toss!=='object')return
 const {to,first}=toss,toy=toyIds.find(id=>id===toss.toy)
 if(!toy||!to||typeof to!=='object'||![to.x,to.y,to.z].every(n=>Number.isFinite(n)&&Math.abs(n)<worldReach)||!seat(first,petStride))return
 return {toss:{toy,to:{x:to.x,y:to.y,z:to.z},first}}
}
