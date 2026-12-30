import * as T from 'three'
import {group} from '../../pets/toys.ts'
import {PI,sin,cos,tau,scarlet,berry,mango,lemon,cream,teal,navy,biscuit,button,assemble,plank,stud,strut,lathe,releaseAt} from './joinery.ts'

function barriers(p:T.Group){
 for(const side of [-1,1]){
  const tower=group(p,5.11*side,0,-2.63),x=0
  tower.rotation.y=side*PI*.5
  // Two short scaffold towers with cross braces, toe boards and ladder rungs.
  for(const z of [-1.84,-.24]){
   plank(tower,navy,x,.065,z,.378,.126,.381)
   plank(tower,cream,x,2.198,z,.079,4.396,.079)
   stud(tower,mango,x,4.443,z,.139)
  }
  for(let j=0;j<2;j++){
   const y=.19+1.84*j
   for(const dir of [-1,1])strut(tower,mango,.07,[x,y,-1.04+.8*dir],[x,y+1.79,-1.04-.8*dir])
   plank(tower,biscuit,x,y+1.81,-1.04,.63,.101,1.938)
  }
  for(let i=0;i<6;i++)plank(tower,teal,x,.29+i*.286,-1.04,.091,.063,1.582)
  // Candy-striped trestles leave the centre staircase clear.
  const fence=group(p,side*2.681,0,3.66)
  fence.rotation.y=.166*side
  for(const foot of [-.892,.892]){
   for(const dir of [-1,1])strut(fence,teal,.125,[foot,.056,dir*.308],[foot,.949,0])
   stud(fence,mango,foot,1.093,0,.122)
  }
  plank(fence,cream,0,.757,0,2.41,.413,.167)
  for(let i=-2;i<=2;i++)plank(fence,scarlet,i*.427,.755,.089,.209,.355,.032).rotation.z=-.358
  const cone=group(p,side*4.081,.012,2.517)
  plank(cone,berry,0,.061,0,.57,.122,.57)
  lathe(cone,0xf7732d,[[.22,.116],[.06,.766],[0,.766]],8)
  lathe(cone,cream,[[.162,.38],[.134,.495]],8)
 }
}
export function worksite(root:T.Group){
 const jobs:{part:T.Mesh,start:number,socket:T.Vector3}[]=[]
 root.traverse(node=>{
  if(!(node instanceof T.Mesh)||node.userData.installAt===undefined)return
  node.geometry.computeBoundingBox()
  const bounds=node.geometry.boundingBox!
  const socket=bounds.getCenter(new T.Vector3())
  socket.y=bounds.min.y+.19
  socket.z=bounds.max.z
  // Work in ride space, regardless of which pad the owner chose.
  for(let p=node.parent;p&&p!==root;p=p.parent){
   p.updateMatrix()
   socket.applyMatrix4(p.matrix)
  }
  jobs.push({part:node,start:node.userData.installAt,socket})
 })
 const site=new T.Group()
 site.name='construction-site'
 const rails=assemble(site,'work-rails',barriers)
 const sparks=new T.InstancedMesh(button,new T.MeshBasicMaterial({toneMapped:false}),96)
 sparks.name='assembly-sparks'
 sparks.frustumCulled=false
 sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<sparks.count;i++)sparks.setColorAt(i,new T.Color([lemon,cream,mango,scarlet][i%4]!))
 site.add(sparks)
 const particle=new T.Object3D()
 function burst(x:number,y:number,z:number,age:number,final=false){
  const n=final?32:10
  if(age<=0||age>=1)return
  for(let i=0;i<n;i++){
   const a=tau*i/n,h=1+.253*sin(i*37),reach=age*(final?2.25:1.11)*h
   const size=(final?.121:.082)*sin(PI*age)
   particle.position.set(x+cos(a)*reach,y+(final?6:3)*age*(1-age)*h,z+sin(a)*reach)
   particle.scale.set(.67*size,1.67*size,size)
   particle.rotation.set(age*9,a,age*7+i)
   particle.updateMatrix()
   sparks.setMatrixAt(sparks.count++,particle.matrix)
  }
 }
 function show(age:number){
  if(!site.parent)root.add(site)
  const clearing=T.MathUtils.smoothstep(age,releaseAt-.06,releaseAt+.395)
  rails.position.y=-4.62*clearing
  rails.visible=clearing<1
  sparks.count=0
  for(const {part,start,socket} of jobs){
   const u=T.MathUtils.clamp((age-start)/.35,0,1)
   part.visible=u>0
   // Lower each rigid unit, touch down, then settle after a small bounce.
   const landing=Math.min(1,u/.81)
   part.position.y=u===1?0:1.34*(1-landing*landing)+.047*sin(PI*Math.max(0,u-.81)/.19)
   burst(socket.x,socket.y,socket.z,(age-start-.281)/.413)
  }
  for(const side of [-1,1])burst(3.08*side,2.29,1.996,(age-releaseAt+.132)/.721,true)
  sparks.instanceMatrix.needsUpdate=true
 }
 function finish(){
  if(!site.parent)return
  root.remove(site)
  for(const {part} of jobs){part.visible=true;part.position.y=0}
 }
 return {show,finish}
}
