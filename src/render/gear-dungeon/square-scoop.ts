import * as T from 'three'
import {box,batch,group,shape} from '../pets/toys.ts'
import {islandGear} from '../../world/gear-dungeon/gear.ts'
import type {Specialty} from '../../world/gear-dungeon/specialty-craft.ts'
export type ScoopShape='folded'|'spread'
const cylinder=new T.CylinderGeometry(.5,.5,1,8),cream=0xffebc1,wood=0xa78360
const halfWidth=(c:Specialty)=>.73+c.tier*.017
const foldAngle=(shape:ScoopShape)=>shape==='folded'?1.04:0
function rod(p:T.Group,c:number,a:T.Vector3,b:T.Vector3,w:number){
 const v=b.clone().sub(a),m=a.clone().lerp(b,.5),o=shape(p,cylinder,c,m.x,m.y,m.z,w,v.length(),w)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
export function squareScoopGrips(c:Specialty,state:ScoopShape){
 const r=halfWidth(c)+.19,theta=foldAngle(state)
 return [-1,1].map(sign=>[sign*r*Math.cos(theta),.57,-r*Math.sin(theta)] as const)
}
// Two independent hinged half-frames connected by a center seam. Animated pose
// is not production-connected; folded pose uses actual side rotation, not scaling.
export function squareScoop(parent:T.Object3D,c:Specialty,state:ScoopShape='spread'){
 if(c.kind!=='scoop-net')throw new RangeError('scoop only')
 const g=group(parent),{base,accent,glow}=islandGear[c.island],w=halfWidth(c),h=1.25,y0=.045
 const v=(x:number,y:number,z=0)=>new T.Vector3(x,y,z)
 for(const sign of [-1,1]){
  const panel=group(g);panel.rotation.y=sign*foldAngle(state)
  const edge=sign*w,outer=sign*(w+.19)
  rod(panel,accent,v(0,y0),v(edge,y0),.09);rod(panel,accent,v(0,y0+h),v(edge,y0+h),.09)
  rod(panel,accent,v(edge,y0),v(edge,y0+h),.09)
  // Short U-shaped, opposite-side handles mounted into the frame.
  for(const y of [.42,.72])rod(panel,base,v(edge,y),v(outer,y),.085)
  rod(panel,wood,v(outer,.42),v(outer,.72),.15)
  for(const y of [.46,.68])rod(panel,glow,v(outer,y-.018),v(outer,y+.018),.166)
  const pos=(u:number,t:number)=>v(edge*u,y0+h*t,.38*Math.sin(Math.PI*u)*Math.sin(Math.PI*t))
  // The crossed cord lattice follows a shallow pocket, open at the top.
  for(let i=0;i<=5;i++)for(let j=0;j<6;j++)rod(panel,cream,pos(i/5,j/6),pos(i/5,(j+1)/6),.019)
  for(let j=0;j<=6;j++)for(let i=0;i<5;i++)rod(panel,cream,pos(i/5,j/6),pos((i+1)/5,j/6),.019)
 }
 rod(g,base,v(0,y0),v(0,y0+h),.105)
 for(const y of [.21,1.12])box(g,glow,0,y,0,.18,.11,.16)
 batch(g,true)
 // Minimum model geometry is already 0; no hidden pivot adjustment.
 return g
}
