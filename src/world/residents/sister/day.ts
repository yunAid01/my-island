import {route} from '../../footpath.ts'
import {ground} from '../../journey.ts'
import {along,excursionPass,gap,type Path,type Point} from '../life/resident-ground.ts'
import type {Neighbor} from '../roster/neighbors.ts'

// The confident big sister of 꾸익섬. She has no house or wardrobe slot, so no
// save ever mentions her; the shared clock alone says where she is.
export const sister:Neighbor={slot:-1,id:'sister',name:'언니',bio:'능청스럽고 당당한 ENTP. 놀리다가도 중요한 순간엔 확실하게 챙겨 주는 언니',
 hair:'long',hairColor:0x26242a,top:0xffbdea,bottom:0x4b8794,outfit:'pants',tee:true,face:'proud',prop:'',lines:[]}
export type Scene='alley'|'pond'|'sea'|'street'
// Every place is in this one table. `yaw` is the way she faces.
export const stops:readonly (Point&{yaw:number,scene:Scene,place:string})[]=[
 {x:17,z:4,yaw:1.57,scene:'pond',place:'광장 옆 연못가'},
 {x:-12,z:41,yaw:3.14,scene:'street',place:'큰길가 가게 앞'},
 {x:10.9,z:62.5,yaw:3.14,scene:'alley',place:'보따 마을 먹방 골목'},
 {x:12,z:80,yaw:.2,scene:'sea',place:'항구 바닷가'}
]
export const staying=150,pace=1.7
export type SisterPose=Point&{yaw:number,kind:'walk'|'observe'|'stretch'|'cheers',speed:number,stop:number}
const walks=new Map<number,Path|undefined>()
function walkTo(i:number){
 if(walks.has(i))return walks.get(i)
 const from=stops[(i+stops.length-1)%stops.length]!,points=[{x:from.x,z:from.z},...route(from,stops[i]!,excursionPass)]
 const lengths=points.slice(1).map((p,k)=>gap(points[k]!,p)),total=lengths.reduce((a,b)=>a+b,0)
 const path=lengths.length?{points,lengths,total}:undefined
 walks.set(i,path)
 return path
}
export function sisterAt(seconds:number):SisterPose{
 const turn=Math.floor(seconds/staying),stop=((turn%stops.length)+stops.length)%stops.length,spent=seconds-turn*staying
 const spot=stops[stop]!,path=walkTo(stop),long=path?path.total/pace:0
 if(path&&spent<long){const p=along(path,spent/long,false);return {x:p.x,z:p.z,yaw:p.yaw,kind:'walk',speed:1,stop}}
 const beat=(spent-long)%20
 return {x:spot.x,z:spot.z,yaw:spot.yaw,kind:beat<12?spot.scene==='alley'?'cheers':'observe':beat<16?'stretch':'observe',speed:0,stop}
}
export const sisterFloor=(x:number,z:number)=>ground('home',0,x,z)
