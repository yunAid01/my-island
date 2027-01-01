import {Vector3} from 'three'
import {petForms} from './pet-forms.ts'
import type {Kind} from '../people/portrait.ts'
import {isNewcomer,type DressId} from '../../world/pets/pet-looks.ts'

const pets:Partial<Record<DressId,Kind>>={boksul:'pajamas',park:'pajamas',tiger:'tiger',curl:'curl',wawa:'wawa'}
const cache=new Map<Kind,Vector3>()
const size=(kind:Kind)=>{
 const mesh=petForms[kind]
 mesh.computeBoundingBox()
 return mesh.boundingBox!.getSize(new Vector3())
}
// The sewn patterns share one canonical pup, but its differently sculpted
// friends need independent width, height and depth (not a single bigger hat).
export function pupHeadFit(kind:Kind){
 let fit=cache.get(kind)
 if(!fit){fit=size(kind).divide(size('pajamas'));cache.set(kind,fit)}
 return fit
}
export const petHeadFit=(id:DressId)=>pets[id]?pupHeadFit(pets[id]!):id!=='siru'&&isNewcomer(id)?new Vector3(id==='nyang'?1.1:1.05,1,1.01):new Vector3(1,1,1)
export function pupBodyFit(kind:Kind){
 return new Vector3(kind==='tiger'?1.08:kind==='wawa'?.88:1,kind==='curl'?.95:1,kind==='wawa'?.92:1)
}
