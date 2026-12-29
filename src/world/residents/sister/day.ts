import type {Point} from '../life/resident-ground.ts'
import {wanderer} from '../life/wander.ts'
import type {Neighbor} from '../roster/neighbors.ts'

// The confident big sister of 꾸익섬. She has no wardrobe slot, so no
// save ever mentions her; the shared clock alone says where she is.
export const sister:Neighbor={slot:-1,id:'sister',name:'진주',bio:'능청스럽고 당당한 ENTP. 놀리다가도 중요한 순간엔 확실하게 챙겨 주는 언니',
 hair:'bun',hairColor:0x453629,top:0x19171d,bottom:0xffda7c,outfit:'pants',face:'proud',prop:'',lines:[]}
export type Scene='alley'|'pond'|'sea'|'street'|'home'
// Every place is in this one table. `yaw` is the way she faces.
export const stops:readonly (Point&{yaw:number,scene:Scene,place:string})[]=[
 {x:17,z:4,yaw:1.57,scene:'pond',place:'광장 옆 연못가'},
 {x:-11.4,z:38.3,yaw:3.14,scene:'street',place:'큰길가 가게 앞'},
 {x:10.9,z:62.5,yaw:3.14,scene:'alley',place:'보따 마을 먹방 골목'},
 {x:11.1,z:93.6,yaw:.2,scene:'sea',place:'리스항구 바닷가'},
 {x:71,z:83.4,yaw:.2,scene:'home',place:'새 집 앞'}
]
export const staying=150,pace=1.7
export type SisterPose=Point&{yaw:number,kind:'walk'|'observe'|'stretch'|'cheers',speed:number,stop:number}
const day=wanderer(stops,staying,pace)
export function sisterAt(seconds:number):SisterPose{
 const {x,z,yaw,stop,speed,rest}=day(seconds)
 if(rest===undefined)return {x,z,yaw,kind:'walk',speed,stop}
 const beat=rest%20
 return {x,z,yaw,kind:beat<12?stops[stop]!.scene==='alley'?'cheers':'observe':beat<16?'stretch':'observe',speed:0,stop}
}
export const prepareSister=day.prepare
