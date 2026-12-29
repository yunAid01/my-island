import {hwatu} from '../../../world/cards/rules/hwatu.ts'
import type {TableCard,TableModel} from './card-table.ts'
import type {Body,Pose} from './table-body.ts'

// The order of events in one move: a short breath, the card glides over,
// the pack's card is turned, and only then the won cards are swept up.
export const windUp=.15,layTime=.9
const flipGap=.14,look=.34
export type Step={wait:number,laid?:number,pack?:boolean,via?:Pose}
export type Script={steps:Map<string,Step>,wait:number,end:number}
const month=(c:TableCard)=>c.face===undefined?-1:hwatu[Number(c.face)]!.month
export function script(model:TableModel,bodies:ReadonlyMap<string,Body>,actor:number|undefined,calm:boolean):Script{
 const steps=new Map<string,Step>(),out:Script={steps,wait:0,end:0}
 if(!bodies.size||model.snap||calm||actor===undefined)return out
 const body=(c:TableCard)=>bodies.get('c/'+c.key),flat=model.cards.filter(c=>'x'in c.at),friend=actor>=0
 out.wait=friend?windUp:0
 const came=flat.filter(c=>{const b=body(c);return b?b.held:friend&&!!model.from||c.deck==='hwatu'})
 const flower=came[0]?.deck==='hwatu',turned=friend?flower&&came.length>1||!model.from?came.slice(-1):[]:came.filter(c=>!body(c))
 let at=out.wait,land=at
 for(const c of came)if(!turned.includes(c)){steps.set(c.key,{wait:at,laid:layTime});land=at+layTime;at+=.1}
 for(const c of turned){const wait=land+(land?flipGap:0);steps.set(c.key,{wait,pack:true,laid:layTime});land=wait+layTime}
 out.end=Math.max(land,out.wait+(friend?.4:0))
 if(!flower)return out
 // Cards of one month meet on the floor before anyone takes them home.
 const lying=flat.filter(c=>{const b=body(c);return b&&!b.held}),leaves=(c:TableCard)=>{const b=body(c)!,p=c.at as {x:number,z:number};return Math.hypot(b.to.p.x-p.x,b.to.p.z-p.z)>.3}
 for(const c of came){const mate=lying.find(o=>month(o)===month(c)&&leaves(o));if(mate)steps.get(c.key)!.via=body(mate)!.to}
 for(const c of lying)if(leaves(c))steps.set(c.key,{wait:land+look})
 if(lying.some(leaves))out.end=land+look+.6
 return out
}
