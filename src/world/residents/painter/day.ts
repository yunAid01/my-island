import {route} from '../../footpath.ts'
import {ground} from '../../journey.ts'
import {along,excursionPass,gap,type Path,type Point} from '../life/resident-ground.ts'

// 윤슬 paints outdoors, one view after another, by the shared island clock.
// Every place on 꾸익섬 is in this one table: when the village moves, only
// these rows do. `yaw` is the way the painter faces, `view` what is painted.
export type View='pond'|'market'|'sea'|'street'
export const easels:readonly (Point&{yaw:number,view:View})[]=[
 {x:17,z:4,yaw:1.57,view:'pond'},
 {x:31,z:26,yaw:2.3,view:'market'},
 {x:12,z:80,yaw:.2,view:'sea'},
 {x:-12,z:41,yaw:3.14,view:'street'}
]
export const sitting=160,pace=1.6,reachToEasel=.95
export const easelAt=(i:number)=>{const e=easels[i]!;return {x:e.x+Math.sin(e.yaw)*reachToEasel,z:e.z+Math.cos(e.yaw)*reachToEasel}}
export type PainterPose=Point&{yaw:number,kind:'walk'|'paint'|'gaze',speed:number,stop:number,done:number}
const walks=new Map<number,Path|undefined>()
function walkTo(i:number){
 if(walks.has(i))return walks.get(i)
 const from=easels[(i+easels.length-1)%easels.length]!,points=[{x:from.x,z:from.z},...route(from,easels[i]!,excursionPass)]
 const lengths=points.slice(1).map((p,k)=>gap(points[k]!,p)),total=lengths.reduce((a,b)=>a+b,0)
 const path=lengths.length?{points,lengths,total}:undefined
 walks.set(i,path)
 return path
}
export function painterAt(seconds:number):PainterPose{
 const turn=Math.floor(seconds/sitting),stop=((turn%easels.length)+easels.length)%easels.length,spent=seconds-turn*sitting
 const spot=easels[stop]!,path=walkTo(stop),long=path?path.total/pace:0
 if(path&&spent<long){const p=along(path,spent/long,false);return {x:p.x,z:p.z,yaw:p.yaw,kind:'walk',speed:pace/1.7,stop,done:0}}
 // Every little while the brush rests and the painter just looks.
 return {x:spot.x,z:spot.z,yaw:spot.yaw,kind:(spent-long)%23<16?'paint':'gaze',speed:0,stop,done:Math.min(1,(spent-long)/(sitting-long))}
}
export const painterFloor=(x:number,z:number)=>ground('home',0,x,z)
