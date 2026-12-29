import * as T from 'three'
import type {Piece} from '../../world/build/pieces.ts'
import {tryPiece,type Fit,type World} from '../../world/build/rules.ts'
import type {Site,Standing} from '../../world/build/site.ts'
import {pieceBatches} from './scene.ts'

export type Tried=Fit&{piece:Piece}
const good=0xc8ffd9,bad=0xff8a78,held=0xffe08a
// See-through pieces under the hand: green where they would stand, red where
// they would not, yellow for the chosen one.
export function buildGhost(home:T.Object3D){
 let shades:number[]=[]
 const material=(m:T.Material)=>{const c=(m as T.MeshStandardMaterial).clone();c.transparent=true;c.opacity=.82;return c}
 const batches=pieceBatches(home,'isle-ghost',{lift:.02,shade:i=>shades[i]!,material})
 function draw(tries:readonly Tried[]){
  shades=tries.map(t=>t.error?bad:good)
  batches.show(tries.map(t=>({...t.piece,y:t.y,on:!!t.on})))
 }
 return {
  // A new row: the reason only when none of it can stand.
  aim(list:readonly Piece[],site:Site,world:World){
   const tries=list.map(piece=>({...tryPiece(site,world,piece),piece}))
   draw(tries)
   return tries.every(t=>t.error)?tries[0]?.error??'':''
  },
  // One carried piece with all it holds up: it goes whole or not at all.
  show(tries:readonly Tried[]){draw(tries);return tries.find(t=>t.error)?.error??''},
  mark(s:Standing|undefined){shades=[held];batches.show(s?[s]:[])},
  clear(){batches.show([])}
 }
}
