import type * as T from 'three'
import {bugsFrom,goodsFrom,isBugKind} from '../../world/halls/save.js'
import {plants} from '../../world/halls/plants.ts'
import type {Stage} from '../../world/halls/layout.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {bead,mound,petal,stem} from './parts.ts'
import {homeward} from './species-near.ts'
import {farther} from './species-far.ts'
import {ornaments} from './ornaments.ts'
import {bugOrnaments} from './ornaments-bugs.ts'
import {insectStand} from './insect-stand.ts'
// One model for each kind and stage, made when first needed and shared by every
// copy in the room and by its picture in the book.
export type Recipe=(k:Joiner,s:number,open:number)=>void
export const recipes:readonly Recipe[]=[...homeward,...farther]
const pieces=[...ornaments,...bugOrnaments]
const leafy=[0x6fb85a,0x8fce62] as const
function young(k:Joiner,kind:number,stage:0|1){
 const {rarity,girth}=plants[kind]!
 mound(k,Math.min(.36,girth*.8))
 // A named stick, gold for the rare ones, so a bare mound is never a riddle.
 k.box(0xb98a5c,.2,.17,.16,.03,.3,.03);k.box(rarity==='common'?0xfff4da:rarity==='rare'?0xbfe0ff:0xffd56a,.2,.31,.175,.2,.13,.025)
 if(!stage){bead(k,0xa8743f,[0,.1,0],.05,.8);return}
 stem(k,leafy[0],[0,.06,0],[.01,.26,0],.018)
 for(const s of [-1,1])petal(k,leafy[1],[.01,.25,0],.15,.24,{rz:-s*.95})
 petal(k,leafy[0],[.01,.25,0],.09,.16,{rx:.3})
}
const made=new Map<string,T.Mesh>()
export function plantModel(kind:number,stage:Stage):T.Mesh{
 const key=kind+'/'+(kind>=goodsFrom?3:stage),old=made.get(key)
 if(old)return old
 const k=joiner(4100+kind)
 if(isBugKind(kind))insectStand(k,kind-bugsFrom)
 else if(kind>=goodsFrom)pieces[kind-goodsFrom]!(k)
 else if(stage<2)young(k,kind,stage as 0|1)
 else{mound(k,Math.min(.4,plants[kind]!.girth*.85));recipes[kind]!(k,stage===3?1:.78,stage===3?1:.3)}
 const m=k.bake('garden-plant-'+key)
 // Shared by rooms and pictures, so nobody who leaves may free it.
 m.userData.ownGeometry=false;made.set(key,m)
 return m
}
