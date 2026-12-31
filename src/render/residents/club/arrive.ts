import type * as T from 'three'
import type {Walk} from '../../hud/autowalk.ts'
import type {Understudies} from '../../../world/residents/couple/presence.ts'
import type {Enter} from './newcomers.ts'
import type {WorldResidentRoster} from '../../../world/residents/club/world-roster.ts'
type Newcomers=ReturnType<typeof import('./newcomers.ts')['newcomers']>
// The three newer neighbours come with the later part of the game. The home
// island only needs to know when a talk is open and how to walk up to them.
let make:typeof import('./newcomers.ts')['newcomers']|undefined
const ready=import('./newcomers.ts').then(m=>{make=m.newcomers},()=>{ /* The village goes on without them. */ })
export const newcomersReady=()=>ready
export function newcomersHere(scene:T.Object3D,reset:()=>void,lives:boolean,enter:Enter){
 let here:Newcomers|undefined,roster:WorldResidentRoster|undefined
 return {
  setWorldRoster(next:WorldResidentRoster){roster=next;here?.setWorldRoster(next)},
  tick(p:T.Vector3,visible:boolean,t:number,away?:Understudies){if(!lives)return;if(!here){here=make?.(scene,reset,enter);if(roster)here?.setWorldRoster(roster)}return here?.tick(p,visible,t,away)},
  here:(id:string)=>here?.here(id)??true,
  samples:()=>here?.samples()??[],
  open:()=>!!here?.open(),
  roots:()=>here?.roots()??[],
  shot:()=>here?.shot(),
  finder:(leave:()=>void,walkTo:Walk)=>here?.finder(leave,walkTo)??[]
 }
}
