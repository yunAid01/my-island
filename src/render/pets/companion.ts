import type * as T from 'three'
import {walker} from '../people/walker.ts'
import {plazaDragon} from '../plaza/plaza-dragon.ts'

export function companion(scene:T.Scene,dragon:boolean){
 if(dragon)return plazaDragon(scene)
 const dog=walker(scene,'pajamas',true)
 return {root:dog.root,idle(t:number){dog.move(t,0,.016)}}
}
