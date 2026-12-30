import * as T from 'three'
import type {Island} from './floor/stone.ts'
import {mosaic} from './floor/mosaic.ts'
import {gallery} from './floor/gallery.ts'

export function duelGround(parent:T.Group,id:Island):()=>void{
 const floor=mosaic(id),stands=gallery(id)
 parent.add(floor,stands)
 let closed=false
 return ()=>{
  if(closed)return
  closed=true
  floor.material.map?.dispose()
  for(const piece of [floor,stands]){
   piece.removeFromParent()
   piece.geometry.dispose()
   piece.material.dispose()
  }
 }
}
