import {validHair,type Hair} from '../wardrobe/hair.ts'
import type {Pose} from '../talk/pair.ts'
import {validSiruSet} from '../pets/pet-looks.ts'
// Pages opened before the barber drop a guest's whole pose at any key they do not
// know. So a guest's cut, and what 시루 has on, travel in their own 'look' message,
// which they ignore, just ahead of the pose that should wear it. `apart` is false
// where poses may carry them.
export function hairMail(apart:boolean){
 const heard=new Map<number,{session:string,hair?:Hair,siru?:number}>()
 let told:Hair|undefined,quilt:number|undefined,due=true
 return {
  // Someone new is listening, or we joined again: say it once more.
  greet(){due=true},
  letter(p:Pose){
   if(!apart||(due?!p.hair&&!told&&p.siru===undefined&&quilt===undefined:told===p.hair&&quilt===p.siru))return
   due=false;told=p.hair;quilt=p.siru
   return {hair:p.hair??null,siru:p.siru??null}
  },
  bare(p:Pose):Pose{
   if(!apart||p.hair===undefined&&p.siru===undefined)return p
   const {hair:_,siru:__,...rest}=p
   return rest
  },
  hear(role:number,session:unknown,hair:unknown,siru:unknown=null){
   if(typeof session!=='string'||hair!==null&&!validHair(hair)||siru!==null&&!validSiruSet(siru))return
   heard.set(role,{session,...(hair===null?{}:{hair}),...(siru===null?{}:{siru})})
  },
  dress(p:Pose,session:unknown):Pose{
   const mail=heard.get(p.role)
   if(!mail||mail.session!==session)return p
   return {...p,...(!p.hair&&mail.hair?{hair:mail.hair}:{}),...(p.siru===undefined&&mail.siru!==undefined?{siru:mail.siru}:{})}
  }
 }
}
