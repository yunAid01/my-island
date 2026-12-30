import {homeBreezeClock,homeBreezeFlow} from './home-breeze-clock.ts'
import {wildGrass} from '../land/wild-grass.ts'
import {woodland} from '../plants/woodland.ts'
import * as T from 'three'
import {groves,coast} from '../../world/homes/home.ts'
import {longCoasts} from '../../world/homestead/long-shore.ts'
import {span} from '../../world/land/scale.ts'
import {onSand,shellSites,washUp} from '../highland/shore-shells.ts'
import {batch,group} from '../pets/toys.ts'

// A travelling gust reaches nearby objects together. Roots stay pinned.
const gust=`
float breeze(vec2 p,float seconds){
 float phase=dot(p,vec2(${homeBreezeFlow.x},${homeBreezeFlow.z}))-seconds*2.18;
 float gust=.55+.45*sin(phase*.46+sin(p.y*.42));
 return .18+gust*(.6+.39*sin(phase)+.18*cos(3.*phase+.77*p.x));
}`
export function breeze(scene:T.Scene){
 const time=homeBreezeClock
 wildGrass(scene,time,gust)
 woodland(scene,time,gust)
 // Keep the original grove and shell sequence independent of grass density.
 let state=3458496490
 function random(){state=Math.imul(state,1664525)+1013904223>>>0;return state/4294967296}
 const root=group(scene)
 // One scale, five branch heights and six groups of 19 foliage offsets
 // were sampled per legacy tree. Continue that stream for coastal shells.
 for(let i=0;i<groves.length*120;i++)random()
 for(let i=0;i<110;i++){
  const a=i*2.39996,r=coast(a)-.71-random()*1.15,x=r*Math.cos(a),z=r*Math.sin(a)
  // The island has grown past this first shore, so only open sand still holds shells.
  if(onSand(x*span,z*span))washUp(root,x,z,a,i)
 }
 for(const [i,{x,z,yaw}] of longCoasts.flatMap((c,n)=>shellSites(c.line,n+71)).entries())washUp(root,x/span,z/span,yaw,i)
 batch(root)
 const leaves=new Set([0x428849,0x89bd40,0x67af43,0x47984d,0x459953,0x5fa947,0x76bb48,0xf74e3d,0xff9184,0xfffbe5,0xffbf28,0x4a9d4a])
 const cloned=new WeakMap<T.MeshStandardMaterial,T.MeshStandardMaterial>()
 scene.traverse(o=>{
  if(!(o instanceof T.InstancedMesh)||!(o.material instanceof T.MeshStandardMaterial)||!leaves.has(o.material.color.getHex()))return
  let m=cloned.get(o.material)
  if(!m){
   m=o.material.clone()
   m.customProgramCacheKey=()=>'breeze-leaves'
   m.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time
    shader.vertexShader='uniform float windTime;\n'+gust+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=position;
     vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
     vec3 sway=vec3(.098,-.018,.04)*breeze(world.xz,windTime)*smoothstep(.02,2.1,world.y+.6);
     transformed+=inverse(mat3(instanceMatrix))*sway;
    `)
   }
   cloned.set(o.material,m)
  }
  o.material=m
 })
 return (t:number)=>{time.value=t}
}
