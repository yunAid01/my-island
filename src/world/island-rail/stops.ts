import {railStops,type StopId} from './route.ts'
import {along,railAt} from './line.ts'
import {platformScale,railScale} from './size.ts'

// Where each platform stands. Local x runs along the line and local +z faces
// the track, whose middle lies `trackAt` metres in front of the platform edge.
export const trackAt=1.55*railScale,deckHeight=.62*railScale,deckDepth=5.1*platformScale
export type Stop={id:StopId,name:string,s:number,x:number,z:number,ry:number,half:number}
// The harbour station looks out to sea; the others back onto the village.
export const stops:readonly Stop[]=railStops.map(({id,name,at})=>{
 const s=along(at),p=railAt(s),a=railAt(s-7),b=railAt(s+7),l=Math.hypot(b.x-a.x,b.z-a.z),out=id==='gather'?1:-1
 const nx=-(b.z-a.z)/l*out,nz=(b.x-a.x)/l*out
 return {id,name,s,x:p.x+nx*trackAt,z:p.z+nz*trackAt,ry:Math.atan2(-nx,-nz),half:(id==='gather'?6.5:5.5)*platformScale}
})
export function stopSpace(s:Stop,x:number,z:number){
 const c=Math.cos(s.ry),k=Math.sin(s.ry),u=x-s.x,v=z-s.z
 return {x:u*c-v*k,z:u*k+v*c}
}
export function stopPoint(s:Stop,x:number,z:number){
 const c=Math.cos(s.ry),k=Math.sin(s.ry)
 return {x:s.x+x*c+z*k,z:s.z-x*k+z*c}
}
// Inside the platform, its end steps and the footpath round it.
export const nearStop=(x:number,z:number,margin=0)=>stops.find(s=>{
 if(Math.abs(x-s.x)>20+margin||Math.abs(z-s.z)>20+margin)return false
 const p=stopSpace(s,x,z)
 return Math.abs(p.x)<s.half+1.4*platformScale+margin&&p.z<.3+margin&&p.z>-deckDepth-margin
})
