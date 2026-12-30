import * as T from 'three'
import {byteView,decodeZlib} from '../atelier/binary-mesh.ts'
import {roofNativeData} from './park-roof-native-data.ts'
import {gardenSite} from '../../world/park/park-garden-district.ts'

let cache:T.BufferGeometry|undefined
// A single material keeps all six painted PBR surface swatches in one draw.
// Every face's vertices are split at material seams, so color and material
// values stay uniform across each face rather than bleeding across panels.
const roofPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1})
roofPaint.customProgramCacheKey=()=>'garden-native-pbr-palette-v1'
roofPaint.onBeforeCompile=shader=>{
 shader.vertexShader='attribute vec2 roofSurface; varying vec2 roofPBR;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n roofPBR=roofSurface;')
 shader.fragmentShader='varying vec2 roofPBR;\n'+shader.fragmentShader
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor*=roofPBR.x;')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor*=roofPBR.y;')
}
export function parkRoofGeometry(){
 if(cache)return cache
 const data=decodeZlib(roofNativeData),view=byteView(data)
 const count=view.getUint16(0,true),size=view.getUint32(2,true),swatches=view.getUint8(6)
 if(!count||size%3||!swatches||data.length!==7+swatches*5+count*10+size*2)throw Error('Invalid garden roof data')
 let at=7
 const palette=Array.from({length:swatches},()=>{
  const color=new T.Color((data[at]!<<16)|(data[at+1]!<<8)|data[at+2]!)
  const rough=data[at+3]!,metal=data[at+4]!;at+=5
  return {color,rough,metal}
 })
 const pos=new Float32Array(count*3),normal=new Int8Array(count*3),color=new Float32Array(count*3),surface=new Uint8Array(count*2)
 // Unsigned 16-bit modulo deltas in separate low/high planes, with standard
 // two's-complement interpretation only for the signed position streams.
 function delta(n:number,write:(i:number,value:number)=>void){
  let last=0
  for(let i=0;i<n;i++){last=(last+data[at+i]!+(data[at+n+i]!<<8))&65535;write(i,last)}
  at+=n*2
 }
 for(let k=0;k<3;k++)delta(count,(i,v)=>pos[i*3+k]=(v>32767?v-65536:v)/4096)
 for(let k=0;k<3;k++){for(let i=0;i<count;i++)normal[i*3+k]=data[at+i]!;at+=count}
 for(let i=0;i<count;i++){
  const p=palette[data[at+i]!]!
  color[i*3]=p.color.r;color[i*3+1]=p.color.g;color[i*3+2]=p.color.b
  surface[i*2]=p.rough;surface[i*2+1]=p.metal
 }
 at+=count
 const ix=new Uint16Array(size)
 delta(size,(i,v)=>{if(v>=count)throw Error('Garden roof index out of bounds');ix[i]=v})
 const geometry=new T.BufferGeometry()
 geometry.name='garden-native-roof'
 geometry.setAttribute('position',new T.BufferAttribute(pos,3))
 geometry.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 geometry.setAttribute('color',new T.BufferAttribute(color,3))
 geometry.setAttribute('roofSurface',new T.BufferAttribute(surface,2,true))
 geometry.setIndex(new T.BufferAttribute(ix,1))
 geometry.computeBoundingSphere();geometry.computeBoundingBox()
 return cache=geometry
}
export function parkNativeRoof(){
 const start=performance.now()
 const mesh=new T.Mesh(parkRoofGeometry(),roofPaint)
 mesh.name='park-garden-roof-native'
 mesh.position.set(gardenSite.x,0,gardenSite.z)
 mesh.castShadow=mesh.receiveShadow=true
 mesh.userData.decodeMs=performance.now()-start
 return mesh
}