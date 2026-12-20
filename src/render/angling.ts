import * as T from 'three'
import {group,oval,shape,batch} from './toys.ts'
import {carve} from './carvings.ts'

type Phase='idle'|'cast'|'wait'|'bite'|'caught'|'miss'
const red=0xef493d,gold=0xffbf48,navy=0x24404f,cream=0xfff7dc
const ease=(t:number)=>T.MathUtils.smoothstep(t,0,1)

function catchModel(root:T.Group){
 const fish=group(root)
 const scales=new T.MeshStandardMaterial({roughness:.38})
 oval(fish,cream,0,-.31,0,.171,.325,.133).material=scales
 oval(fish,cream,.082,-.326,0,.098,.246,.131)
 for(const side of [-1,1]){
  const tail=carve('leaf',fish,gold,side*.084,-.682,0,.086,.16,.051)
  tail.rotation.z=side*.55
  carve('wing',fish,gold,-.047,-.363,side*.122,.1,.073,.026).rotation.z=.5
  oval(fish,navy,.048,-.167,side*.117,.04,.046,.022)
  oval(fish,cream,.058,-.151,side*.134,.013)
 }
 return {fish,scales}
}

export function angling(scene:T.Scene){
 const root=group(scene),grip=group(root,-.48,.88,.31)
 root.visible=false
 const tube=new T.CylinderGeometry(1,1,1,10)
 shape(grip,tube,navy,0,0,0,.052,.53,.052).rotation.x=Math.PI/2
 for(const z of [-.25,.238])shape(grip,tube,gold,0,0,z,.058,.042,.058).rotation.x=Math.PI/2
 shape(grip,tube,red,-.07,-.094,-.133,.103,.11,.103).rotation.z=Math.PI/2
 oval(grip,gold,-.134,-.094,-.133,.028,.068,.068)
 batch(grip)

 const float=group(root)
 oval(float,cream,0,0,0,.119,.154,.119)
 oval(float,red,0,.071,0,.122,.105,.122)
 shape(float,tube,navy,0,.2,0,.021,.203,.021)
 oval(float,gold,0,.31,0,.048)
 batch(float)
 const {fish,scales}=catchModel(root)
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
 return (actor:T.Group,phase:Phase,seconds:number,waterY:number,color:number,distance=3.45)=>{
  root.visible=phase!=='idle'&&actor.visible
  if(!root.visible)return
  root.position.copy(actor.position)
  root.rotation.y=actor.rotation.y
  const t=Math.max(0,seconds),water=waterY-root.position.y
  const cast=phase==='cast'?ease(t/.7):1
  const landed=phase==='caught',reel=landed||phase==='miss'?ease(t/.58):0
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
  float.rotation.z=.11*Math.sin(t*4)+bite*.48
  for(let j=1;j<=cord;j++){
   const u=j/cord
   point.lerpVectors(tip,hook,u)
   point.x-=.31*Math.sin(float.rotation.z)*u
   point.y+=.31*Math.cos(float.rotation.z)*u-(.12+.24*(1-cast))*(1-bite)*4*u*(1-u)
   link(count+j-1,.009)
  }
  rig.instanceMatrix.needsUpdate=true
  fish.visible=landed
  if(landed){
   scales.color.setHex(color)
   fish.position.copy(hook);fish.position.y-=.112
   fish.rotation.set(.16*Math.cos(14*t),.34*Math.sin(11*t),.31*Math.sin(17*t))
  }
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
