import * as T from 'three'
import {rise} from '../../world/harbor/harbor.ts'
import {spanFor} from '../../world/land/scale.ts'
import {box,group,shape} from '../pets/toys.ts'
import {litGlass} from '../parts/window-glow.ts'

import {metres,cut,cos,sin,PI,tau,hash} from '../parts/monument-kit.ts'

type Ground=(x:number,z:number)=>number
const stairs=35,stairTop=(i:number)=>(.13*i-1.4)*rise+.05
/** The first tread from which no tread is swallowed by the roots' hills again. Ground in metres from the trunk's foot. */
export function firstTread(ground:Ground){
 for(let i=stairs-1;i>=0;i--)for(const r of [17.6,21,25])for(const d of [-.13,0,.13])
  if(ground(r*cos(-i*.29+d),r*sin(-i*.29+d))>stairTop(i)-.1)return i+1
 return 0
}
// A broad stair winds round the trunk on brackets, with a rope along its edge.
export function trunkStair(parent:T.Object3D,y:number,ground:Ground){
 const g=metres(parent,'squirrel',0,y,0),plank=cut(),count=stairs
 const post=(i:number)=>{const a=-i*.29;return new T.Vector3(24.6*cos(a),(.13*i-1.4)*rise+.25,24.6*sin(a))}
 for(let i=firstTread(ground);i<count;i++){
  const step=group(g,0,(.13*i-1.4)*rise,0)
  step.rotation.y=i*.29
  for(let k=0;k<3;k++)shape(step,plank,[0xe0a566,0xd3945a,0xeab677][(i+k)%3]!,21.3,-.16,(k-1)*2.5,7.4,.42,2.42)
  const arm=box(step,0x7a4630,20.4,-1.05,0,5.4,.5,.75);arm.rotation.z=.32
  box(step,0x7a4630,24.6,.72,0,.3,1.5,.3);box(step,0xf0c070,24.6,1.5,0,.4,.16,.4)
  if(i%3===0){box(step,0x7a4630,24.6,1.72,0,.1,.4,.1);litGlass(box(step,0xffe49a,24.6,2.06,0,.42,.5,.42),0xffe49a,.2,1.5);box(step,0x7a4630,24.6,2.38,0,.56,.14,.56)}
  if(i===count-1)continue
  const a=post(i),b=post(i+1)
  a.y+=1.05;b.y+=1.05
  for(let k=0;k<4;k++){
   const p=a.clone().lerp(b,k/4),q=a.clone().lerp(b,(k+1)/4),sag=(t:number)=>-.42*Math.sin(PI*t)
   p.y+=sag(k/4);q.y+=sag((k+1)/4)
   const rope=box(g,0xe8cf9c,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,.11,.11,p.distanceTo(q)+.05)
   rope.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q.sub(p).normalize())
  }
 }
}

// The great trunk: buttress roots flare into the ground and flutes run upwards.
export function ancientTrunk(parent:T.Object3D,radius:number,low:number,high:number){
 const g=metres(parent,'squirrel',0,0,0),r=radius*spanFor('squirrel'),rows=26,cols=72
 const pos:number[]=[],tint:number[]=[],index:number[]=[],bark=new T.Color(0x6f3c28),lit=new T.Color(0xb06a41),moss=new T.Color(0x8a8f3e),c=new T.Color()
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const t=j/rows,a=(i%cols)*tau/cols,y=(low+(high-low)*t)*rise
  const flare=Math.exp(-Math.max(0,y)*.42),root=cos(a*7+.5*sin(a*2))
  const flute=.5+.5*cos(a*21+1.6*sin(y*.23+a*3)+y*.09)
  const d=r*(1-.2*t)*(.93+flare*(.02+.1*Math.max(0,root)))+.42*(flute-.5)
  pos.push(d*cos(a),y,d*sin(a))
  c.copy(bark).lerp(lit,flute**1.6*.85).lerp(moss,flare*.45*Math.max(0,cos(a*3+1)))
  c.multiplyScalar(.92+.12*hash(i%cols,j));tint.push(c.r,c.g,c.b)
  if(i<cols&&j<rows){const k=j*(cols+1)+i;index.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(index);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}))
 mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);g.userData.skin=true
 return g
}
