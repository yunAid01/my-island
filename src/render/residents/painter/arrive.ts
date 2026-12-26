import type * as T from 'three'
type Painter=ReturnType<typeof import('./painter.ts')['painter']>
// The painter comes with the later part of the game; until then nobody is
// missed. The home island only needs to know when a talk is open.
let make:typeof import('./painter.ts')['painter']|undefined
const ready=import('./painter.ts').then(m=>{make=m.painter},()=>{ /* The village goes on without a painter. */ })
export const painterReady=()=>ready
export function paintedBy(scene:T.Object3D,reset:()=>void){
 let here:Painter|undefined
 return {
  tick:(p:T.Vector3,visible:boolean,t:number)=>(here??=make?.(scene,reset))?.tick(p,visible,t),
  open:()=>!!here?.open(),
  shot:()=>here?.shot()
 }
}
