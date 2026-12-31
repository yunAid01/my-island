import * as T from 'three'
import {kindOf} from '../../world/build/kinds.ts'
import {yardProp} from '../homes/yard-props.ts'
import {contactShade} from '../sky/daylight.ts'
import {livePhoto,propPhoto} from '../icons/prop-photo.ts'
import {workModel,workPicture} from './works/index.ts'
import {castleFooting,castlePiece} from './castle.ts'
import {lowPiece} from './fences.ts'
import {petCottage} from '../pet-home/house.ts'

// One model for each kind, shared by the island, the hand and the shelf.
const models=new Map<number,T.Group>()
export function pieceModel(code:number){
 const ready=models.get(code)
 if(ready)return ready
 const root=new T.Group(),kind=kindOf(code)!
 if(kind.pet)petCottage(root)
 else if(kind.prop){root.add(yardProp(kind.prop));contactShade(root,1.98)()}
 else if(kind.work!==undefined){
  root.add(workModel(code))
  root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=!(o.material as T.Material).transparent})
 }else{
  const mesh=castlePiece(code)??lowPiece(code)!
  mesh.castShadow=!kind.flat;mesh.receiveShadow=true
  root.add(mesh)
  const footing=castleFooting(code)
  if(footing){footing.receiveShadow=true;root.add(footing)}
 }
 root.updateMatrixWorld(true)
 models.set(code,root)
 return root
}
export const piecePhoto=(code:number)=>{
 const kind=kindOf(code)!
 if(kind.pet)return livePhoto('build-'+code,()=>{const g=new T.Group();petCottage(g).root.scale.setScalar(.5);return g})
 return kind.prop?propPhoto(kind.prop):kind.work!==undefined?livePhoto('build-'+code,()=>{const g=new T.Group(),m=workPicture(code);m.scale.setScalar(kind.tall?.16:.4);if(kind.wet)m.rotation.set(.55,.5,0);g.add(m);return g}):livePhoto('build-'+code,()=>{const g=new T.Group();g.add((castlePiece(code)??lowPiece(code)!));return g})
}
