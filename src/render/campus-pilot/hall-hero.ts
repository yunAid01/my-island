import * as T from 'three'
import {byteView,decodeMesh,readUint16Array} from '../atelier/binary-mesh.ts'
import {kit,signBoard} from '../city/city-kit.ts'
import {campusHall} from '../../world/campus-pilot/layout.ts'
import {campusHallData} from './hall-data.ts'
let cached:T.BufferGeometry|undefined
export function campusHallHeroGeometry(){
 if(cached)return cached
 const data=decodeMesh(campusHallData),v=byteView(data),n=v.getUint16(0,true),size=v.getUint32(2,true),swatches=v.getUint8(6)
 let at=7
 const palette=Array.from({length:swatches},()=>{
  const rgb=(v.getUint8(at)<<16)|(v.getUint8(at+1)<<8)|v.getUint8(at+2);at+=3
  const c=new T.Color(rgb),glazing=[0x6c9da5,0x8fb6b8,0xb4cecc,0x49666a].includes(rgb),roof=rgb===0x4c555b
  return {c,rough:glazing?.42:roof?.64:.83,metal:glazing?.04:roof?.09:0}
 })
 if(data.length!==at+n*10+size*2)throw new Error('Invalid campus hero mesh')
 const pos=new Float32Array(n*3),color=new Float32Array(n*3),normal=new Int8Array(n*3),pbr=new Float32Array(n*2)
 for(let i=0;i<n;i++,at+=10){
  const p=palette[v.getUint8(at+9)]!
  for(let j=0;j<3;j++){pos[i*3+j]=v.getInt16(at+2*j,true)/1024;normal[i*3+j]=v.getInt8(at+6+j)}
  color.set([p.c.r,p.c.g,p.c.b],i*3);pbr.set([p.rough,p.metal],i*2)
 }
 const geo=new T.BufferGeometry();geo.name='campus-blender-hall-native'
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setAttribute('heroSurface',new T.BufferAttribute(pbr,2));geo.setIndex(new T.BufferAttribute(readUint16Array(v,at,size),1))
 geo.computeBoundingBox();geo.computeBoundingSphere();return cached=geo
}
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1})
paint.customProgramCacheKey=()=>'campus-hero-pbr'
paint.onBeforeCompile=s=>{
 s.vertexShader='attribute vec2 heroSurface; varying vec2 heroPBR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheroPBR=heroSurface;')
 s.fragmentShader='varying vec2 heroPBR;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=heroPBR.x;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=heroPBR.y;')
}
export function campusHallHero(root:T.Object3D){
 const b=campusHall,m=new T.Mesh(campusHallHeroGeometry(),paint)
 m.name='campus-hero-hall';m.position.set(b.x,b.base,b.z);m.castShadow=m.receiveShadow=true;root.add(m)
 // Clock and original Korean exterior placard aligned to the authored drum.
 const k=kit(),y=b.base+11.53,z=b.z+6.80,x=b.x,slate=0x43525a
 k.cyl(0xe7ddd6,x,y,z,.63,.07,36,1,0,Math.PI/2)
 k.cyl(0xf5eee8,x,y,z+.045,.588,.04,36,1,0,Math.PI/2)
 for(let i=0;i<12;i++){const a=i*Math.PI/6;k.box(slate,x+Math.sin(a)*.46,y+Math.cos(a)*.46,z+.15,.04,i%3===0?.11:.075,.035,0,0,-a)}
 k.box(slate,x+.08,y+.10,z+.19,.055,.25,.04,0,0,-.69);k.box(slate,x-.14,y+.14,z+.20,.05,.40,.04,0,0,.77)
 root.add(k.mesh('campus-hero-clock',new T.MeshStandardMaterial({vertexColors:true,roughness:.69})))
 signBoard(root,'범정관',b.x,b.base+9.06,b.z+7.4,3.4,0,'#f4f1e8','#43535a')
}
