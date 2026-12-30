import type * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {folkFor} from './folk-spec.ts'
export {folkFor} from './folk-spec.ts'
import {faceMaterial} from './folk-materials.ts'
import {fireHook} from './folk-body.ts'
import {folkRig} from './folk-rig.ts'
import {headwear} from './folk-headwear.ts'
import {sandForestProp} from '../land/sand-forest-prop.ts'

export function islandFolk(model:T.Group,id:Region,index:number){
 const s=folkFor(id,index)
 if(!s)return undefined
 model.name='folk-'+id+'-'+index
 model.userData.folk=s.name
 const face=(blink:boolean,talk:boolean)=>faceMaterial(s.face,blink,talk)
 return folkRig(model,s,(index+1)*(id==='lava'?1.37:2.11),{open:face(false,false),shut:face(true,false),talk:face(false,true)},(head,body,hand)=>{
  headwear(head,body,s)
  if(s.pose==='hook')fireHook(body)
  return sandForestProp(s.face,body,hand)
 })
}
