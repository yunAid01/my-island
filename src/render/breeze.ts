import {wildGrass} from './wild-grass.ts'
import * as T from 'three'
import {homeHeight,groves,coast} from '../world/home.ts'
import {batch,group,oval,shape} from './toys.ts'

// A travelling gust reaches nearby objects together. Roots stay pinned.
const gust=`
float breeze(vec2 p,float seconds){
 float phase=dot(p,vec2(.81,.39))-seconds*2.18;
 float gust=.55+.45*sin(phase*.46+sin(p.y*.42));
 return .18+gust*(.6+.39*sin(phase)+.18*cos(3.*phase+.77*p.x));
}`
export function breeze(scene:T.Scene){
 const time={value:0}
 wildGrass(scene,time,gust)
 // Keep the original grove and shell sequence independent of grass density.
 let state=3458496490
 function random(){state=Math.imul(state,1664525)+1013904223>>>0;return state/4294967296}
 const root=group(scene)
 const trunk=new T.CylinderGeometry(.17,.3,2.3,9)
 const leaf=new T.SphereGeometry(1,8,6)
 for(const [x,z] of groves){
  const g=group(root,x,homeHeight(x,z),z)
  g.scale.set(.4,.76,.4).multiplyScalar(.86+random()*.33)
  shape(g,trunk,0x875332,0,1,0)
  for(let i=0;i<6;i++){
   const a=i*1.257,r=i===5?0:.82
   const y=i===5?3.25:2.25+.2*random()
   const b=group(g,r*Math.cos(a),y,r*Math.sin(a))
   oval(b,0x428849,0,0,0,.96,.84,.97)
   for(let j=0;j<19;j++){
    const theta=j*2.4
    const dy=random()*1.37-.41,d=Math.sqrt(1-dy*dy)
    shape(b,leaf,dy>.49?0x89bd40:j%2?0x67af43:0x47984d,d*Math.cos(theta)*.86,dy*.93,d*Math.sin(theta)*.86,.332,.238,.34)
   }
  }
 }
 for(let i=0;i<110;i++){
  const a=i*2.39996,r=coast(a)-.71-random()*1.15,x=r*Math.cos(a),z=r*Math.sin(a)
  const y=homeHeight(x,z)
  if(y<-.69)continue
  const shell=group(root,x,y+.037,z)
  shell.rotation.y=a
  if(i%5===0){
   for(let j=0;j<5;j++){
    const ray=group(shell);ray.rotation.y=j*1.257
    shape(ray,leaf,0xf77b51,.11,.016,0,.144,.046,.052)
   }
  }else shape(shell,leaf,i%3?0xffefcb:0xf8bba0,0,0,0,.095,.051,.071)
 }
 batch(root)
 const leaves=new Set([0x428849,0x89bd40,0x67af43,0x47984d,0x459953,0x5fa947,0x76bb48,0xf74e3d,0xff9184,0xfffbe5,0xffbf28,0x4a9d4a])
 scene.traverse(o=>{
  if(!(o instanceof T.InstancedMesh)||!(o.material instanceof T.MeshStandardMaterial)||!leaves.has(o.material.color.getHex()))return
  const m:T.MeshStandardMaterial=o.material.clone()
  o.material=m
  m.onBeforeCompile=shader=>{
   shader.uniforms.windTime=time
   shader.vertexShader='uniform float windTime;\n'+gust+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 sway=vec3(.098,-.018,.04)*breeze(world.xz,windTime)*smoothstep(.02,2.1,world.y+.6);
    transformed+=inverse(mat3(instanceMatrix))*sway;
   `)
  }
 })
 return (t:number)=>{time.value=t}
}
