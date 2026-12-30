import * as T from 'three'
import {grainTile} from '../parts/material-grain.ts'

export function firWindow(clearance:{value:number},persp:{value:number},eye:{value:T.Vector3}){
 // Only cut out the portion of a branch between the walker and the lens.
 // In camera space the hole has the same size as the walker at every zoom.
 return function windowed<M extends T.Material>(m:M){
  m.userData.clearance=clearance
  m.customProgramCacheKey=()=>'fir-window'
  m.onBeforeCompile=s=>{
   s.uniforms.firCut=clearance
   s.uniforms.firPersp=persp
   s.uniforms.firEye=eye
   if(m instanceof T.MeshStandardMaterial&&m.vertexColors){
    s.uniforms.islandGrain={value:grainTile()}
    s.vertexShader='varying vec3 firGrain;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     #ifdef USE_INSTANCING_COLOR
      firGrain=vec3(abs(position.x)*1.44+position.y*.9,position.z*2.2-position.y,1.);
     #elif defined(USE_INSTANCING)
      firGrain=vec3(position.xy,0.);
     #else
      firGrain=vec3(position.y*.36,(position.x+.7*position.z)*1.22,-1.);
     #endif
    `)
    s.fragmentShader='uniform sampler2D islandGrain; varying vec3 firGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec4 grainFir=texture2D(islandGrain,firGrain.xy)-.5;
     if(firGrain.z>.5){
      float frost=smoothstep(.26,.62,diffuseColor.r);
      diffuseColor.rgb*=mix(vec3(.79,.95,1.)*(1.+.78*grainFir.b),vec3(.94,.98,1.)*(1.+.16*grainFir.g),frost);
     }else if(firGrain.z<-.5)diffuseColor.rgb*=1.+.44*grainFir.r;
    `)
   }
   if(m.transparent){
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
     vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
     mvPosition.xy+=position.xy*length(instanceMatrix[0].xyz);
     gl_Position=projectionMatrix*mvPosition;
    `)
   }
   s.vertexShader='varying vec3 firPos;\n'+s.vertexShader.replace('#include <fog_vertex>','firPos=mvPosition.xyz;\n #include <fog_vertex>')
   s.fragmentShader='uniform float firCut,firPersp;uniform vec3 firEye;varying vec3 firPos;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(firCut>0.0 && firPos.z>firEye.z+.14){
       float ratio=firPersp>.5?firEye.z/min(-.01,firPos.z):1.0;
       vec2 q=(firPos.xy*ratio-firEye.xy)*vec2(.90,.8);
       float keep=smoothstep(1.38,2.2,length(q));
       if(keep<=fract(dot(floor(gl_FragCoord.xy),vec2(.754877666,.569840296)))) discard;
     }
   `)
  }
  return m
 }
}
