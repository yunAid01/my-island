import * as T from 'three'
import {kindOf} from '../../world/build/kinds.ts'
import {yardProp} from '../yard-props.ts'
import {contactShade} from '../daylight.ts'
import {livePhoto,propPhoto} from '../prop-photo.ts'
import {castleFooting,castlePiece} from './castle.ts'
import {lowPiece} from './fences.ts'

// One model for each kind, shared by the island, the hand and the shelf.
const models=new Map<number,T.Group>()
export function pieceModel(code:number){
 const ready=models.get(code)
 if(ready)return ready
 const root=new T.Group(),kind=kindOf(code)!
 if(kind.prop){root.add(yardProp(kind.prop));contactShade(root,1.98)()}
 else{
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
 return kind.prop?propPhoto(kind.prop):livePhoto('build-'+code,()=>{const g=new T.Group();g.add((castlePiece(code)??lowPiece(code)!));return g})
}
