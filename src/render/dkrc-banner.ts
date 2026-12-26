import * as T from 'three'
import {dkrcBannerData} from './dkrc-banner-data.ts'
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
