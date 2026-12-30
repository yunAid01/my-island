import * as T from 'three'
import {streetLamps,streetLight} from '../../world/plaza/high-street.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {ground} from '../../world/travel/journey.ts'
import {group} from '../pets/toys.ts'
import {repeatScenery} from '../draw/repeat-scenery.ts'
import {lanternFrame,lanternGlass} from './street-lantern.ts'

// Each lantern has a soft ground pool, while only the nearest lamp supplies
// dynamic illumination. The number of point-light shaders never grows.
const poolGeo=new T.PlaneGeometry(8,8).rotateX(-Math.PI/2)
export function streetLamp(home:T.Scene){
 const level={value:0}
 const halo=new T.ShaderMaterial({
  uniforms:{level},transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float level;varying vec2 p;
  void main(){
   float d=length(p);
   gl_FragColor=vec4(.99,.58,.18,level*.28*(1.-smoothstep(.06,1.,d)));
   #include <colorspace_fragment>
  }`,
  blending:T.AdditiveBlending
 })
 const row=group(home)
 row.scale.set(1/span,1/rise,1/span)
 const roots=streetLamps.map(at=>{
  const root=group(row,at.x,ground('home',0,at.x,at.z)??0,at.z)
  root.name='새잎 가로등'
  root.updateMatrix()
  const glow=new T.Mesh(poolGeo,halo)
  glow.name='street-glow';glow.position.y=.055;root.add(glow)
  return root
 })
 const places=roots.map(root=>root.matrix),glass=lanternGlass()
 repeatScenery(row,lanternFrame(),places)
 repeatScenery(row,glass,places)
 const light=new T.PointLight(0xffbf62,0,6.8,1.75)
 roots[0]!.add(light)
 light.position.set(-.12,2.78,.05)
 let nearest=roots[0]!
 return (now:number,focus?:{x:number,z:number})=>{
  level.value=streetLight(now)
  halo.visible=level.value>0
  glass.material.emissiveIntensity=.05+level.value*1.36
  if(focus){
   let d=Infinity,index=0
   streetLamps.forEach((at,i)=>{
    const distance=(at.x-focus.x)**2+(at.z-focus.z)**2
    if(distance<d){d=distance;index=i}
   })
   const next=roots[index]!
   if(next!==nearest){next.add(light);nearest=next}
  }
  light.visible=level.value>0
  light.intensity=level.value*17
 }
}
