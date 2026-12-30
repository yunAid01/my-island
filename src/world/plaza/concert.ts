import {concertSite} from '../harbor/harbor-district.ts'
export const stageCenter=concertSite
// The old habitat filter is a persisted forage-slot boundary. Do not relocate it.
export const historicalStage=(x:number,z:number)=>Math.abs(x+9)<5.8&&Math.abs(z-25)<3.6
export const stageSeats=[-1,1].map(side=>({x:stageCenter.x+side*1.22,z:stageCenter.z}))
export const nearStage=(x:number,z:number)=>Math.abs(x-stageCenter.x)<5.8&&Math.abs(z-stageCenter.z)<3.6
export function stageBlocked(x:number,z:number){
 const a=Math.abs(x-stageCenter.x),b=z-stageCenter.z
 // Keep a lane at the back under the raised garland.
 return a>3.42&&a<5.5&&b> -3.15&&b< -.57
}
