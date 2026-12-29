import * as T from 'three'
import type {Piece} from '../../world/build/pieces.ts'
import {tryPiece,type World} from '../../world/build/rules.ts'
import type {Site,Standing} from '../../world/build/site.ts'
import {pieceBatches} from './scene.ts'

const good=0xc8ffd9,bad=0xff8a78,held=0xffe08a
// See-through pieces under the hand: green where they would stand, red where
// they would not, yellow for the chosen one.
export function buildGhost(home:T.Object3D){
 let shades:number[]=[]
 const material=(m:T.Material)=>{const c=(m as T.MeshStandardMaterial).clone();c.transparent=true;c.opacity=.82;return c}
 const batches=pieceBatches(home,'isle-ghost',{lift:.02,shade:i=>shades[i]!,material})
 return {
  // The reason, only when none of them can stand.
  aim(list:readonly Piece[],site:Site,world:World){
   const tries=list.map(p=>tryPiece(site,world,p))
   shades=tries.map(t=>t.error?bad:good)
   batches.show(list.map((p,i)=>({...p,y:tries[i]!.y,on:!!tries[i]!.on})))
   return tries.every(t=>t.error)?tries[0]?.error??'':''
  },
  mark(s:Standing|undefined){shades=[held];batches.show(s?[s]:[])},
  clear(){batches.show([])}
 }
}
