import type {Avatar} from '../../../world/wardrobe/avatar.ts'
import {lookOf,readLook,type Hair} from '../../../world/wardrobe/hair.ts'
import type {WornLook} from '../../../world/pets/pet-looks.ts'
import type {Traveller} from '../party.ts'

export type Trying={cloth?:number,pet?:number,hair?:Hair}
/** The traveller as everybody sees them, with what the mirror is holding up laid over it. */
export function fittingRoom(who:Traveller){
 const on:Trying={}
 return {on,worn:{role:who.role,tool:()=>who.tool?.()??'',
  avatar:()=>on.hair?lookOf({avatar:readLook(who.avatar()).avatar as Avatar|undefined,hair:on.hair}):who.avatar(),
  wearing:()=>on.cloth??who.wearing(),
  // A new cut is shown bareheaded: set 0 is the one without a hat.
  hat:()=>on.hair?0:on.cloth===undefined?who.hat():undefined,
  pets(){const look:WornLook|undefined=on.pet===undefined?undefined:`shop-${on.pet}`;return look?who.pets().map(p=>({...p,look})):who.pets()}
 } satisfies Traveller}
}
