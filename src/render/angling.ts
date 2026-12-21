import {trophy} from './trophy.ts'
import {celebrate} from '../world/celebrate.ts'
import * as T from 'three'
import {group,oval,shape,batch} from './toys.ts'
import {carve} from './carvings.ts'

type Phase='idle'|'cast'|'wait'|'bite'|'caught'|'miss'
const red=0xef493d,gold=0xffbf48,navy=0x24404f,cream=0xfff7dc
const ease=(t:number)=>T.MathUtils.smoothstep(t,0,1)

export function angling(scene:T.Scene){
 const root=group(scene),grip=group(root,-.48,.88,.31)
 root.visible=false
 const tube=new T.CylinderGeometry(1,1,1,10)
 shape(grip,tube,navy,0,0,0,.052,.53,.052).rotation.x=Math.PI/2
 for(const z of [-.25,.238])shape(grip,tube,gold,0,0,z,.058,.042,.058).rotation.x=Math.PI/2
 shape(grip,tube,red,-.07,-.094,-.133,.103,.11,.103).rotation.z=Math.PI/2
 oval(grip,gold,-.134,-.094,-.133,.028,.068,.068)
 batch(grip)

 const scoop=group(root)
 const hoop=group(scoop,0,0,1.58)
 shape(scoop,tube,0xb5773d,0,0,.54,.043,1.25,.043).rotation.x=Math.PI/2
 shape(hoop,new T.TorusGeometry(.47,.041,6,26),gold,0,0,0).rotation.x=Math.PI/2
 hoop.add(new T.Mesh(new T.ConeGeometry(.46,.49,14,4,true).translate(0,-.245,0).rotateZ(Math.PI),new T.MeshBasicMaterial({color:cream,wireframe:true})))
 const float=group(root)
 oval(float,cream,0,0,0,.119,.154,.119)
 oval(float,red,0,.071,0,.122,.105,.122)
 shape(float,tube,navy,0,.2,0,.021,.203,.021)
 oval(float,gold,0,.31,0,.048)
 batch(float)
 const fish=group(root),display=trophy(fish)
 const stars=Array.from({length:7},()=>carve('spark',root,gold,0,0,0,.12,.15,.075))
 const pool=group(root,0,0,3.45)
 const ring=new T.RingGeometry(.942,1,40)
 ring.rotateX(-Math.PI/2)
 const ripples=Array.from({length:3},()=>new T.Mesh(ring,new T.MeshBasicMaterial({
  color:0xf2ffff,transparent:true,depthWrite:false,side:T.DoubleSide
 })))
 pool.add(...ripples)
 const spray=Array.from({length:7},()=>oval(pool,0xd8faff,0,0,0,.039,.089,.039))

 // Tapered bamboo and line share a dynamic instance buffer. Solve each
 // segment in local space so the grip, tip and hook remain coincident.
 const count=8,cord=10
 const rig=new T.InstancedMesh(tube,new T.MeshStandardMaterial(),count+cord)
 rig.name='rod-line'
 rig.frustumCulled=false
 for(let i=0;i<rig.count;i++)rig.setColorAt(i,new T.Color(i>=count?cream:i%3===1?red:gold))
 root.add(rig)
 const segment=new T.Object3D(),axis=new T.Vector3(0,1,0),delta=new T.Vector3()
 const end=new T.Vector3(),tip=new T.Vector3(),point=new T.Vector3()
 function link(i:number,r:number){
  delta.subVectors(point,end)
  segment.position.lerpVectors(end,point,.5)
  segment.scale.set(r,delta.length()+.004,r)
  segment.quaternion.setFromUnitVectors(axis,delta.normalize())
  segment.updateMatrix()
  rig.setMatrixAt(i,segment.matrix)
  end.copy(point)
 }
 return (actor:T.Group,phase:Phase,seconds:number,waterY:number,color:number,distance=3.45,name="",net=false)=>{
  root.visible=phase!=='idle'&&actor.visible
  if(!root.visible)return
  root.position.copy(actor.position)
  root.rotation.y=actor.rotation.y
  const t=Math.max(0,seconds),water=waterY-root.position.y
  const cast=phase==='cast'?ease(t/.7):1
  const landed=phase==='caught',reel=landed||phase==='miss'?ease(t/.78):0
  const bite=phase==='bite'?ease(t/.13)*(.7+.3*Math.sin(18*t)):0
  const angle=.56+.87*(1-cast)+.49*reel-.19*bite+.018*Math.sin(t*4)
  grip.rotation.set(-angle,-.27-.33*reel,0,'YXZ')
  end.copy(grip.position)
  for(let i=0;i<count;i++){
   const u=(i+1)/count
   const bend=angle-u*u*(.22+.47*bite+.51*Math.sin(Math.PI*reel))
   const yaw=-.27-.33*reel
   point.set(Math.sin(yaw)*Math.cos(bend),Math.sin(bend),Math.cos(yaw)*Math.cos(bend))
   point.multiplyScalar(1.99/count).add(end)
   link(i,.037-.021*u)
  }
  tip.copy(end)
  const hook=float.position
  hook.set(-1.01*(1-cast)-1.29*reel,
   T.MathUtils.lerp(1.82,water+.056+.045*Math.sin(t*5)-.29*bite,cast)
    +1.48*Math.sin(Math.PI*cast)+(2.09-water)*reel+.53*Math.sin(Math.PI*reel),
   .94+(distance-.94)*cast-(distance-1.08)*reel)
  if(landed){
   const arc=Math.sin(Math.PI*reel)
   hook.x=-.10*reel+.19*arc*Math.sin(19*t)
   hook.y=water+.04+(1.65-water)*reel+1.85*arc
  }
  float.rotation.z=.11*Math.sin(t*4)+bite*.48
  for(let j=1;j<=cord;j++){
   const u=j/cord
   point.lerpVectors(tip,hook,u)
   if(landed)point.y-=.025*u*(1-u)
   else {
   point.x-=.31*Math.sin(float.rotation.z)*u
   point.y+=.31*Math.cos(float.rotation.z)*u-(.12+.24*(1-cast))*(1-bite)*4*u*(1-u)
   }
   link(count+j-1,.009)
  }
  rig.instanceMatrix.needsUpdate=true
  fish.visible=landed
  if(landed){
   const mouth=display(name,color,t+.46*reel)
   const {pose,lift}=celebrate(t)
   const take=ease((t-.8)/.27)
   const impulse=Math.exp(-3.7*Math.max(0,t-.46))
   const flick=.052+.305*impulse
   const follow=.052*Math.sin(t*3.4)
   fish.rotation.set(follow+.19*impulse*Math.cos(17*t),-.16*take+.21*impulse*Math.sin(18*t),
    -Math.PI/2*(1-take)+flick*Math.sin(23*t))
   fish.position.copy(hook).sub(mouth.applyQuaternion(fish.quaternion))
   fish.position.lerp(point.set(0,.97+lift+.024*pose*Math.sin(t*4.6),.61),take)
  }
  const show=landed&&t>.65
  grip.visible=rig.visible=!net&&(!landed||t<.8)
  float.visible=!net&&!landed
  scoop.visible=net&&t<.83
  scoop.position.set(-.2,.86,.19)
  scoop.rotation.x=.41-.99*reel
  hoop.rotation.x=-scoop.rotation.x
  if(net&&landed){
   const anchor=point.set(0,0,1.58).applyQuaternion(scoop.quaternion).add(scoop.position)
   fish.position.lerp(anchor,1-ease((t-.56)/.28))
  }
  stars.forEach((star,i)=>{
   star.visible=show&&t<2.7
   if(!star.visible)return
   const u=(t-.65)/2.05,a=i*2.4
   star.position.set(Math.cos(a)*(1+u),1.3+Math.sin(a)*.78+u,.24)
   star.rotation.z=t*3+i
   star.scale.setScalar(.17*Math.sin(Math.PI*u))
  })
  pool.position.x=0
  pool.position.z=distance
  pool.position.y=water+.068
  pool.visible=cast>.96&&reel<1
  ripples.forEach((r,i)=>{
   const age=(t*(phase==='bite'?1.54:.71)+i/3)%1
   r.scale.setScalar(.16+age*(.65+.45*bite))
   r.material.opacity=.84*(1-age)*(1-reel)
  })
  const burst=phase==='bite'?(t*2.4)%1:reel
  spray.forEach((drop,i)=>{
   drop.visible=burst>0
   const a=i*Math.PI*2/spray.length,r=.138+burst*.53
   drop.position.set(Math.sin(a)*r,(2+i%3*.42)*burst*(1-burst),Math.cos(a)*r)
   drop.scale.y=.096*(1-burst)
  })
 }
}
