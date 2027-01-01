import type * as T from 'three'
import {isNewcomer,shopLook,type DressId,type PetId,type PetLook,type WornLook} from '../../world/pets/pet-looks.ts'
import {plazaDragon} from '../plaza/plaza-dragon.ts'
import type {petSparkles} from './pet-sparkle.ts'
import {newcomerModel} from './newcomers/model.ts'
import {seatCharm} from './pet-charm.ts'
import {walker} from '../people/walker.ts'

export type PetRig={head:T.Group,body:T.Group,arms:readonly T.Object3D[],tail?:T.Object3D,coverEars?:(covered:boolean)=>void}
export type PetSuit={remove:()=>void,tick:(t:number)=>void}
// The pet shop's sewing room arrives after the island is up. A pet that is
// already meant to wear one of its sets gets dressed the moment it does.
let sew:((rig:PetRig,id:DressId,n:number)=>PetSuit)|undefined
let waiting:(()=>void)[]=[]
type ShopSet={name:string,picture:()=>HTMLCanvasElement}
let sets:((n:number)=>ShopSet)|undefined
export const shopSet=(n:number)=>sets?.(n)
let glitter:typeof petSparkles|undefined
export function openSewingRoom(make:NonNullable<typeof sew>,catalogue?:typeof sets,trail?:typeof glitter){sew=make;sets=catalogue;glitter=trail;const now=waiting;waiting=[];for(const f of now)f()}

// One pet's place on the rail: ask for a set by number, or for none.
export function suiting(rig:PetRig,id:DressId,changed:()=>void){
 let suit:PetSuit|undefined,shown:number|undefined,asked:number|undefined
 function fit(){
  if(asked===shown)return
  if(asked!==undefined&&!sew){waiting.push(fit);return}
  suit?.remove();suit=undefined;shown=asked
  if(asked!==undefined)suit=sew!(rig,id,asked)
  changed()
 }
 return {ask(n?:number){asked=n;fit()},tick:(t:number)=>suit?.tick(t),worn:()=>shown!==undefined}
}

// The fitting room and island use the very same rigs and costume mounts.
export function petModel(scene:T.Scene,id:PetId){
 const model=isNewcomer(id)?newcomerModel(scene,id,seatCharm):id==='dragon'?plazaDragon(scene):walker(scene,id==='boksul'||id==='park'?'pajamas':id,false,true)
 const {rig,dress:classic,move:step}=model
 const suit=suiting(rig,id,()=>seatCharm(model.root))
 function dress(look:WornLook){const n=shopLook(look);classic(n===undefined?look as PetLook:'base');suit.ask(n);seatCharm(model.root)}
 const move=((t:number,...rest:[number,number])=>{
  step(t,...rest);suit.tick(t)
  if(paws>=0&&glitter){sparkles??=glitter(scene);sparkles.leave(paws,[model.root],rest[1])}
  sparkles?.tick(rest[1])
 }) as typeof step
 // Friends' pets bring their own paw trail; the two island teams share one.
 let paws=-1,sparkles:ReturnType<typeof petSparkles>|undefined
 return {...model,dress,move,trail:(n:number)=>{paws=n}}
}
