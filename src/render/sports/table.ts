import type {Play,Walk} from '../../world/sports/rules.ts'
import {rivalMind} from '../../world/sports/rival.ts'
import type {Doing} from './players.ts'

export type Link={visit:(to:number,mail:object)=>boolean,visits:(hear:(from:number,mail:unknown)=>void)=>void}
export type Room={
 live:Link|null|undefined,me:()=>number,roles:()=>readonly number[],now:()=>number,
 /** Where somebody stands, or nothing when they are not on the island. */
 where:(role:number)=>{x:number,z:number,yaw:number}|undefined,notice:(text:string)=>void
}
export const quiet=6000,beat=1500
/** One court: the last play, the islander's walk and what everybody does. */
export const table=()=>({play:undefined as Play|undefined,foe:undefined as Walk|undefined,mind:rivalMind(),thought:0,told:'',doing:new Map<number,Doing>()})
