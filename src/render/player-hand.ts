import * as T from 'three'
import {tailored} from './tailoring.ts'

// Sculpted mitten-like hands: one continuous skin surface, a short integrated
// thumb, softly grouped curled fingers and a narrower rounded wrist.
// The centre remains the existing hand/tool socket; no arm pose is retimed.
type Ring=readonly [y:number,width:number,back:number,front:number,thumb:number]
const profiles:readonly Ring[]=[
 [-.48,.16,-.15,.23,0],[-.425,.32,-.29,.36,0],[-.33,.415,-.4,.44,0],
 [-.19,.48,-.44,.46,.035],[-.09,.49,-.438,.45,.12],
 [.0,.48,-.434,.435,.21],[.075,.465,-.428,.414,.25],[.15,.442,-.408,.386,.242],
 [.24,.4,-.365,.34,.17],
 [.37,.31,-.28,.30,.055],[.46,.16,-.145,.16,0]
]
const cache=new Map<number,T.BufferGeometry>()
export function playerHandForm(side:number){
 const sign=side<0?-1:1,known=cache.get(sign)
 if(known)return known
 const n=20,mirror=-sign,positions:number[]=[0,-.523,.02],indices:number[]=[]
 for(const [y,w,back,front,thumb] of profiles)for(let j=0;j<n;j++){
  const angle=j*Math.PI*2/n,c=Math.cos(angle),s=Math.sin(angle)
  const gap=Math.atan2(Math.sin(angle-.48),Math.cos(angle-.48))
  // Broad thumb root blending into the upper inner side of the palm, not
  // a separate floating sphere. Keep the taper just below the cuff.
  const bump=thumb*Math.exp(-((gap/.57)**2))
  const x=w*c+bump*.91
  const depth=(front-back)/2
  // Shallow finger-pad grooves are shape, not separate digits or dark
  // painted stripes. The far tips still read as one miniature clenched hand.
  const finger=Math.max(0,1-Math.abs(y+.33)/.17)*Math.max(0,s)**3
  const groove=.03*finger*(.5+.5*Math.cos(x/w*3*Math.PI))
  const tip=y<-.3?.018*c*Math.max(0,1-Math.abs(y+.43)/.14):0
  positions.push(mirror*x,y+tip,(front+back)/2+depth*s+bump*.53-groove)
 }
 const top=positions.length/3
 positions.push(0,.50,0)
 for(let k=0;k<profiles.length;k++)for(let j=0;j<n;j++){
  const a=1+k*n+j,b=1+k*n+(j+1)%n
  if(!k)indices.push(0,a,b)
  if(k<profiles.length-1)indices.push(a,a+n,b,b,a+n,b+n)
  else indices.push(top,b,a)
 }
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
