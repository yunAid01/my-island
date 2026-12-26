import * as T from 'three'
import {homeBoot} from './home-proportions.ts'

// Home-island humans use the player's broad, low silhouette. Keep the
// contacting surface at y=0 and let the existing planted-foot rig move it.
export const homeFootWidth=.18,homeAnkle=.168
export function sturdyShoes(pair:readonly {leg?:T.Group,sole:T.Object3D}[]){
 for(const {leg,sole} of pair){
  if(leg){leg.scale.x=1.25;leg.scale.z=1.24}
  if(sole instanceof T.Mesh){
   sole.geometry.computeBoundingBox()
   const b=sole.geometry.boundingBox!.getSize(new T.Vector3())
   sole.scale.set(homeBoot.width/b.x,homeBoot.height/b.y,homeBoot.depth/b.z)
  }
 }
}
