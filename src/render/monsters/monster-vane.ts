import * as T from 'three'
import type {Sculpture,Point} from './monster-sculpt.ts'

// Folded vane with a raised spine and a tapered, swept tip. The long edges
// follow the bend. Offset the crest so adjacent vanes catch different light.
export function vane(p:Sculpture,c:number,tip:number,from:Point,to:Point,w:number,bend=.05,up=false){
 const a=new T.Vector3(...from),b=new T.Vector3(...to),axis=b.clone().sub(a).normalize()
 const normal=up?new T.Vector3(0,1,0):new T.Vector3(0,0,1)
 const span=normal.clone().cross(axis).normalize()
 normal.crossVectors(axis,span)
 p.surface(6,7,(u,t)=>{
  const r=w*(.36+Math.sin(t*Math.PI)**.74)*(1-t**2)
  return a.clone().lerp(b,t).addScaledVector(span,(2*u-1)*r)
   .addScaledVector(normal,bend*Math.sin(t*Math.PI)+r*.44*(1-Math.abs(2*u-1)))
 },(u,t)=>t>.77?tip:u===.5?new T.Color(c).multiplyScalar(1.28).getHex():c)
}
