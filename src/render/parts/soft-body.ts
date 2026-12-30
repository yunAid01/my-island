import * as T from 'three'

// The body under every outfit. One smooth map of the space around the torso
// rounds the four corners, tucks the hem in and lets the shoulders fall. Cloth,
// collar and trim all pass through the same map, so layers keep their order.
const {smoothstep}=T.MathUtils
export const shoulderDrop=.05
export function softTorso(v:T.Vector3){
 const {x,y,z}=v,u=x/.43,w=z/.335,r=u*u+w*w
 const corner=r>1e-6?4*u*u*w*w/(r*r):0
 // Long skirts keep their own flare below the hip.
 const belly=.028*Math.exp(-(((y-.55)/.15)**2)),hem=.075*Math.exp(-(((y-.29)/.075)**2))*(1-smoothstep(Math.sqrt(r),1.06,1.2))
 const chest=.008*smoothstep(y,.66,.86),round=1-(z>0?.085*smoothstep(y,.34,.52):.085)*corner,full=1+belly-chest
 const fall=shoulderDrop*smoothstep(Math.abs(x),.12,.44)*smoothstep(y,.60,.84)
 // A knee comes forward under the hem, so only the sides are tucked in and the front hangs free.
 return v.set(x*round*(full-hem),y-fall,z*round*(full+(z>0?.27*hem:0)))
}
// The same for an arm, in sleeve units: one unit tall, half a unit in radius and
// x pointing away from the body. The top leans in and falls outward, so neck,
// shoulder and arm make one slope; the end narrows to the wrist.
export function softSleeve(v:T.Vector3,narrow=.17){
 const {x,y,z}=v,rise=Math.max(0,y+.14)/.64,cap=rise**1.3,end=1-narrow*smoothstep(-y,-.12,.5)
 return v.set(x*end*(1-.08*cap)-.32*cap,y-cap*(.10+.24*Math.max(-.2,x)),z*end*(1-.12*cap))
}
type Warp=(v:T.Vector3)=>T.Vector3
const p=new T.Vector3(),n=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3()
/** Bends a private geometry; normals follow the surface they belong to. */
export function bend(g:T.BufferGeometry,warp:Warp,into?:T.Matrix4){
 const pos=g.getAttribute('position'),normal=g.getAttribute('normal'),e=.004
 const back=into?.clone().invert(),turn=into&&new T.Matrix3().getNormalMatrix(into),undo=back&&new T.Matrix3().getNormalMatrix(back)
 for(let i=0;i<pos.count;i++){
  p.fromBufferAttribute(pos,i);if(into)p.applyMatrix4(into)
  if(normal){
   n.fromBufferAttribute(normal,i);if(turn)n.applyNormalMatrix(turn)
   a.set(Math.abs(n.y)<.9?0:1,Math.abs(n.y)<.9?1:0,0).cross(n).normalize();b.crossVectors(n,a)
   o.copy(p);warp(o)
   const du=warp(a.multiplyScalar(e).add(p)).sub(o),dv=warp(b.multiplyScalar(e).add(p)).sub(o)
   n.crossVectors(du,dv).normalize();if(undo)n.applyNormalMatrix(undo)
   normal.setXYZ(i,n.x,n.y,n.z)
  }
  warp(p);if(back)p.applyMatrix4(back)
  pos.setXYZ(i,p.x,p.y,p.z)
 }
 g.computeBoundingBox();g.computeBoundingSphere()
 return g
}
// The drafted shirt has one straight wall from hip to chest. Give it rows there
// so that it can curve. Every reading on a corner (print, tint) is carried over.
const around=20
const rounded=new Map<T.BufferGeometry,T.BufferGeometry>()
function curved(m:T.Mesh){
 const plain=m.geometry
 if(m.name!=='shirt'||!plain.index||plain.getAttribute('position').count!==around*7)return plain
 const known=rounded.get(plain);if(known)return known
 const from:[number,number][]=[],index:number[]=[]
 for(let i=0;i<7;i++)for(const t of i===2?[0,.25,.5,.75]:[0])for(let j=0;j<around;j++)from.push([i*around+j,t])
 const last=from.length-around,g=new T.BufferGeometry()
 for(let i=0;i<last;i++){const next=i%around===around-1?i+1-around:i+1;index.push(i,next,i+around,next,next+around,i+around)}
 for(let j=1;j<around-1;j++)index.push(0,j+1,j,last,last+j,last+j+1)
 for(const [name,old] of Object.entries(plain.attributes))if(name!=='normal'){
  const size=old.itemSize,next=new T.Float32BufferAttribute(from.length*size,size)
  from.forEach(([k,t],i)=>{for(let c=0;c<size;c++)next.setComponent(i,c,old.getComponent(k,c)*(1-t)+(t?old.getComponent(k+around,c)*t:0))})
  g.setAttribute(name,next)
 }
 g.setIndex(index);g.computeVertexNormals();rounded.set(plain,g);return g
}
/** For a cut that is about to be sewn: same pieces, with rows to curve on. */
export function curveShirts(root:T.Object3D){root.traverse(m=>{if(m instanceof T.Mesh)m.geometry=curved(m)})}

const torsos=new Map<string,T.BufferGeometry>()
/** Rounds clothes that hang on the body as separate meshes. */
export function softClothes(...pieces:T.Object3D[]){
 for(const m of pieces)if(m instanceof T.Mesh){
  m.updateMatrix()
  const key=m.geometry.uuid+m.matrix.elements.map(v=>v.toFixed(4)).join()
  let g=torsos.get(key)
  if(!g){g=bend(curved(m).clone(),softTorso,m.matrix);torsos.set(key,g)}
  m.geometry=g
 }
}
const sleeves=new Map<string,T.BufferGeometry>()
// Remembered by geometry, because batching an arm makes new meshes of it.
const forms=new WeakMap<T.BufferGeometry,{plain:T.BufferGeometry,side:number}>()
/** The plain sleeve of the arm on one side (-1 or 1). */
export function softArm<M extends T.Mesh>(m:M,side:number){
 forms.set(m.geometry,{plain:m.geometry,side})
 return bareArm(m,false)
}
/** A bare arm thins out into the wrist of the hand; a sleeve keeps its opening. */
export function bareArm<M extends T.Mesh>(m:M,bare:boolean){
 const form=forms.get(m.geometry);if(!form)return m
 const {plain,side}=form,key=side+(bare?'bare':'')+plain.uuid
 let g=sleeves.get(key)
 if(!g){g=bend(plain.clone(),v=>{v.x*=side;softSleeve(v,bare?.44:.17);v.x*=side;return v});g.name='soft-sleeve';sleeves.set(key,g);forms.set(g,form)}
 m.geometry=g;return m
}
