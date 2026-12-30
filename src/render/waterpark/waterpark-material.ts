import * as T from 'three'
export const poolClock={value:0}
export function waterMaterial(){
 const mat=new T.MeshStandardMaterial({color:0x42c9d9,transparent:true,opacity:.42,roughness:.23,metalness:.03,depthWrite:false,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.parkTime=poolClock
  shader.vertexShader='varying vec2 poolUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\npoolUV=uv;')
  shader.fragmentShader='uniform float parkTime; varying vec2 poolUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uv=poolUV*vec2(34.,26.);
   float a=sin(uv.x+.7*sin(uv.y*.48+parkTime*.9)+parkTime*1.7);
   float b=sin(uv.y*.84+.74*sin(uv.x*.53-parkTime*.7)-parkTime*.98);
   float caustic=pow(max(0.,1.-abs(a+b)),12.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.98,.94),caustic*.24);
   diffuseColor.rgb*=.93+.07*sin(uv.x*.31+uv.y*.19+parkTime*.45);`)
 }
 mat.customProgramCacheKey=()=> 'seaside-pool-v2'
 return mat
}
