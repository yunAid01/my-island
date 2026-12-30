import * as T from 'three'
import {group} from '../../pets/toys.ts'
import {yard,type V} from '../../boats/boat-form.ts'

type Motion=(amount:number,t:number,dt:number)=>void
export type Yard=ReturnType<typeof yard>
export type Build=(model:T.Group,color:number)=>Motion
export const navy=0x33475c,steel=0xd5dcdc,cream=0xfff3da,oak=0xc08a52,walnut=0x7a4a30,rubber=0x3a3f47,gold=0xe9b04a,red=0xd9583f,teal=0x4d9ca3
export const still:Motion=()=>{}
// Everything that stands still is one mesh; only what moves is separate.
export function piece(model:T.Group,name:string,draw:(y:Yard)=>void,at:V=[0,0,0],roughness=.7){
 const g=group(model,...at),y=yard();g.name=name
 draw(y);y.launch(g,roughness)
 return g
}
export const glows=(g:T.Group,color:number)=>{const m=(g.children[0] as T.Mesh).material as T.MeshStandardMaterial;m.emissive.setHex(color);m.emissiveIntensity=0;return m}
export const cushion=(y:Yard,c:number,at:V,size:V,turn:V=[0,0,0])=>{
 y.slab(c,at,size,Math.min(...size)*.42,turn)
}
