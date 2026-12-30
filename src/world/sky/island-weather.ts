import {ease,type Region} from '../land/terrain.ts'

// Each period divides the shared shader clock. Peers and returning travellers
// see the same weather even across a clock wrap, without saving any timers.
export const weatherClock=13*3600
const periods={home:0,moon:0,lava:150,desert:120,sky:100,ice:130,amazon:104,deep:117,squirrel:90}
const onset={home:0,moon:0,lava:0,desert:0,sky:19,ice:31,amazon:43,deep:24,squirrel:36}

export function weatherAge(id:Region,seconds:number){
 const period=periods[id]
 if(!period)return Infinity
 const t=seconds-onset[id],cycle=Math.round(t/period),count=weatherClock/period
 const slot=((cycle%count)+count)%count
 let n=Math.imul(slot+period,0x45d9f3b)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 const offset=slot===0?0:((n^(n>>>16))>>>0)%25-12
 return t-cycle*period-offset+1
}
export function sandStrength(age:number){
 return ease(0,1.55,age)*(1-ease(3.1,5,age))
}

// Brief visual shower during the existing Amazon wind cycle; shares the
// deterministic weather clock but changes no walking or encounter rules.
export function rainStrength(id:Region,seconds:number){
 if(id!=='amazon')return 0
 const age=weatherAge(id,seconds)
 return ease(0,2,age)*(1-ease(15,19,age))
}