import type * as T from 'three'
import type {DanceStep} from '../world/dance.ts'
import type {PetId,PetLook,WornLook} from '../world/pet-looks.ts'
import {plazaDragon} from './plaza-dragon.ts'
import {walker} from './walker.ts'
import {sewPetSuit} from './pet-sewing.ts'
import {petSparkles} from './pet-sparkle.ts'
export type PetRig={head:T.Group,body:T.Group,arms:readonly T.Object3D[]}
export type PetSuit={remove:()=>void,tick:(t:number)=>void}
export function petModel(scene:T.Scene,id:PetId){
 const kind=id==='boksul'||id==='park'||id==='plaza'?'pajamas':id
 const model=id==='dragon'?plazaDragon(scene):walker(scene,kind as Exclude<typeof kind,'dragon'>,id==='plaza',true)
 let suit:PetSuit|undefined,shown:WornLook|undefined,trail=-1,sparkles:ReturnType<typeof petSparkles>|undefined
 function dress(look:WornLook){
  if(shown===look)return
  suit?.remove();suit=undefined;shown=look
  const n=look.startsWith('shop-')?Number(look.slice(5)):undefined
  model.dress(n===undefined?look as PetLook:'base')
  if(n!==undefined&&Number.isInteger(n)&&n>=0&&n<46)suit=sewPetSuit(model.rig,id,n)
 }
 function move(t:number,distance:number,dt:number,dance?:DanceStep){
  model.move(t,distance,dt,dance);suit?.tick(t)
  if(trail>=0){sparkles??=petSparkles(scene);sparkles.leave(trail,[model.root],dt)}
  sparkles?.tick(dt)
 }
 return {...model,dress,move,trail:(n:number)=>{trail=Number.isInteger(n)&&n>=0&&n<4?n:-1}}
}
