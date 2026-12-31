import type * as T from 'three'
import {satchel} from '../hud/satchel.ts'
import {tailored} from '../wardrobe/tailoring.ts'
import {softClothes} from '../parts/soft-body.ts'
import {group,batch} from '../pets/toys.ts'

const ivory=0xfff6d8
// The shirt and satchel everybody starts out with.
export function wardrobe(body:T.Group,park:boolean,cloth:number){
 const shirt=group(body)
 shirt.name='home-outfit'
 tailored(shirt,'shirt',cloth,0,.61,0,.855,.612,.663)
 tailored(shirt,'brim',ivory,0,.865,0,.56,.122,.52)
 tailored(shirt,'brim',park?0x68ae55:0x259cad,0,.349,0,.85,.079,.645)
 softClothes(...shirt.children)
 satchel(shirt,park)
 batch(shirt)
 return shirt
}
