import * as T from 'three'
import {homeBreezeClock,homeBreezeDirection,homeBreezeFlow} from '../sky/home-breeze-clock.ts'
import {dkrcBannerAspect} from '../plaza/dkrc-banner.ts'
import {dkrcMonoTexture} from '../plaza/dkrc-mono-texture.ts'
import {span} from '../../world/harbor/harbor.ts'
export const dkrcFlagWidth=3.6,dkrcFlagHeight=3.35
export const dkrcArtWidth=.94,dkrcArtHeight=dkrcArtWidth*dkrcFlagWidth/dkrcFlagHeight/dkrcBannerAspect
const d=homeBreezeDirection
// The vertical hoist edge is fixed for every row. The loose end follows
// the shared breeze with travelling creases, gentle sag and changing tension.
export function freeFlagPoint(out:Float32Array,i:number,x:number,z:number,top:number,u:number,v:number,t:number){
 const phase=(x/span*homeBreezeFlow.x+z/span*homeBreezeFlow.z)-t*2.18
 const gust=.55+.45*Math.sin(phase*.46+Math.sin(z/span*.42))
 const stretch=.82+.11*gust+.025*Math.sin(t*2.0-u*3.4+v)
 const fold=u*(.36*Math.sin(phase-u*8.2+v*1.8)+.12*Math.sin(phase*1.75-u*14.0-v*4))
 const along=.09+u*dkrcFlagWidth*stretch
 out[i]=x+d.x*along-d.z*fold
 out[i+1]=top-(1-v)*dkrcFlagHeight-u*u*(.16+.16*(1-gust))+.10*u*Math.sin(phase-u*6.2+v*3.3)
 out[i+2]=z+d.z*along+d.x*fold
}
let shared:T.MeshStandardMaterial|undefined
export function dkrcFreeClothMaterial(){
 if(shared)return shared
 const map=dkrcMonoTexture()
 const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.97,color:map?0xffffff:0x050505})
 m.customProgramCacheKey=()=>'dkrc-pole-only-square-mono-v1'
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   #ifdef USE_MAP
   vec2 clothUv=vec2(gl_FrontFacing?vMapUv.x:1.0-vMapUv.x,vMapUv.y);
   vec2 artSize=vec2(${dkrcArtWidth},${dkrcArtHeight});
   vec2 artUv=(clothUv-(vec2(1.)-artSize)*.5)/artSize;
   float inside=smoothstep(0.,.015,artUv.x)*(1.-smoothstep(.985,1.,artUv.x))*
    smoothstep(0.,.075,artUv.y)*(1.-smoothstep(.925,1.,artUv.y));
   vec4 print=texture2D(map,clamp(artUv,0.,1.));
   vec3 black=vec3(0.);
   float edge=min(min(clothUv.x,1.-clothUv.x),min(clothUv.y,1.-clothUv.y));
   float hem=.88+.12*smoothstep(.008,.025,edge);
   float weave=1.+.018*sin(clothUv.x*390.)*sin(clothUv.y*370.);
   diffuseColor.rgb*=mix(black,print.rgb,inside)*hem*weave;
   #endif
  `)
 }
 return shared=m
}
export function homeFlagTime(){return homeBreezeClock.value}
