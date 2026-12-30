import * as T from 'three'
import {tailored} from '../wardrobe/tailoring.ts'

// A single closed surface for both palm and thumb. The lower seam follows
// the curl of the fingertips and the upper end is a wrist that runs on into the
// sleeve. Keep both mirrored forms at the tool origin.
const profiles=[
 [-.505,.37,.064,.035],[-.46,.412,.21,.038],[-.335,.465,.36,.033],
 [-.16,.482,.414,.015],[.058,.463,.409,0],[.275,.405,.359,-.008],
 [.42,.31,.29,0],[.62,.27,.255,0],[.677,.15,.14,0]
] as const
const cache=new Map<number,T.BufferGeometry>()
export function playerHandForm(side:number){
 const sign=side<0?-1:1,known=cache.get(sign)
 if(known)return known
 const n=20,mirror=-sign,positions:number[]=[],indices:number[]=[]
 const vertex=(x:number,y:number,z:number)=>positions.push(mirror*x,y,z)/3-1
 const patch=(a:number,b:number,c:number,d:number)=>indices.push(a,b,c,a,c,d)
 for(const [i,[y,w,d,z]] of profiles.entries())for(let j=0;j<n;j++){
  // Leave a window in the thenar pad. Its perimeter becomes the thumb root.
  if(i===4&&j>0&&j<4)continue
  const angle=j*Math.PI*2/n,c=Math.cos(angle),s=Math.sin(angle)
  const valley=(j%10===4||j%10===6)?1:0
  const curl=Math.max(0,1-i/3)
  vertex(w*c,y+curl*(.134*c**8+.055*valley-.013*(1-c*c)),z+s*(d-.061*valley*curl))
 }
 const at=(i:number,j:number)=>i*n+j-(i>4||i===4&&j>=4?3:0)
 for(let i=0;i<profiles.length-1;i++)for(let j=0;j<n;j++){
  if((i===3||i===4)&&j<4)continue
  const k=(j+1)%n
  patch(at(i,j),at(i+1,j),at(i+1,k),at(i,k))
 }
 for(let j=1;j<9;j++)patch(j,j+1,n-j-1,n-j)
 indices.push(0,1,19,9,10,11)
 const top=vertex(0,.6875,0),last=profiles.length-1
 for(let j=0;j<n;j++)indices.push(top,at(last,(j+1)%n),at(last,j))
 // Roll the thumb forward and round its tip. The web stays recessed below
 // the thumb so the silhouette reads even with a fishing rod in the palm.
 let rim=[0,1,2,3,4].map(j=>at(5,j)).concat(at(4,4),[4,3,2,1,0].map(j=>at(3,j)),at(4,0))
 for(const [x,y,z,h,r] of [[.412,.051,.256,.222,.215],[.529,.032,.322,.194,.179],
  [.626,.023,.369,.155,.146],[.685,.02,.397,.099,.091]] as const){
  const ring=rim.map((_,j)=>{
   const a=(j-2)*Math.PI/6,v=r*Math.sin(a)
   return vertex(x-.51*v,y+h*Math.cos(a),z+.86*v)
  })
  rim.forEach((a,j)=>{const k=(j+1)%rim.length;patch(a,rim[k]!,ring[k]!,ring[j]!)})
  rim=ring
 }
 const tip=vertex(.722,.019,.417)
 rim.forEach((a,j)=>indices.push(a,rim[(j+1)%rim.length]!,tip))
 if(mirror<0)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2]!,indices[i+1]!]
 const g=new T.BufferGeometry()
 g.name='player-hand-'+(side<0?'right':'left')
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 cache.set(sign,g)
 return g
}

export function playerHand(parent:T.Object3D,side:number,skin:number,x:number,y:number,z:number,w:number,h:number,d:number){
 // Preserve the actual tailored skin material and original mesh/socket name.
 const hand=tailored(parent,'mitt',skin,x,y,z,w,h,d)
 hand.geometry=playerHandForm(side)
 return hand
}
