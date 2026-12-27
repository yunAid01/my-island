import * as T from 'three'
import {plaza,compass} from '../world/plaza.ts'
import {plazaTree} from '../world/walk.ts'
import {grainTile} from './material-grain.ts'
import {courtShade,shadeSpan} from './plaza-shade.ts'
import {sandstoneFinish} from './sandstone-finish.ts'

// Stone courses laid in concentric arcs, with staggered joints. The original
// paving geometry and its flush compass inlay stay in the same draw group.
export function plazaMaterial(){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96})
 material.name='warm sandstone and compass inlays'
 material.customProgramCacheKey=()=>'garden-radial-stone-v2'
 material.onBeforeCompile=shader=>{
  shader.uniforms.courtShade={value:courtShade()}
  shader.uniforms.islandGrain={value:grainTile()}
  shader.vertexShader='attribute float plazaFloor; varying float vPlazaFloor; varying vec2 vPlazaPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vPlazaFloor=plazaFloor;
   vPlazaPoint=position.xz;
  `)
  shader.fragmentShader=sandstoneFinish+'uniform sampler2D courtShade; varying float vPlazaFloor; varying vec2 vPlazaPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float pores=texture2D(islandGrain,vPlazaPoint*.8).g-.5;
   vec2 shadeUV=(vPlazaPoint-vec2(${plaza.x.toFixed(2)},${plaza.z.toFixed(2)}))/${shadeSpan.toFixed(1)}+.5;
   float shade=texture2D(courtShade,shadeUV).r;
   float aa=clamp(length(fwidth(vPlazaPoint))*.55,.006,.08);
   if(vPlazaFloor>.5){
    vec2 q=vPlazaPoint-vec2(0.,vPlazaFloor<1.5?${plaza.z.toFixed(3)}:${plazaTree.z.toFixed(5)});
    if(vPlazaFloor<1.5)q.y*=${(plaza.rx/plaza.rz).toFixed(4)};
    float r=length(q);
    float radial=r/.72+.022*sin(5.*q.x+3.*q.y);
    float row=floor(radial);
    float count=max(6.,floor(6.283185*(row+.5)*.72/.94+.5));
    float angle=atan(q.y,q.x)/6.283185+.5;
    float tangential=angle*count+.5*mod(row,2.);
    float col=mod(floor(tangential),count);
    vec2 block=fract(vec2(tangential,radial));
    vec2 d=min(block,1.-block);
    // Use real metre-scale joint widths and screen-space antialiasing.
    float side=d.x*(6.283185*max(r,.15)/count);
    float end=d.y*.72;
    float jointDistance=min(side,end);
    float joint=1.-smoothstep(.018-aa,.035+aa,jointDistance);
    float lip=(1.-smoothstep(.035,.079+aa,jointDistance))*(1.-joint);
    float id=fract(sin(dot(vec2(row,col),vec2(73.17,12.91)))*43758.5);
    float bevel=side<end?(block.x<.5?1.:-1.):(block.y<.5?1.:-1.);
    vec3 stone=cutStone(diffuseColor.rgb,id,pores)*(1.+lip*bevel*.145);
    diffuseColor.rgb=mix(stone,stone*vec3(.63,.58,.54),joint*.72);
   }else{
    vec2 d=vPlazaPoint-vec2(${compass.x.toFixed(2)},${compass.z.toFixed(2)});
    float radius=length(d);
    if(radius>1.96&&radius<2.37){
     float dial=atan(d.y,d.x)*7.639437;
     float major=1.-step(.5,mod(floor(dial+.5),6.));
     float tick=abs(fract(dial+.5)-.5)*.28;
     float mark=max(tick-.018-.018*major,abs(radius-2.17)-.065-.065*major);
     float groove=abs(abs(radius-2.17)-.152)-.015;
     float ink=1.-smoothstep(-aa,aa,min(mark,groove));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.225,.19),ink*.82);
    }
    diffuseColor.rgb*=1.+pores*.22;
   }
   diffuseColor.rgb*=shade;
  `)
 }
 return material
}
