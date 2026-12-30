import type {CampusTime} from './world/sky/campus-time.ts'
import {skyState} from './world/sky/campus-time.ts'

// The public arrival screen and the dynamically loaded game share one clock.
// Standalone render tools have no network or admission screen.
const clock=()=>(globalThis as typeof globalThis&{islandClimate?:CampusTime}).islandClimate
export const islandNow=()=>clock()?.now()??Date.now()
export const islandWeather=()=>clock()?.weather()??null
let last:ReturnType<typeof islandWeather>|undefined,state=skyState(null)
export function islandSky(){
 const sample=islandWeather()
 if(last!==sample){last=sample;state=skyState(sample)}
 return state
}
