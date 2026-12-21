import type * as T from 'three'
import type {PetId} from '../world/pet-looks.ts'
import {plazaDragon} from './plaza-dragon.ts'
import {walker} from './walker.ts'

// The fitting room and island use the very same rigs and costume mounts.
export function petModel(scene:T.Scene,id:PetId){
 if(id==='dragon'){
  const dragon=plazaDragon(scene)
  return {root:dragon.root,move:dragon.idle,dress:dragon.dress}
 }
 const kind=id==='boksul'||id==='park'||id==='plaza'?'pajamas':id
 return walker(scene,kind,id==='plaza',true)
}
