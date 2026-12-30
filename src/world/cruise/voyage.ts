import {homeward} from '../travel/island-ride.ts'

// The liner between 언덕항구 and 꾸버랜드, as pure numbers. She lies at x=0 and
// sails along +x; a slow connection only makes the open sea longer.
export const pull=2.1,pace=15,castOff=1.4
const ramp=pace/pull
export function sailed(seconds:number){
 const t=Math.max(0,seconds-castOff)
 return t<ramp?pull*t*t/2:pace*(t-ramp/2)
}
export const sailSpeed=(seconds:number)=>Math.min(pace,pull*Math.max(0,seconds-castOff))
/** Coming home she glides in backwards in time: at rest when the trip ends. */
export const homeSailed=(seconds:number)=>-sailed(homeward-seconds)
export const homeSpeed=(seconds:number)=>sailSpeed(homeward-seconds)
export type SeaShot='quay'|'deck'|'bow'|'side'|'wake'
export function seaShot(seconds:number,home:boolean):SeaShot{
 if(home)return seconds<3.4?'deck':'quay'
 if(seconds<4.6)return 'quay'
 if(seconds<8)return 'deck'
 return (['bow','side','wake','deck'] as const)[Math.floor((seconds-8)/4.5)%4]!
}
export const shotStart=(seconds:number)=>seconds<4.6?0:seconds<8?4.6:8+Math.floor((seconds-8)/4.5)*4.5
