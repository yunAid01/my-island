import type {PersonalCraft} from './personal-fleet.ts'
// The outline of every boat round its own middle, in metres: half its width at
// the water, how far it reaches ahead and astern, and `reach` with oars or sail.
export type Hull={half:number,front:number,back:number,reach:number,view:number}
export const hulls:Record<PersonalCraft,Hull>={
 raft:{half:1.2,front:1.95,back:1.96,reach:2.07,view:1.15},kayak:{half:.7,front:2.47,back:2.34,reach:1.21,view:1.12},
 pedal:{half:1.09,front:1.91,back:1.38,reach:1.09,view:1.12},banana:{half:.9,front:5.16,back:3.19,reach:.9,view:1.42},
 motorboat:{half:1.1,front:2.62,back:2.9,reach:1.18,view:1.25},skiff:{half:.98,front:2.9,back:2.95,reach:.98,view:1.25},
 sailboat:{half:1,front:2.9,back:2.65,reach:1.1,view:1.4},yacht:{half:1.25,front:4.01,back:4.07,reach:1.38,view:1.65},
 catamaran:{half:1.83,front:3.57,back:3.26,reach:1.83,view:1.5},cruise:{half:1.8,front:4.76,back:4.37,reach:1.8,view:1.7}
}
export type Place={x:number,z:number,yaw:number}
/** `u` metres to port and `v` ahead of a boat, in the world. */
export const from=(p:Place,u:number,v:number)=>({x:p.x+Math.cos(p.yaw)*u+Math.sin(p.yaw)*v,z:p.z-Math.sin(p.yaw)*u+Math.cos(p.yaw)*v})
export function toward(p:Place,x:number,z:number){const a=x-p.x,b=z-p.z,s=Math.sin(p.yaw),c=Math.cos(p.yaw);return {u:a*c-b*s,v:a*s+b*c}}
const outlines=new Map<PersonalCraft,readonly (readonly [number,number])[]>()
/** Points round the hull, narrower at the bow. */
export function outline(id:PersonalCraft){
 let list=outlines.get(id)
 if(!list){
  const {half:w,front:f,back:b}=hulls[id],n=Math.ceil((f+b)/1.1),side=Array.from({length:n},(_,i)=>{const v=-b+(f*.72+b)*i/(n-1);return [[w,v],[-w,v]] as const}).flat()
  list=[...side,[0,f],[w*.55,f*.9],[-w*.55,f*.9],[0,-b]];outlines.set(id,list)
 }
 return list
}
