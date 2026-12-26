import type * as T from 'three'
import type {Walk} from '../../autowalk.ts'
type Sister=ReturnType<typeof import('./sister.ts')['bigSister']>
// She comes with the later part of the game. The home island only needs to
// know when a talk with her is open and how to walk up to her.
let make:typeof import('./sister.ts')['bigSister']|undefined
const ready=import('./sister.ts').then(m=>{make=m.bigSister},()=>{ /* The village goes on without her. */ })
export const sisterReady=()=>ready
export function sisterHere(scene:T.Object3D,reset:()=>void,lives:boolean){
 let here:Sister|undefined
 return {
  tick:(p:T.Vector3,visible:boolean,t:number)=>lives?(here??=make?.(scene,reset))?.tick(p,visible,t):undefined,
  open:()=>!!here?.open(),
  shot:()=>here?.shot(),
  // A way to her for the residents' list, once she is there.
  finder:(leave:()=>void,walkTo:Walk)=>here?[here.finder(leave,walkTo)]:[]
 }
}
