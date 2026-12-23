import {galaxyHeight} from '../world/rail-profile.ts'
import {alignTrain,wheelContact} from './lunar-train.ts'
import {nightVertex} from './galaxy.ts'
import {skyFor} from './daylight.ts'
import {nightRoute} from './rail-night.ts'
import {escort} from './escort.ts'
import {atmosphere,below} from './route-weather.ts'
import {banks} from './route-banks.ts'
import {floorHeight,phase} from '../world/route-land.ts'
import {carve} from './carvings.ts'
import {formationOffset,motion} from '../world/riding.ts'
import * as T from 'three'
import {batch,group} from './toys.ts'
import {mode} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'
import type {passage} from '../world/passage.ts'

const skies={moon:0x080922,sky:0x4daee8,ice:0x657ed7,lava:0xe66848,amazon:0x49b9ae,squirrel:0xfa9877,deep:0x043e85,desert:0xef9040,home:0x68cced}
const haze={moon:0x251350,sky:0xfff2e4,ice:0xc2fff4,lava:0xffcb95,amazon:0xc7f8ea,squirrel:0xffddb0,deep:0x148ea4,desert:0xffe3ae,home:0xe0faf8}

export function crossing(scene:T.Scene,id:Region){
 const root=group(scene),scenery=group(root)
 const dive=id==='deep',sail=id==='amazon',fly=mode(id)==='fly'
 const time={value:0}
 const skyTint={value:dive||id==='moon'?new T.Color(0xffffff):skyFor(scene).tint}
 const globe=new T.Mesh(id==='moon'?new T.PlaneGeometry(2,2):new T.SphereGeometry(220,40,22),new T.ShaderMaterial({
  side:id==='moon'?T.FrontSide:T.BackSide,depthWrite:false,
  uniforms:{ratio:{value:1},top:{value:new T.Color(skies[id])},mist:{value:new T.Color(haze[id])},time,skyTint},
  vertexShader:id==='moon'?nightVertex:`varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:atmosphere(id)
 }))
 globe.frustumCulled=false
 globe.renderOrder=-3
 root.add(globe)
 const surface=new T.PlaneGeometry(320,222,240,148)
 surface.rotateX(-Math.PI/2)
 const ocean=new T.Mesh(surface,new T.ShaderMaterial({
  uniforms:{time,skyTint,back:{value:0},tint:{value:new T.Color(dive?0x064071:id==='lava'?0x783755:0x137b9b)},mist:{value:new T.Color(haze[id])}},
  vertexShader:`uniform float time;varying vec3 point;
   void main(){
    vec3 p=position;
    p.y+=.085*sin(p.x*1.4-time*2.+p.z*.7)+.07*cos(p.z*1.8+time);
    point=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:below(id)
 }))
 ocean.position.set(59,floorHeight(id),0)
 root.add(ocean)
 const rail=id==='moon'
 const convoy=escort(root,id)
 if(rail){
  ocean.visible=false
  nightRoute(root)
 }else banks(scenery,id,haze[id],skyTint.value)
 const drift=new T.BufferGeometry()
 const points:number[]=[]
 for(let i=0;i<590;i++){
  const rand=(k:number)=>T.MathUtils.euclideanModulo(Math.sin(i*13.721+k+phase[id])*8743.21,1)
  points.push(170*rand(3)-22,rand(5)*18-5,-4-23*rand(8))
 }
 drift.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const flecks=new T.Points(drift,new T.PointsMaterial({
  color:id==='lava'?0xff9935:id==='ice'?0xffffff:id==='squirrel'?0xff982b:dive?0x61fae1:0xffe8ae,
  size:id==='squirrel'?.21:id==='ice'?.14:.084,transparent:true,opacity:.69,depthWrite:false
 }))
 root.add(flecks)
 const traces=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({
  color:dive?0x99faff:id==='lava'?0xffdc60:0xfffeed,transparent:true,opacity:.69
 }),100)
 traces.frustumCulled=false;root.add(traces)
 const obj=new T.Object3D()
 const school=group(root)
 if(dive)for(let j=0;j<45;j++){
  const fish=group(school,Math.floor(j/9)*31+(j%9)*.89,1.83*Math.sin(j*7),-6-2*Math.cos(j*2))
  carve('leaf',fish,j%3?0xffb82b:0x83efed,0,0,0,.54,.245,.215)
  carve('wing',fish,0xf78253,.51,0,0,.14,.31,.084)
  carve('eye',fish,0x203645,-.32,.05,.17,.047)
 }
 batch(school)
 const camera=new T.PerspectiveCamera(42,1,.1,320)
 function draw(f:ReturnType<typeof passage>,t:number,mount:T.Group,returning=false,solo=-1,passengers=2,formation=false){
  time.value=t
  globe.material.uniforms.ratio!.value=innerWidth/innerHeight
  ocean.material.uniforms.back!.value=returning?1:0
  scenery.scale.x=returning?-1:1
  scenery.position.x=returning?118:0
  flecks.position.set(id==='desert'?-2*t:-.41*t,(id==='ice'?-1:dive||id==='lava'?1:.14)*(t-10)*.62,Math.sin(t*.48))
  const x=f.distance,z=rail?0:3.21*Math.sin(x*.095)
  const y=rail?7+galaxyHeight(x):sail?.179+.07*Math.cos(t*2):dive?1.21*Math.cos(x*.11):7+1.47*Math.sin(x*.125)
  const pos=mount.position
  pos.set(x,y,z)
  convoy(pos,t,f.u,solo)
  const trajectory=motion(x,id)
  mount.rotation.set(-trajectory.bank,trajectory.yaw,trajectory.pitch,'YXZ')
  if(rail)alignTrain(mount,galaxyHeight,x,7+wheelContact)
  globe.position.copy(pos)
  school.position.set(-f.u*15,Math.sin(t),z)
  for(let i=0;i<traces.count;i++){
   const u=(t*.79+i*.618)%1,s=i%2?1:-1
   obj.position.set(-1.16-u*6,dive?u*4:fly?-.54+.27*Math.sin(i):.008,s*(.46+u*(1.3+Math.sin(i))))
   if(!sail)obj.position.applyEuler(mount.rotation)
   obj.position.x+=x;obj.position.z+=z
   if(!sail)obj.position.y+=y
   const w=(1-u)*.089
   obj.scale.set(dive?w:fly?.38:.24,fly?.018:w,fly?.021:w)
   obj.updateMatrix();traces.setMatrixAt(i,obj.matrix)
  }
  traces.instanceMatrix.needsUpdate=true
  camera.aspect=innerWidth/innerHeight
  const panorama=Math.sin(Math.PI*f.u)**2
  camera.fov=45+8*panorama+Math.max(0,1-camera.aspect)*12
  camera.updateProjectionMatrix()
  const radius=(formation?1.56:passengers>2?1.08:1)*(11.35+3.8*panorama+1.1*Math.sin(f.u*12.56))*Math.min(1.58,Math.max(1,.91/camera.aspect))
  const offset=phase[id]+f.u*6.28
  const a=(f.angle+.16*Math.sin(offset))*(formation?.5:1)
  const h=f.elevation+.072*Math.cos(offset)+(passengers>2?.36:0)
  const mid=formation?.5:0
  const cx=x+formationOffset.x*mid,cy=y+formationOffset.y*mid,cz=z+formationOffset.z*mid
  camera.position.set(cx+radius*Math.sin(a)*Math.cos(h),cy+.65+radius*Math.sin(h),cz+radius*Math.cos(a)*Math.cos(h))
  camera.lookAt(cx+.28+panorama*.62,cy+.62+panorama*.57,cz)
  return camera
 }
 return {root,draw}
}
