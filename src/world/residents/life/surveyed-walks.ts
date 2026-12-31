import {routing} from '../../land/footpath.ts'
import type {Slow} from '../../slow-work.ts'
import {westStationLayout} from '../../homestead/station-layout.ts'
import {hillHamletMode} from '../club/hill-hamlet.ts'
import type {Point} from './resident-ground.ts'
import {surveyedLegs} from './surveyed-legs.ts'

// Neighbours who live by the clock always walk between the same few stops, on
// ground that changes only with the map. Those ways are found beforehand by
// tools/surveyed-walks.mjs, for the island as it is played; a way that is not
// in the book is searched for as before, with the same answer.
type Pass=(x:number,z:number)=>boolean
const name=(a:Point,b:Point,kind:string)=>[kind,...[a.x,a.z,b.x,b.z].map(v=>v.toFixed(3))].join(' ')
let notes:Map<string,Point[]>|undefined
/** Searches everything anew and keeps what it finds, for the tool and the test. */
export function surveyAgain(){return notes=new Map<string,Point[]>()}
export const surveyDone=()=>{notes=undefined}
/** True while the book speaks for the island as it is played, so what it holds needs no second look. */
export const charted=()=>!notes&&westStationLayout()&&!!hillHamletMode()
export function* surveyed(a:Point,b:Point,pass:Pass,kind='walk'):Slow<Point[]>{
 const key=name(a,b,kind),known=charted()?surveyedLegs[key]:undefined
 if(known)return known.map(([x,z])=>({x,z}))
 const way=yield* routing(a,b,pass,.12)
 notes?.set(key,way)
 return way
}
