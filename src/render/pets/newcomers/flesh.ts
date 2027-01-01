import type * as T from 'three'
import {sculpt} from '../../parts/soft-form.ts'
import {armPieces,bodyPieces,eyePieces,footPieces,headPieces,shapes,tailPieces,type Newcomer} from './shapes.ts'

// Sculpted once per kind and shared by every one of them on the island.
const tailor=(id:Newcomer)=>({
 head:sculpt(headPieces(id,false)),eyes:eyePieces(id).length?sculpt(eyePieces(id)):undefined,eyeY:shapes[id].eyeY,
 body:sculpt(bodyPieces(id)),tail:sculpt(tailPieces(id)),arm:sculpt(armPieces(id)),foot:sculpt(footPieces(id))
})
export type Flesh=ReturnType<typeof tailor>
const kinds=new Map<Newcomer,Flesh>(),tucked=new Map<Newcomer,T.BufferGeometry>()
export function flesh(id:Newcomer){
 let parts=kinds.get(id)
 if(!parts)kinds.set(id,parts=tailor(id))
 return parts
}
export function tuckedHead(id:Newcomer){
 let head=tucked.get(id)
 if(!head)tucked.set(id,head=sculpt(headPieces(id,true)))
 return head
}
