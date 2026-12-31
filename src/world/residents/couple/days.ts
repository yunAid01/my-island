import type {ClubScene} from '../club/days.ts'
import type {CoupleId} from '../club/people.ts'
import type {Point} from '../life/resident-ground.ts'
import {wanderer} from '../life/wander.ts'

// 지원 (윤꾸익) and 예진 (박꾸익) as neighbours, apart from the players of the
// same face. They keep one clock and stand side by side.
type Stop=Point&{yaw:number,scene:ClubScene,place:string}
const together:readonly {mid:Point,yaw:number,scene:ClubScene,place:string}[]=[
 {mid:{x:4.6,z:9.4},yaw:.2,scene:'pond',place:'광장'},{mid:{x:58.8,z:100.1},yaw:0,scene:'home',place:'항구 새 동네 집 앞'},
 {mid:{x:4.6,z:87.4},yaw:0,scene:'sea',place:'리스항구 바닷가'},{mid:{x:55.4,z:86.5},yaw:3.1,scene:'alley',place:'보따 마을 먹방 골목'}]
const beside=(s:number):readonly Stop[]=>together.map(({mid,...t})=>({...t,x:mid.x+s*.72*Math.cos(t.yaw),z:mid.z-s*.72*Math.sin(t.yaw)}))
export const coupleStops:Record<CoupleId,readonly Stop[]>={jiwon:beside(-1),yejin:beside(1)}
export const coupleStay=190
const days={jiwon:wanderer(coupleStops.jiwon,coupleStay,1.7),yejin:wanderer(coupleStops.yejin,coupleStay,1.7)}
export function coupleAt(id:CoupleId,seconds:number){
 const {x,z,yaw,stop,speed,rest}=days[id](seconds)
 if(rest===undefined)return {x,z,yaw,stop,speed,kind:'walk'}
 // They take turns to talk and to listen, turned a little to each other.
 const turn=rest%16<8===(id==='jiwon'),lean=id==='jiwon'?.75:-.75
 return {x,z,yaw:yaw+lean,stop,speed:0,kind:rest%48>40?'stretch':turn?'talk':'hear'}
}
export const prepareCouple=(id:CoupleId,seconds:number,ahead=0)=>days[id].prepare(seconds,ahead)
