// The train from 꾸익역 to a far island, as pure numbers: where it is along the
// line, what the camera looks at, and when the island may take over. The sea has
// no end, so a slow connection only makes the crossing longer.
export const rideStart=6,rideCoast=92,cruise=24
const doors=1.2,pull=5,ramp=cruise/pull
/** Distance along the line: doors close, a steady pull, then an even pace. */
export function rideAt(seconds:number){
 const t=Math.max(0,seconds-doors)
 return rideStart+(t<ramp?pull*t*t/2:cruise*(t-ramp/2))
}
/** The shortest trip that still shows the station, the fields and the sea. */
export const crossing=13,homeward=9
/** Coming home is the same drive watched backwards: it ends at the platform. */
export const homeAt=(seconds:number)=>rideAt(homeward-seconds)
export type RideShot='platform'|'window'|'side'|'chase'|'waves'
export const seaShotSeconds=6
export function rideShot(x:number,seaSeconds:number):RideShot{
 if(x<rideStart+30)return 'platform'
 if(x<rideCoast+6)return 'window'
 return (['side','chase','waves'] as const)[Math.floor(Math.max(0,seaSeconds)/seaShotSeconds)%3]!
}
/** Where a piece of scenery that repeats every `period` stands, keeping `behind` of it behind the train. */
export const treadmill=(x:number,from:number,period:number,behind:number)=>from+Math.max(0,Math.floor((x-from-behind)/period))*period
/** The island may show itself once it has arrived and the trip has had its time, or was cut short. */
export const mayLand=(seconds:number,ready:boolean,hurried:boolean)=>ready&&(hurried||seconds>=crossing)
