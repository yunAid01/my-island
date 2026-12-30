import * as T from 'three'
const {sin,cos}=Math
// Weathered boulders: one lumpy, settled form instead of a twelve-sided die.
let weathered:T.BufferGeometry|undefined
export function boulderGeometry(){
 if(weathered)return weathered
 const g=new T.SphereGeometry(1,14,9),p=g.attributes.position!,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const flat=Math.round(v.x*2.1)*.09+Math.round(v.z*2.3+v.y)*.07
  v.multiplyScalar(.93+.1*sin(v.x*3.1+v.y*2)+.08*cos(v.z*3.7-v.x)+.25*flat*flat)
  if(v.y>.62)v.y=.62+(v.y-.62)*.35
  p.setXYZ(i,v.x,v.y,v.z)
 }
 // The seam of the sphere shares one normal, so no line runs down the back.
 g.computeVertexNormals()
 const n=g.attributes.normal!
 for(let j=0;j<=9;j++){
  const a=j*15,b=a+14
  v.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize()
  n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)
 }
 return weathered=g
}
