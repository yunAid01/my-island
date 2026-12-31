import * as T from 'three'
import {grainTile} from '../../parts/material-grain.ts'
import {duskLevel} from '../../parts/window-glow.ts'

// One material for a whole monument. The `finish` of each corner says how much it
// glows, how polished it is and how much moss, snow or sand settles on its top.
export type Weather={cap:number,grain?:number,day?:number}
export function weathered({cap,grain=.42,day=.16}:Weather){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88})
 material.name='landmark-stone'
 material.customProgramCacheKey=()=>'landmark-stone'
 const tint={value:new T.Color(cap)},rough={value:grain},lit={value:day}
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{islandGrain:{value:grainTile()},dusk:duskLevel,capTint:tint,grainDepth:rough,dayGlow:lit})
  shader.vertexShader='attribute vec4 finish;varying vec4 vFinish;varying vec3 stoneAt;varying vec3 stoneUp;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vFinish=finish;stoneAt=position;stoneUp=normal;
  `)
  shader.fragmentShader='uniform sampler2D islandGrain;uniform float dusk,grainDepth,dayGlow;uniform vec3 capTint;varying vec4 vFinish;varying vec3 stoneAt;varying vec3 stoneUp;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 across=vec2(stoneAt.x+.6*stoneAt.z,stoneAt.y-.69*stoneAt.z);
   vec4 pores=texture2D(islandGrain,across*.55)-.5;
   vec4 broad=texture2D(islandGrain,(stoneAt.xz+vec2(stoneAt.y*.37,-stoneAt.y*.21))*.16)-.5;
   float dull=1.-vFinish.y,stoneTone=(pores.g*grainDepth+broad.g*.3)*dull;
   diffuseColor.rgb*=1.+stoneTone;
   // It settles where the stone faces up, and hangs a ragged edge over the rim.
   float settled=stoneUp.y+broad.g*1.15+pores.g*.5-(1.-vFinish.z)*2.2;
   float cover=smoothstep(.44,.62,settled);
   diffuseColor.rgb*=1.-.26*smoothstep(.26,.44,settled)*(1.-cover);
   diffuseColor.rgb=mix(diffuseColor.rgb,capTint*(1.+pores.g*.4+broad.g*.35),cover);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(mix(.93,.2,vFinish.y*(1.-cover))-stoneTone*.4,.12,1.);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=diffuseColor.rgb*vFinish.x*(dayGlow+1.15*dusk);
  `)
 }
 return material
}
