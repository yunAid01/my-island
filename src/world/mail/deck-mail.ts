import {validDeck,type Deck} from '../cruise/deck-pose.ts'
import type {Pose} from '../talk/pair.ts'
// Pages opened before the walks on deck drop a guest's whole pose at a key they
// do not know, in the open worlds too. So a guest's place on deck travels in a
// 'deck' message of its own, which they ignore, just ahead of the pose it
// belongs to. They see that guest seated. `apart` is false where poses carry it.
export function deckMail(apart:boolean){
 const heard=new Map<number,{session:string,deck:Deck}>()
 let told='null',due=true
 return {
  // Someone new is listening, or we joined again: say it once more.
  greet(){due=true},
  letter(p:Pose){
   const deck=p.deck??null,now=JSON.stringify(deck)
   if(!apart||now===told&&(!due||!deck))return
   due=false;told=now
   return {deck}
  },
  bare(p:Pose):Pose{
   if(!apart||p.deck===undefined)return p
   const {deck:_,...rest}=p
   return rest
  },
  hear(role:number,session:unknown,deck:unknown){
   if(typeof session!=='string')return
   if(deck===null){if(heard.get(role)?.session===session)heard.delete(role)}
   else if(validDeck(deck))heard.set(role,{session,deck})
  },
  dress(p:Pose,session:unknown):Pose{
   const mail=heard.get(p.role)
   return !mail||mail.session!==session||!p.rail||p.deck?p:{...p,deck:mail.deck}
  }
 }
}
