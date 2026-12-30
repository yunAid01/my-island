import * as T from 'three'
import {ores} from '../../world/forge/mine.ts'
import type {Joiner} from '../parts/house-kit.ts'

// Triangulated irregular growth rings: crisp facets on mineral cleavage planes.
// The same silhouette reads on the floor, in the bag and inside a vein.
function faceted(n:number,rings:readonly (readonly [number,number])[],phase:number,jitter:number){
 const points:number[]=[],faces:number[]=[]
 for(let j=0;j<rings.length;j++){
  const [y,r]=rings[j]!
  for(let i=0;i<n;i++){
   const a=(i+j*.11)*Math.PI*2/n+phase,k=1+jitter*Math.sin(i*2.8+phase+j*.7)
   points.push(r*k*Math.cos(a),y+jitter*r*.19*Math.cos(i*3.7+j),r*k*Math.sin(a))
   if(j){const p=(j-1)*n+i,q=(j-1)*n+(i+1)%n;faces.push(p,p+n,q,q,p+n,q+n)}
  }
 }
 for(let i=1;i<n-1;i++){faces.push(0,i,(i+1));const a=(rings.length-1)*n;faces.push(a,a+i+1,a+i)}
 const indexed=new T.BufferGeometry();indexed.setAttribute('position',new T.Float32BufferAttribute(points,3));indexed.setIndex(faces)
 const g=indexed.toNonIndexed();indexed.dispose();g.computeVertexNormals();return g
}
const rock=(k:Joiner,x:number,y:number,z:number,s:number,c:number,phase:number,flat=.82)=>{
 const g=faceted(6,[[0,.074*s],[.065*s*flat,.15*s],[.14*s*flat,.13*s],[.2*s*flat,.065*s]],phase,.23)
 k.put(g,c,x,y,z,undefined,.035,(_,n)=>.82+.19*Math.max(0,n.y)+.14*Math.abs(n.x));g.dispose()
}
const crystal=(k:Joiner,x:number,y:number,z:number,s:number,c:number,lean:number,phase:number)=>{
 const g=faceted(6,[[0,.065*s],[.08*s,.095*s],[.29*s,.083*s],[.355*s,.005*s]],phase,.045)
 k.put(g,c,x,y,z,{rz:lean},.015,(_,n)=>.62+.51*Math.max(0,n.y)+.28*Math.abs(n.x));g.dispose()
}
export function mineralPiece(k:Joiner,i:number,x:number,y:number,z:number,s=1){
 const ore=ores[i]
 if(!ore)throw new RangeError('Unknown ore visual')
 if(i===0){
  rock(k,x,y,z,s,0xa8a2ad,.2);rock(k,x-.11*s,y,z+.035*s,.68*s,0x908b91,1.5);return
 }
 if(i===1){
  // Coal is a flat fractured seam rather than a shiny round gem.
  rock(k,x,y,z,s,0x333139,.5,.61)
  rock(k,x+.035*s,y+.08*s,z+.01*s,.83*s,0x4c4951,2.1,.48)
  rock(k,x-.08*s,y+.13*s,z+.035*s,.54*s,0x29272e,1.1,.44);return
 }
 if(i===2||i===3){
  // Host ore has dark oxide or quartz colour, with a connected mineral seam.
  const host=i===2?0x78605c:0x9e9582,gem=i===2?0x9fa6ae:0xf1bf49
  rock(k,x,y,z,s,host,.32)
  for(let j=0;j<(i===3?3:4);j++){
   const a=j*1.7+1,sc=(i===3?.67-j*.09:.51-j*.045)*s
   rock(k,x+.086*s*Math.cos(a),y+(.095+j*.007)*s,z+.087*s*Math.sin(a),sc,gem,a,i===3?.96:.58)
  }
  return
 }
 if(i===4){
  crystal(k,x,y,z,s,0xa877dc,.03,.2)
  crystal(k,x-.085*s,y,z+.055*s,.66*s,0xb69be7,.46,.7)
  crystal(k,x+.077*s,y,z+.035*s,.74*s,0x7948ad,-.42,1.2);return
 }
 // Ruby retains the old rare ore ID and has an eight-sided cut, not a purple crystal.
 const g=faceted(8,[[0,.012*s],[.09*s,.11*s],[.15*s,.155*s],[.21*s,.10*s]],.17,.015)
 k.put(g,0xe0395a,x,y,z,{rx:.18,rz:.15},0,(_,n)=>.63+.61*Math.max(0,n.y)+.2*Math.abs(n.x));g.dispose()
}
// Non-collectible scenery: icy clear octahedral crystals, not a new ore/save ID.
export function clearCrystalCluster(k:Joiner,x:number,y:number,z:number,s:number){
 for(let j=0;j<3;j++){
  const a=j*2.4,r=j*.09*s,g=faceted(4,[[0,.015*s],[.16*s,.12*s],[.34*s,.025*s]],a,.025)
  k.put(g,j%2?0xdceeff:0xa5d4e6,x+r*Math.cos(a),y,z+r*Math.sin(a),{rz:.18*Math.sin(a)},.01,(_,n)=>.82+.37*Math.max(0,n.y)+.17*Math.abs(n.x));g.dispose()
 }
}
