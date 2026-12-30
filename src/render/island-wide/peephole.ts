import * as T from 'three'
import {cover} from '../people/walker-window.ts'

// A stippled round window in a roof or a wall, only between the lens and the
// friend behind it, so nobody disappears behind a station or under a coach roof.
export function peephole(){
 const cut={value:0},low={value:0},wide={value:1},friend={value:new T.Vector3()}
 let paint:T.Material|undefined
 function windowed(m:T.Material){
  const own=m.clone();own.customProgramCacheKey=()=>'rail-window'
  own.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{seeCut:cut,seeLow:low,seeWide:wide,seeFriend:friend})
   s.vertexShader='varying vec4 seeAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n seeAt=vec4(mvPosition.xyz,(modelMatrix*vec4(transformed,1.)).y);')
   s.fragmentShader='uniform float seeCut,seeLow,seeWide;uniform vec3 seeFriend;varying vec4 seeAt;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(seeCut>0.&&seeAt.w>seeLow){
     vec3 eye=(viewMatrix*vec4(seeFriend,1.)).xyz;
     if(seeAt.z>eye.z+.35){
      float ratio=isOrthographic?1.:eye.z/min(-.01,seeAt.z);
      float keep=smoothstep(.8*seeWide,1.55*seeWide,length(seeAt.xy*ratio-eye.xy))+1.-seeCut;
      if(keep<=fract(dot(floor(gl_FragCoord.xy),vec2(.754877666,.569840296))))discard;
     }
    }`)
  }
  return own
 }
 return {
  // Everything that is painted by the shared house kit in this model.
  open(root:T.Object3D){root.traverse(o=>{
   if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial))return
   if(o.name==='rail-glow'||o.name==='station-name')cover(o)
   else if(/^(station-body|coach-body|tunnel-ribs)$/.test(o.name))o.material=paint??=windowed(o.material)
  })},
  look(p:{x:number,y:number,z:number},amount:number,above:number,reach=1){wide.value=reach;cut.value=amount;low.value=p.y+above;friend.value.set(p.x,p.y+.95,p.z)}
 }
}
