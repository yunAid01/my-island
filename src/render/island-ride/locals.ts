import {localsOn,type Local} from '../../world/far-isles/locals.ts'
import {converse} from '../../world/far-isles/talk.ts'
import type {IsleId} from '../../world/travel/station-lines.ts'
import {figures,type Figure} from './figures.ts'
import {letGo} from './let-go.ts'

/** Friends and residents, handed to the island's page: it finds them ground, walks them about and shows what they say. */
export function islandLocals(isle:IsleId,role:number,avatar?:string){
 const make=figures(),built:Figure[]=[]
 const person=(who:Local,seat:number)=>{
  const told:string[]=[]
  let figure:Figure|undefined
  return {id:who.id,name:who.name,at:who.at,roam:who.roam,pace:who.act==='run'?2.9:1.35,still:who.act==='nap',lives:!!who.lives,
   /** Built the first time somebody comes near. */
   figure(){if(!figure){figure=make(who,seat);figure.root.removeFromParent();built.push(figure)}return figure},
   talk:()=>converse(who,told)}
 }
 return {people:localsOn(isle,role,avatar).map(person),release(){for(const {root} of built)letGo(root)}}
}
