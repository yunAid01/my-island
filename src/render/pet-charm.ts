import * as T from 'three'
import {charms,isCharm,type CharmId} from '../world/pet-shop.ts'
import {group,shape,box,batch} from './toys.ts'
const gem=new T.OctahedronGeometry(.115),disc=new T.CylinderGeometry(.105,.105,.045,12),ring=new T.TorusGeometry(.04,.012,6,16)
const badges=new WeakMap<T.Object3D,Map<CharmId,T.Group>>()
export function charmSample(parent:T.Object3D,id:CharmId){
 const g=group(parent),c=charms[id].color
 shape(g,ring,0xc38e3f,0,.14,0)
 if(id===47){
  for(const side of [-1,1])box(g,c,side*.085,0,0,.16,.125,.065).rotation.z=side*.26
  shape(g,disc,0xf7d58a,0,0,.04,.55,.8,.55).rotation.x=Math.PI/2
 }else if(id===48){
  shape(g,disc,0xc38e3f,0,0,0,1.2,1.1,1.2).rotation.x=Math.PI/2
  shape(g,gem,c,0,0,.035,.77,.82,.48)
 }else shape(g,gem,c,0,0,.02,1,.94,.67)
 batch(g);return g
}
export function showPetCharm(root:T.Object3D,id:unknown){
 let cache=badges.get(root)
 for(const [key,entry] of cache??[])entry.visible=key===id
 if(!isCharm(id)||cache?.has(id))return
 const rig=root.getObjectByName('dragon-flight')??root.getObjectByName('pet-step')
 const body=rig?.children[0]
 if(!body)return
 const g=charmSample(body,id);g.name='pet-charm'
 g.position.set(0,.12,root.getObjectByName('dragon-flight')?.name ? .395:.365)
 if(!cache){cache=new Map();badges.set(root,cache)}
 cache.set(id,g)
}
