import * as T from 'three'
import {box,shape,group,batch} from '../pets/toys.ts'
import {icon} from './motifs.ts'
import {islandGear} from '../../world/gear-dungeon/gear.ts'
import {nativeToolEffects} from '../../world/gear-dungeon/native-tools.ts'
import {nativeEquippedSpecialty} from '../../app/local-specialty.ts'
import type {Specialty,Weather} from '../../world/gear-dungeon/specialty-craft.ts'
import type {Region} from '../../world/land/terrain.ts'
const disk=new T.CylinderGeometry(.5,.5,1,20),gem=new T.OctahedronGeometry(1)
// Mount flush against the currently visible native garment, using its real mesh.
// A missing garment hides the badge instead of leaving it floating in space.
export function fitWearable(body:T.Object3D,badge:T.Object3D){
 const coats=body.children.filter(o=>o.visible&&(o.name==='home-outfit'||o.name==='boutique-coat'||o.name.startsWith('play-shirt-')||typeof o.userData.sleeve==='number'))
 body.updateWorldMatrix(true,true)
 const start=body.localToWorld(new T.Vector3(badge.position.x,badge.position.y,2)),end=body.localToWorld(new T.Vector3(badge.position.x,badge.position.y,-1))
 const ray=new T.Raycaster(start,end.clone().sub(start).normalize(),0,start.distanceTo(end)),hit=ray.intersectObjects(coats,true)[0]
 badge.visible=!!hit
 if(!hit)return undefined
 const front=body.worldToLocal(hit.point.clone()).z
 badge.position.z=front+.020
 return front
}
export function wearableBadge(body:T.Object3D,c:Specialty){
 const root=group(body,0,.735,.423);root.name='island-specialty-wearable'
 const {base,accent,glow}=islandGear[c.island]
 const bezel=shape(root,disk,base,0,0,0,.224,.052,.224);bezel.rotation.x=Math.PI/2
 const face=shape(root,disk,accent,0,0,.034,.196,.026,.196);face.rotation.x=Math.PI/2
 icon(root,c.island,0,0,.055,.072+.004*c.tier)
 // Small stitched collar strip and two attached rank beads, not a loose hovering model.
 box(root,base,-.136,.018,-.014,.067,.102,.055);box(root,base,.136,.018,-.014,.067,.102,.055)
 for(let i=0;i<Math.min(3,Math.floor(c.tier/3));i++)shape(root,gem,glow,(i-(Math.min(3,Math.floor(c.tier/3))-1)/2)*.058,-.117,.031,.023,.029,.018)
 batch(root)
 const material=new T.MeshStandardMaterial({color:glow,emissive:glow,emissiveIntensity:0,roughness:.4})
 const light=new T.Mesh(gem,material);light.position.set(0,.061,.102);light.scale.setScalar(.019);root.add(light);light.name='island-wearable-spark'
 fitWearable(body,root)
 return {root,light,dispose(){root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});material.dispose();root.removeFromParent()}}
}
const records=new WeakMap<T.Object3D,{key:string,gear?:Specialty,draw?:ReturnType<typeof wearableBadge>,checked:number,x:number,z:number}>()
export function syncNativeWearable(actor:T.Object3D,seat:number,t:number,local:boolean,region:Region,weather:Weather,hour:number){
 let r=records.get(actor)
 if(!r){r={key:'',checked:-Infinity,x:actor.position.x,z:actor.position.z};records.set(actor,r)}
 if(!local){r.draw?.dispose();r.draw=undefined;r.key='';r.gear=undefined;r.checked=-Infinity;return}
 const moving=Math.hypot(actor.position.x-r.x,actor.position.z-r.z)>.001;r.x=actor.position.x;r.z=actor.position.z
 if(t<r.checked||t-r.checked>.35){r.checked=t;const c=nativeEquippedSpecialty(seat,'clothes',true),key=c?c.island+':'+c.tier:''
  if(key!==r.key){r.draw?.dispose();r.draw=undefined;r.key=key;r.gear=c;const body=actor.getObjectByName('portrait-body');if(c&&body)r.draw=wearableBadge(body,c)}
  if(r.draw?.root.parent)fitWearable(r.draw.root.parent,r.draw.root)
 }
 if(r.draw){const amount=nativeToolEffects(r.gear,{region,weather,hour}).walkGlow;const intensity=moving?amount*(.34+.28*Math.sin(t*9)):.10*amount;r.draw.light.material.emissiveIntensity=Math.max(0,intensity);r.draw.light.scale.setScalar(.019+.018*Math.max(0,intensity))}
}
