import type * as T from 'three'
import type {Walk} from '../../autowalk.ts'
import type {Enter} from './newcomers.ts'
type Newcomers=ReturnType<typeof import('./newcomers.ts')['newcomers']>
// The three newer neighbours come with the later part of the game. The home
// island only needs to know when a talk is open and how to walk up to them.
let make:typeof import('./newcomers.ts')['newcomers']|undefined
const ready=import('./newcomers.ts').then(m=>{make=m.newcomers},()=>{ /* The village goes on without them. */ })
export const newcomersReady=()=>ready
export function newcomersHere(scene:T.Object3D,reset:()=>void,lives:boolean,enter:Enter){
 let here:Newcomers|undefined
 return {
  tick:(p:T.Vector3,visible:boolean,t:number)=>lives?(here??=make?.(scene,reset,enter))?.tick(p,visible,t):undefined,
  open:()=>!!here?.open(),
  shot:()=>here?.shot(),
  finder:(leave:()=>void,walkTo:Walk)=>here?.finder(leave,walkTo)??[]
 }
}
