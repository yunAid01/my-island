import {validHair,type Hair} from './hair.ts'
import type {Pose} from './pair.ts'
// Pages opened before the barber drop a guest's whole pose at any key they do not
// know. So a guest's cut travels in its own 'look' message, which they ignore, just
// ahead of the pose that should wear it. `apart` is false where poses may carry it.
export function hairMail(apart:boolean){
 const heard=new Map<number,{session:string,hair?:Hair}>()
 let told:Hair|undefined,due=true
 return {
  // Someone new is listening, or we joined again: say it once more.
  greet(){due=true},
  letter(p:Pose){
   if(!apart||(due?!p.hair&&!told:told===p.hair))return
   due=false;told=p.hair
   return {hair:p.hair??null}
  },
  bare(p:Pose):Pose{
   if(!apart||p.hair===undefined)return p
   const {hair:_,...rest}=p
   return rest
  },
  hear(role:number,session:unknown,hair:unknown){
   if(typeof session!=='string'||hair!==null&&!validHair(hair))return
   heard.set(role,{session,...(hair===null?{}:{hair})})
  },
  dress(p:Pose,session:unknown):Pose{
   const mail=heard.get(p.role)
   return !p.hair&&mail?.hair&&mail.session===session?{...p,hair:mail.hair}:p
  }
 }
}
