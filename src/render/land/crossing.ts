import {viewRatio} from '../draw/view-size.ts'
import {galaxyHeight} from '../../world/travel/rail-profile.ts'
import {alignTrain,wheelContact} from '../vehicles/lunar-train.ts'
import {nightVertex} from '../sky/galaxy.ts'
import {skyFor} from '../sky/daylight.ts'
import {nightRoute} from '../people/rail-night.ts'
import {escort} from '../people/escort.ts'
import {atmosphere,below} from '../atlas/route-weather.ts'
import {banks} from '../atlas/route-banks.ts'
import {floorHeight,phase} from '../../world/land/route-land.ts'
import {routeEffects} from '../atlas/route-effects.ts'
import {voyageVistas} from '../voyage-vistas/scene.ts'
import {formationOffset,motion} from '../../world/park/riding.ts'
import * as T from 'three'
import {group} from '../pets/toys.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {passage} from '../../world/park/passage.ts'

const skies={moon:0x080922,sky:0x4daee8,ice:0x657ed7,lava:0xe66848,amazon:0x49b9ae,squirrel:0xfa9877,deep:0x043e85,desert:0xef9040,home:0x68cced}
const haze={moon:0x251350,sky:0xfff2e4,ice:0xc2fff4,lava:0xffcb95,amazon:0xc7f8ea,squirrel:0xffddb0,deep:0x148ea4,desert:0xffe3ae,home:0xe0faf8}

export function crossing(scene:T.Scene,id:Region){
 const root=group(scene),scenery=group(root)
 const dive=id==='deep',sail=id==='amazon'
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
 const reduced=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const vistas=voyageVistas(scenery,id,haze[id],skyTint.value)
 const effects=routeEffects(root,id,reduced)
 const drift=new T.BufferGeometry()
 const points:number[]=[]
 for(let i=0;i<(reduced?55:265);i++){
  const rand=(k:number)=>T.MathUtils.euclideanModulo(Math.sin(i*13.721+k+phase[id])*8743.21,1)
  points.push(170*rand(3)-22,rand(5)*18-5,-4-23*rand(8))
 }
 drift.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const flecks=new T.Points(drift,new T.PointsMaterial({
  color:id==='lava'?0xff9935:id==='ice'?0xffffff:id==='squirrel'?0xff982b:dive?0x61fae1:0xffe8ae,
  size:id==='squirrel'?.21:id==='ice'?.14:.084,transparent:true,opacity:.69,depthWrite:false
 }))
 root.add(flecks)
 const camera=new T.PerspectiveCamera(42,1,.1,320)
 function draw(f:ReturnType<typeof passage>,t:number,mount:T.Group,returning=false,solo=-1,passengers=2,formation=false){
  time.value=t
  globe.material.uniforms.ratio!.value=viewRatio()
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
  vistas.update(t)
  effects(pos,t,returning)
  camera.aspect=viewRatio()
  const panorama=Math.sin(Math.PI*f.u)**2
  const narrow=Math.max(0,1-camera.aspect)
  camera.fov=45+(reduced?4:6*panorama)+narrow*12
  camera.updateProjectionMatrix()
  const radius=(formation?1.56:passengers>2?1.12:1)*(reduced?13.8:11.65+3.6*panorama)*Math.min(1.58,Math.max(1,.91/camera.aspect))
  // Ease into broadside views as each landmark passes. The return sees
  // the stations in reverse, from a different bearing, without reversing time.
  const offset=phase[id]+f.u*Math.PI*2
  const sweep=.755*f.angle
  const a=reduced?.18:(sweep*(returning?-.73:1)+.09*Math.sin(offset))*(formation?.46:1)
  const lift=rail?.21:sail?.26:dive?.15:id==='sky'?.3:.23
  const h=lift+(reduced?.08:f.elevation+.056*Math.cos(offset))+(passengers>2?.21:0)
  const mid=formation?.5:0
  const cx=x+formationOffset.x*mid,cy=y+formationOffset.y*mid,cz=z+formationOffset.z*mid
  camera.position.set(cx+radius*Math.sin(a)*Math.cos(h),cy+.65+radius*Math.sin(h),cz+radius*Math.cos(a)*Math.cos(h))
  camera.lookAt(cx+.25+panorama*.42,cy+1.04+panorama*.52,cz-.15)
  return camera
 }
 return {root,draw}
}
