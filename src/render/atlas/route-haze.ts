import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'

export const routeMistRange=(id:Region):[number,number]=>id==='deep'?[12,67]:id==='moon'?[18,95]:[11,72]

// The route skyline and landmarks must share the same attenuation, otherwise
// high-contrast structures remain visible long after their banks disappear.
export function coatRouteMaterial(mat:T.Material,id:Region,haze:number,tint:T.Color){
 mat.customProgramCacheKey=()=>id==='deep'?'reef-mist':'bank-mist'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.routeMist={value:new T.Color(id==='deep'?0x0b6281:haze)}
  shader.uniforms.skyTint={value:tint}
  shader.uniforms.mistRange={value:new T.Vector2(...routeMistRange(id))}
  shader.fragmentShader='uniform vec3 routeMist,skyTint;uniform vec2 mistRange;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float bankFog=smoothstep(mistRange.x,mistRange.y,length(vViewPosition));
   outgoingLight=mix(outgoingLight,routeMist*skyTint,bankFog);
   ${id==='deep'?`vec3 submerged=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   float shaft=.5+.5*sin(submerged.x*.69+submerged.y*.27+submerged.z*.23);
   outgoingLight+=vec3(.002,.048,.052)*shaft*shaft;
   outgoingLight*=.72+.37*smoothstep(-9.,7.,submerged.y);`:''}
   #include <opaque_fragment>
  `)
 }
 return mat
}
// Custom water/steam shaders do not use outgoingLight. Their view-space
// distance is sampled in the vertex shader, including animated particles.
export function coatRouteEffect(mat:T.ShaderMaterial,id:Region,haze:number,tint:T.Color){
 if(!mat.vertexShader.includes('vec4 mvPosition=')||!mat.fragmentShader.includes('#include <fog_fragment>'))return
 mat.uniforms.routeMist={value:new T.Color(id==='deep'?0x0b6281:haze)}
 mat.uniforms.routeTint={value:tint}
 mat.uniforms.routeRange={value:new T.Vector2(...routeMistRange(id))}
 mat.vertexShader='varying float routeDistance;\n'+mat.vertexShader.replace('#include <fog_vertex>','routeDistance=length(mvPosition.xyz);\n#include <fog_vertex>')
 mat.fragmentShader='varying float routeDistance; uniform vec3 routeMist,routeTint; uniform vec2 routeRange;\n'+mat.fragmentShader.replace('#include <fog_fragment>',`
  float routeFade=smoothstep(routeRange.x,routeRange.y,routeDistance);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,routeMist*routeTint,routeFade);
  ${mat.transparent?'gl_FragColor.a*=1.-routeFade;':''}
  #include <fog_fragment>
 `)
 mat.needsUpdate=true
}