import * as T from 'three'
import {group} from '../pets/toys.ts'

// Each flame curls away from the fuel and narrows to a red tip.
function flame(){
 const points:number[]=[],colors:number[]=[],indices:number[]=[],n=12
 const sections=[
  [0,.48,0,0xff6c1c],[.16,.98,0,0xffaa20],[.36,.91,-.08,0xfff0a1],
  [.55,.6,-.2,0xffcd40],[.74,.39,.08,0xff901b],[.91,.18,.35,0xff5219],[1,.012,.28,0xff3813]
 ] as const
 for(const [i,[y,r,offset,tint]] of sections.entries()){
  const color=new T.Color(tint)
  for(let j=0;j<n;j++){
   const a=Math.PI*2*j/n
   points.push(offset+r*Math.sin(a),y,r*Math.cos(a))
   colors.push(color.r,color.g,color.b)
   const k=i*n+j,l=i*n+(j+1)%n
   if(i)indices.push(k-n,l-n,k,k,l-n,l)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 return g
}
const tongue=flame(),flicker=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
const spark=new T.OctahedronGeometry(1),ember=new T.MeshBasicMaterial({color:0xffcb4d,toneMapped:false})
function build(root:T.Group){
 const effect=group(root,0,.35,0)
 const light=new T.PointLight(0xff862b,3.4,3.85,1.7)
 light.position.y=.48
 light.name='hearth-light'
 const flames=new T.InstancedMesh(tongue,flicker,7)
 const sparks=new T.InstancedMesh(spark,ember,11)
 flames.name='hearth-flames';sparks.name='hearth-sparks'
 for(const pieces of [flames,sparks]){
  pieces.instanceMatrix.setUsage(T.DynamicDrawUsage)
  pieces.boundingSphere=new T.Sphere(new T.Vector3(0,.75,0),1.26)
 }
 effect.add(flames,sparks,light)
 return {effect,flames,sparks,light}
}
const fire=new WeakMap<T.Group,ReturnType<typeof build>>()
const node=new T.Object3D()
export function fireFx(root:T.Group,t:number,burning:boolean){
 let fx=fire.get(root)
 if(!burning){
  if(fx)fx.effect.visible=false
  return
 }
 if(!fx){
  fx=build(root)
  fire.set(root,fx)
 }
 const {effect,light,flames,sparks}=fx
 effect.visible=true
 const {sin,cos}=Math,heat=.91+.09*sin(t*9.4)+.065*sin(t*16.3)
 light.intensity=3.7*heat
 for(let i=0;i<flames.count;i++){
  const a=i*Math.PI/3,f=t*(5.4+.46*i)+i*3.31
  const d=i?.256+.021*sin(f):0
  const h=heat*(i?.58:.926)*(.99+.176*sin(f)+.068*sin(2.9*f))
  const r=i?.152:.221
  node.position.set(d*cos(a),0,d*sin(a))
  node.rotation.set(.09*sin(f),a+.36*sin(f),-.15*sin(f*.66)-.071)
  node.scale.set(r,h,r*.885)
  node.updateMatrix()
  flames.setMatrixAt(i,node.matrix)
 }
 for(let i=0;i<sparks.count;i++){
  const age=(t*(.59+.037*i)+i*.618)%1,a=i*2.4+t*1.52
  const r=.022*sin(Math.PI*age)
  node.position.set(.265*cos(a)+.228*age*age,.27+age*1.16,.27*sin(a))
  node.rotation.set(.2,a,-.27*cos(a))
  node.scale.set(r,r*1.7,r)
  node.updateMatrix()
  sparks.setMatrixAt(i,node.matrix)
 }
 flames.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true
}
