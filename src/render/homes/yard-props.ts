import * as T from 'three'
import {isBarrel,type DecorKind} from '../../world/plaza/village-decor.ts'
import {isFlower} from '../../world/nature/flower-decor.ts'
import {flowerModel} from '../flowers/flower-models.ts'
import {barrelModel} from '../gifts/barrel-models.ts'
import {fireRing} from './fire-ring.ts'
import {atelierMesh,type Part} from '../atelier/atelier.ts'

function piece(name:Part){
 const {geometry,material}=atelierMesh(name)
 const mesh=new T.InstancedMesh(geometry,material,1)
 mesh.setMatrixAt(0,new T.Matrix4())
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
export function yardProp(kind:DecorKind){
 if(isBarrel(kind))return barrelModel(kind)
 if(isFlower(kind))return flowerModel(kind)
 const root=new T.Group()
 root.name='yard-'+kind
 root.add(kind==='brazier'?fireRing():piece(kind))
 if(kind==='mill'||kind==='light'){
  const joint=new T.Group(),name=kind==='mill'?'rotor':'pendant'
  joint.name='yard-'+name
  if(kind==='mill')joint.position.set(0,1.42,.583)
  else joint.position.set(.371,1.861,0)
  joint.add(piece(name))
  root.add(joint)
 }
 return root
}
export function turnYardProp(root:T.Group,t:number){
 const moving=root.children.at(-1)
 if(moving?.name==='yard-rotor')moving.rotation.z=.59-t*1.28+.075*Math.sin(t*2.21)
 if(moving?.name==='yard-pendant')moving.rotation.z=.083*Math.sin(t*2.65)
}
