import type {Kind} from '../../world/zoo/habits.ts'
import {ball,grow,limb,type Field,type Paint} from '../soft-form.ts'

// What one kind of animal is made of. Metres, feet on y 0, nose towards +z,
// left side x > 0. The sculpting is done once and shared by the whole herd.
export type {Kind} from '../../world/zoo/habits.ts'
export type P3=readonly [number,number,number]
/** A joint and the stretch of body that follows it: from `at` to `to`, about `r` thick. */
export type Bone={name:string,parent:string|null,at:P3,to:P3,r:number}
/** `bind`: the only bones that move this part. `side` picks the L or R twin by x. `plain` 1: no coat pattern, 2: wet and shiny. */
export type Part={form:Field,paint:Paint,cell?:number,within?:Field,bind?:string,plain?:0|1|2,near?:boolean}
export type Leg={name:string,hip:P3,knee:P3,foot:P3,bend:1|-1,offset:number}
export type Gait={stride:number,duty:number,lift:number,pace:number,run?:number,bob:number}
export type Plan={
 kind:Kind,cell:number,middle:P3,half:number,
 bones:Bone[],legs:Leg[],parts:Part[],coat:string,gait:Gait,
 /** How far the body reaches: half width and half length, for elbow room and the shade below. */
 room:readonly [number,number]
 /** Tip of the mouth, for reaching the ground. */
 mouth:P3
 fuzz?:number
}
type Side={hip:P3,knee:P3,foot:P3}
type Frame={hips:P3,chest:P3,r:number,neck:P3[],neckR:number,head:P3,nose:P3,headR:number,ear:P3,earTip:P3,eye:P3,tail:P3[],tailR?:number,front:Side,hind:Side,legR:number}
const mirror=([x,y,z]:P3):P3=>[-x,y,z]
/** The skeleton all four-legged animals share. */
export function fourLegs(f:Frame,phase:readonly [number,number,number,number]=[.25,.75,0,.5]):{bones:Bone[],legs:Leg[]}{
 const bones:Bone[]=[{name:'hips',parent:null,at:f.hips,to:[0,(f.hips[1]+f.chest[1])/2,(f.hips[2]+f.chest[2])/2],r:f.r},{name:'chest',parent:'hips',at:[0,(f.hips[1]+f.chest[1])/2,(f.hips[2]+f.chest[2])/2],to:f.chest,r:f.r}]
 f.neck.forEach((at,i)=>bones.push({name:'neck'+i,parent:i?'neck'+(i-1):'chest',at,to:f.neck[i+1]??f.head,r:f.neckR}))
 bones.push({name:'head',parent:'neck'+(f.neck.length-1),at:f.head,to:f.nose,r:f.headR},{name:'eyes',parent:'head',at:f.eye,to:f.eye,r:.01})
 for(const [s,m] of [['L',(p:P3)=>p],['R',mirror]] as const)bones.push({name:'ear'+s,parent:'head',at:m(f.ear),to:m(f.earTip),r:.04})
 f.tail.slice(0,-1).forEach((at,i)=>bones.push({name:'tail'+i,parent:i?'tail'+(i-1):'hips',at,to:f.tail[i+1]!,r:f.tailR??.04}))
 const legs:Leg[]=[]
 for(const [name,side,m,i] of [['FL',f.front,(p:P3)=>p,0],['FR',f.front,mirror,1],['HL',f.hind,(p:P3)=>p,2],['HR',f.hind,mirror,3]] as const){
  const hip=m(side.hip),knee=m(side.knee),foot=m(side.foot)
  legs.push({name,hip,knee,foot,bend:i<2?1:-1,offset:phase[i]!})
  bones.push({name:name+'u',parent:i<2?'chest':'hips',at:hip,to:knee,r:f.legR*1.35},{name:name+'l',parent:name+'u',at:knee,to:foot,r:f.legR},{name:name+'f',parent:name+'l',at:foot,to:[foot[0],0,foot[2]+f.legR*.7],r:f.legR})
 }
 return {bones,legs}
}
/** Both eyes: a dark shiny ball and two lights on the same side of each, sunk into the head at (x, y, z). */
export function eyes(x:number,y:number,z:number,r:number,out=.55,colour=0x2a1d1c):Part[]{
 const parts:Part[]=[]
 for(const s of [1,-1]){
  parts.push({form:ball(s*x,y,z,r*.82,r,r*.86),paint:colour,cell:r*.42,bind:'eyes',plain:2,near:true})
  const side=s*out,front=Math.sqrt(1-out*out)
  parts.push({form:ball(s*x+side*r*.72+.16*r,y+r*.44,z+front*r*.68,r*.25),paint:0xffffff,cell:r*.15,bind:'eyes',plain:2,near:true})
 }
 return parts
}
/** A flat shape: squeezed along x about `x`. */
export const thin=(f:Field,k:number,x=0):Field=>(px,y,z)=>f(x+(px-x)*k,y,z)/k
/** Turned about the upright line through (x, z). */
export function turned(f:Field,x:number,z:number,yaw:number):Field{const c=Math.cos(yaw),s=Math.sin(yaw);return (px,y,pz)=>{const a=px-x,b=pz-z;return f(x+a*c-b*s,y,z+a*s+b*c)}}
export const hoof=(x:number,z:number,r:number,h:number,paint=0x4a3a32):Part=>({form:limb([[x,h*.9,z],[x,r*.55,z+r*.35]],[r*.86,r*1.04]),paint,cell:r*.5,bind:'foot',plain:1})
/** The pale inside of an ear: the ear itself, a hair larger, cut out along `where` on its front. */
export const lining=(ear:Field,where:Field,paint:number,cell:number,z:number):Part=>({form:grow(ear,.004),within:(x,y,pz)=>Math.max(where(x,y,pz),z-pz),paint,cell,bind:'ear',plain:1,near:true})
/** A mouth drawn on the face itself, seen from the front, so it can neither sink nor float. */
export const smile=(face:Field,points:P3[],r:number,paint:number,z:number):Part=>{
 const line=limb(points.map(([x,y])=>[x,y,0] as const),points.map(()=>r))
 return {form:grow(face,.004),within:(x,y,pz)=>Math.max(line(Math.abs(x),y,0),z-pz),paint,cell:r*2.2,bind:'head',plain:1,near:true}
}
