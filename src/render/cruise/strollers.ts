import {aboard,onBoard,type Place} from '../../world/cruise/timetable.ts'
import {clearOn} from '../../world/cruise/stroll.ts'
import {heel,heelAt,trail,type Heel,type Mark} from '../../world/cruise/trail.ts'

/** Where somebody on foot counts their steps: on a ship, or on firm ground. */
export type Footing=number|'pier'
export type Spot=Place&{step?:number}
type Walker={on:Footing,trail:ReturnType<typeof trail>,pets:Map<number,Heel&{at:number}>}
const told=(from:Footing,to:Footing,t:number)=>(p:Mark):Mark=>{const w=typeof from==='number'?aboard(from,t,{...p,yaw:0}):p;return typeof to==='number'?onBoard(to,t,w):{x:w.x,y:w.y,z:w.z}}
// The steps of everyone who walks on a pier or a deck, by role, and the pets
// that come after them. A pet starts from where it sat and goes back there.
export function strollers(now:()=>number){
 const all=new Map<number,Walker>()
 return {
  walk(role:number,on:Footing,p:Mark){
   let w=all.get(role)
   if(!w)all.set(role,w={on,trail:trail(),pets:new Map()})
   if(w.on!==on){
    const to=told(w.on,on,now());w.trail.retell(to)
    for(const [i,pet] of w.pets)w.pets.set(i,{...pet,...to(pet)});w.on=on
   }
   w.trail.push(p)
  },
  /** Sitting again: the pets go back to their places by the bench. */
  rest(role:number,on:Footing){const w=all.get(role);if(w&&w.on!==on)all.delete(role);else w?.trail.clear()},
  gone(role:number){all.delete(role)},
  pet(role:number,index:number,home:Place):Spot|undefined{
   const w=all.get(role);if(!w)return undefined
   const t=now(),was=w.pets.get(index)??{...home,step:0,at:t},dt=Math.min(.1,Math.max(0,t-was.at)),behind=w.trail.back(heelAt(index))
   // Nobody's pet is left outside the rail when she casts off.
   const back=behind&&typeof w.on==='number'&&!clearOn('deck',behind.x,behind.z)?home:behind,out=typeof w.on==='number'&&!clearOn('deck',was.x,was.z)
   const pet=dt?{...heel(was,back??(w.trail.back(0)&&!out?was:home),dt),at:t}:was
   w.pets.set(index,pet)
   return {...(typeof w.on==='number'?aboard(w.on,t,pet):pet),step:pet.step}
  }
 }
}
