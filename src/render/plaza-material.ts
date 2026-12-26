import * as T from 'three'
import {plaza} from '../world/plaza.ts'
import {plazaTree} from '../world/walk.ts'

// Stone courses laid in concentric arcs, with staggered joints. The original
// paving geometry and its flush compass inlay stay in the same draw group.
export function plazaMaterial(){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96})
 material.name='warm sandstone and compass inlays'
 material.customProgramCacheKey=()=>'garden-radial-stone-v2'
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float plazaFloor; varying float vPlazaFloor; varying vec2 vPlazaPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vPlazaFloor=plazaFloor;
   vPlazaPoint=position.xz;
  `)
  shader.fragmentShader='varying float vPlazaFloor; varying vec2 vPlazaPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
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
    float aa=clamp(length(fwidth(vPlazaPoint))*.55,.006,.08);
    float joint=1.-smoothstep(.018-aa,.035+aa,jointDistance);
    float lip=(1.-smoothstep(.035,.079+aa,jointDistance))*(1.-joint);
    float id=fract(sin(dot(vec2(row,col),vec2(73.17,12.91)))*43758.5);
    float mottling=.021*sin(16.*q.x+3.*sin(11.*q.y))*cos(12.*q.y-2.*q.x);
    float bevel=side<end?(block.x<.5?1.:-1.):(block.y<.5?1.:-1.);
    vec3 stone=diffuseColor.rgb*(.91+.16*id+mottling+lip*bevel*.095);
    stone=mix(stone,stone*vec3(.70,.65,.55),joint*.59);
    diffuseColor.rgb=stone;
   }
  `)
 }
 return material
}
