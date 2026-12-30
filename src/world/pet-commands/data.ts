import {worldReach} from '../homes/home-bounds.js'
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
export type Said={command:PetCommand}|{toss:Toss}
// Travels in the existing one-phone-to-one-phone message, not in the pose, so
// pages from before this feature keep accepting the player's position.
export const commandMail=(said:Said)=>({kind:'pet-command',...said})
export function readCommand(mail:unknown):Said|undefined{
 if(!mail||typeof mail!=='object')return
 const {kind,command,toss}=mail as {kind?:unknown,command?:unknown,toss?:Partial<Toss>|null}
 if(kind!=='pet-command')return
 if(typeof command==='string'){const id=commandIds.find(id=>id===command);return id&&{command:id}}
 if(!toss||typeof toss!=='object')return
 const {to,first}=toss,toy=toyIds.find(id=>id===toss.toy)
 if(!toy||!to||typeof to!=='object'||![to.x,to.y,to.z].every(n=>Number.isFinite(n)&&Math.abs(n)<worldReach)||!Number.isInteger(first)||first!<0||first!>4)return
 return {toss:{toy,to:{x:to.x,y:to.y,z:to.z},first:first!}}
}
