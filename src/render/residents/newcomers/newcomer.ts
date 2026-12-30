import type * as T from 'three'
import {folkRig} from '../../people/folk-rig.ts'
import {newFace} from './face.ts'
import {kit,type Newcomer} from './kit.ts'

export function newcomer(model:T.Group,person:Newcomer,seed:number){
 model.userData.folk=person.name
 const {release,...face}=newFace(person.face)
 const perform=folkRig(model,person.build,seed,face,(head,body,hand)=>{
  const k=kit(head,body,hand)
  person.wear(k);k.finish()
  return k.held()
 })
 return {perform,release}
}
