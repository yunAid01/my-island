import * as T from 'three'
import {dkrcBannerData} from './dkrc-banner-data.ts'
import {dkrcMonoTexture} from './dkrc-mono-texture.ts'
export const dkrcBannerAspect=832/394
const clock={value:0}
let shared:T.MeshStandardMaterial|undefined
// Use the same decoded texture, material and wind uniform for the hill
// banners and any future handheld DKRC banner. No separate image requests.
export function dkrcBannerMaterial(){
 if(shared)return shared
 const map=typeof document==='undefined'?null:new T.TextureLoader().load(dkrcBannerData)
 if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
 const material=new T.MeshStandardMaterial({map,color:map?0xffffff:0x132c52,roughness:.94,side:T.DoubleSide})
 material.customProgramCacheKey=()=>'dkrc-double-face-banner-v1'
 material.onBeforeCompile=s=>{
  s.uniforms.dkrcWind=clock
  s.vertexShader='uniform float dkrcWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=vec3(position);
   float looseness=1.-uv.y;
   float gust=sin(dkrcWind*1.7-uv.x*7.0+position.x*.16);
   transformed.z+=looseness*looseness*(.09+gust*.13+.035*sin(uv.x*15.0-dkrcWind*2.4));
   transformed.y+=looseness*.018*sin(uv.x*9.0+dkrcWind*1.7);
  `)
  // Printed double-faced cloth: the same supplied wordmark is legible
  // from uphill and from the sea, rather than mirrored on the reverse.
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','texture2D( map, vec2(gl_FrontFacing ? vMapUv.x : 1.0-vMapUv.x,vMapUv.y) )'))
 }
 return shared=material
}
export function tickDkrcBanner(){clock.value=performance.now()*.001%4096}

// Running cloth is animated analytically in geometry space. Both faces share
// the same mono texture; the player tint treats the white artwork as a mask.
let handheld:T.MeshStandardMaterial|undefined,player:T.MeshStandardMaterial|undefined,badge:T.MeshStandardMaterial|undefined
function runningMaterial(blue:boolean){
 const map=dkrcMonoTexture(),material=new T.MeshStandardMaterial({map,color:blue?0x205acd:map?0xffffff:0x111111,roughness:.86,side:T.DoubleSide})
 material.customProgramCacheKey=()=>blue?'dkrc-blue-run-print-v1':'dkrc-black-run-print-v2'
 material.onBeforeCompile=s=>{
  const sample='texture2D( map, vec2(gl_FrontFacing ? vMapUv.x : 1.0-vMapUv.x,vMapUv.y) )'
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',blue?`#ifdef USE_MAP
    vec2 printUV=vec2(gl_FrontFacing ? vMapUv.x : 1.-vMapUv.x,(vMapUv.y-.5)*${1.07*dkrcBannerAspect/1.68}+.5);
    vec4 logo=texture2D(map,clamp(printUV,0.,1.));
    float ink=clamp(dot(logo.rgb,vec3(.2126,.7152,.0722)),0.,1.)*step(0.,printUV.y)*step(printUV.y,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),ink);
    diffuseColor.a*=logo.a;
   #endif`:T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )',sample))
 }
 return material
}
export function dkrcHandheldBannerMaterial(){return handheld??=runningMaterial(false)}
export function dkrcPlayerBannerMaterial(){return player??=runningMaterial(true)}
export function dkrcBadgeMaterial(){
 if(badge)return badge
 const map=dkrcBannerMaterial().map
 return badge=new T.MeshStandardMaterial({map,color:map?0xffffff:0x132c52,roughness:.78})
}
