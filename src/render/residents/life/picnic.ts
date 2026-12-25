import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
// A checked cloth on the lawn with a basket, sandwiches and two cups. One
// merged mesh, made the first time a picnic happens and unrolled as friends sit.
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.85})
function spread(){
 const parts:T.BufferGeometry[]=[]
 const add=(g:T.BufferGeometry,hex:number,x:number,y:number,z:number,turn=0)=>{
  g.rotateY(turn);g.translate(x,y,z)
  const c=new T.Color(hex),n=g.getAttribute('position').count,rgb=new Float32Array(n*3)
  for(let i=0;i<n;i++)c.toArray(rgb,i*3)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g)
 }
 // Gingham: overlapping stripes give three tones, the hem is plain cream.
 const cells=9,size=.31,half=cells*size/2
 add(new T.BoxGeometry(cells*size+.14,.018,cells*size+.14),0xfff6e2,0,.012,0)
 for(let i=0;i<cells;i++)for(let j=0;j<cells;j++){
  const tone=[0xfff6e2,0xf3a79a,0xdd6256][i%2+j%2]!
  if(tone!==0xfff6e2)add(new T.PlaneGeometry(size,size).rotateX(-Math.PI/2),tone,(i+.5)*size-half,.023,(j+.5)*size-half)
 }
 const basket=new T.LatheGeometry([[0,.03],[.2,.03],[.235,.06],[.27,.25],[.29,.27],[.27,.285],[.24,.27]].map(([r,y])=>new T.Vector2(r,y)),24)
 add(basket,0xc48a4c,0,0,-.62)
 for(const y of [.1,.16,.22])add(new T.TorusGeometry(.235+.13*(y-.05),.012,6,24).rotateX(Math.PI/2),0x9c6432,0,y,-.62)
 add(new T.TorusGeometry(.25,.018,8,24,Math.PI),0x9c6432,0,.27,-.62)
 add(new T.CylinderGeometry(.24,.24,.03,24),0xfff6e2,0,.262,-.62)
 // Plate of sandwiches between the friends, a cup for each.
 add(new T.LatheGeometry([[0,.03],[.17,.03],[.25,.055],[.24,.062],[.16,.04],[0,.04]].map(([r,y])=>new T.Vector2(r,y)),28),0xffffff,0,0,.12)
 for(const [x,z,a] of [[-.08,.08,.3],[.08,.11,-.5],[0,.2,1.4]] as const){
  const wedge=(h:number,hex:number,y:number)=>add(new T.CylinderGeometry(.095,.095,h,3),hex,x,y,z,a)
  wedge(.03,0xf4d9a4,.058);wedge(.014,0x7fbf56,.08);wedge(.014,0xe8604f,.093);wedge(.03,0xf4d9a4,.115)
 }
 for(const x of [-.42,.42]){
  add(new T.LatheGeometry([[0,.03],[.05,.03],[.07,.14],[.062,.14],[.045,.045],[0,.045]].map(([r,y])=>new T.Vector2(r,y)),18),0x74b9c9,x,0,.5)
  add(new T.CylinderGeometry(.062,.062,.006,18),0xb4682f,x,.122,.5)
 }
 const mesh=new T.Mesh(mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g)),paint)
 for(const g of parts)g.dispose()
 mesh.name='picnic';mesh.receiveShadow=true;mesh.castShadow=true
 return mesh
}
export function picnic(scene:T.Object3D,x:number,y:number,z:number){
 let cloth:T.Mesh|undefined,open=0
 return (on:boolean,dt:number)=>{
  if(!on&&!open)return
  if(!cloth){cloth=spread();cloth.position.set(x,y,z);scene.add(cloth)}
  open=Math.max(0,Math.min(1,open+(on?1:-1)*(dt<0||dt>1?1:dt*2.4)))
  cloth.visible=open>0
  const s=open*open*(3-2*open);cloth.scale.set(Math.max(.001,s),1,Math.max(.001,Math.min(1,s*1.3)))
 }
}
