import * as T from 'three'
import {charms,isCharm,type CharmId} from '../../world/pets/pet-shop.ts'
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
const eye=new T.Raycaster(),from=new T.Vector3(),ahead=new T.Vector3()
const bodyOf=(root:T.Object3D)=>(root.getObjectByName('dragon-flight')??root.getObjectByName('pet-step'))?.children[0]
// Hang the charm on whatever is in front of the chest: bare fur, a coat or a scarf.
export function seatCharm(root:T.Object3D){
 const cache=badges.get(root),body=bodyOf(root)
 if(!body||![...cache?.values()??[]].some(g=>g.visible))return
 body.updateWorldMatrix(true,true)
 eye.set(body.localToWorld(from.set(0,.12,3)),ahead.set(0,0,-1).transformDirection(body.matrixWorld))
 const charms=new Set(cache!.values()),hit=eye.intersectObjects(body.children.filter(o=>!charms.has(o as T.Group)&&o.visible),true)[0]
 const z=hit?body.worldToLocal(hit.point).z+.03:.365
 for(const g of charms)g.position.set(0,.12,z)
}
export function showPetCharm(root:T.Object3D,id:unknown){
 const cache=badges.get(root)??new Map<CharmId,T.Group>(),before=[...cache].find(([,g])=>g.visible)?.[0]
 if(before===id||before===undefined&&!isCharm(id))return
 for(const [key,g] of cache)g.visible=key===id
 if(!isCharm(id))return
 if(!cache.has(id)){
  const body=bodyOf(root);if(!body)return
  const g=charmSample(body,id);g.name='pet-charm';cache.set(id,g);badges.set(root,cache)
 }
 seatCharm(root)
}
