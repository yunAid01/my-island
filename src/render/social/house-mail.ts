import {readPose,type Pose} from '../../world/talk/pair.ts'

// Housemates see each other's yard and rooms. Poses in a shared world stay
// small, so that scenery travels by itself and only when it has changed. What
// stands in the town belongs to everybody's view, so all friends hear of it.
const keys=['yard','decor','boksul','garden','plot','fireUntil','visiting','looks','petOutfits'] as const
type Scenery=Partial<Pick<Pose,typeof keys[number]>>
const doorstep:Omit<Pose,'role'>={zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
export function houseMail(role:number){
 const mate=role^1
 const heard=new Map<number,{session:string,scenery:Scenery}>()
 let latest:Pose|undefined,told='',due=true
 return {
  hold(p:Pose){latest=p},
  greet(){due=true},
  letter(here:boolean){
   if(!latest||!here)return
   const scenery:Scenery={}
   for(const key of keys)if(latest[key]!==undefined)Object.assign(scenery,{[key]:latest[key]})
   const text=JSON.stringify(scenery)
   if(!due&&text===told)return
   due=false;told=text
   return scenery
  },
  hear(from:number,session:unknown,scenery:unknown){
   if(from===role||typeof session!=='string'||!scenery||typeof scenery!=='object'||Object.keys(scenery).some(k=>!keys.some(key=>key===k)))return
   // Read as from the first house: only there does a pose carry scenery freely.
   if(!readPose({...doorstep,role:from%2,...scenery},1-from%2))return
   heard.set(from,{session,scenery:scenery as Scenery})
  },
  dress(p:Pose,session:unknown):Pose{
   const known=heard.get(p.role)
   if(!known||known.session!==session)return p
   if(p.role!==mate)return known.scenery.decor?{...p,decor:known.scenery.decor}:p
   const {visiting,...rest}=known.scenery
   return {...p,...rest,...(visiting!==undefined&&p.zone==='home'?{visiting}:{})}
  }
 }
}
