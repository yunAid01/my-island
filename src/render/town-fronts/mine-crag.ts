import * as T from 'three'
import {block,carveOut,melt,sculpt,type Field} from '../soft-form.ts'
import {mix} from '../animal-crew.ts'

// The same sedimentary rock as the waterfall's eastern banks, not a separate
// little snowy boulder. Roof beds reach the surveyed bank at z=-55.7m.
// Their underside preserves the existing narrow passage behind the mine.
const stoneSkin=new T.MeshStandardMaterial({vertexColors:true,roughness:.93})
stoneSkin.customProgramCacheKey=()=>'mine-bedrock-v1'
stoneSkin.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 bedrock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbedrock=position;')
 s.fragmentShader='varying vec3 bedrock;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float strata=bedrock.y*6.8+sin(bedrock.x*.76+bedrock.z*.43)*1.3+bedrock.x*.25;
  float seam=smoothstep(.65,.98,sin(strata));
  float chip=.5+.5*sin(2.7*bedrock.x+8.9*bedrock.y)*sin(3.*bedrock.z-5.7*bedrock.y);
  diffuseColor.rgb*=1.-seam*(.055+.12*chip)+.045*chip;
 `)
}
export function mineCrag(){
 const mass=melt(.13,
  block(-.2,.75,-.35,3.75,.95,2.35,.25),block(.3,2.0,-.75,2.85,.75,1.75,.25),block(-.55,3.15,-1.0,1.75,.6,1.15,.21),
  block(0,1.5,1.25,1.95,1.55,.95,.22),block(-3.1,.7,.9,1.0,.8,1.15,.25,.12),
  block(3.1,.55,.75,.95,.7,1.1,.21,-.15),block(2.35,1.55,-.2,1.2,.6,1.35,.2),
  // Upper bed joins the crag to the existing falls' solid boulders.
  // Rock extends above the old blocked footprint only at standing clearance.
  block(-.68,3.22,-2.18,2.28,.54,1.50,.18,-.06),
  block(-.87,3.51,-4.12,1.81,.57,1.82,.20,.04),
  block(-1.25,3.75,-6.03,1.66,.67,1.82,.24,-.05),
  block(-1.80,3.88,-7.36,1.36,.57,1.1,.2,.08),
  // Successive rear beds rise into the waterfall cliff, each with a
  // different face and inset. No freestanding heap over the doorway.
  block(-.46,3.77,-2.55,2.52,.66,2.05,.17,-.045),
  block(-.77,4.55,-4.08,2.24,.72,2.24,.21,.055),
  block(-1.31,5.38,-5.38,1.98,.76,2.10,.19,-.09),
  block(-1.65,6.18,-6.82,1.72,.76,1.72,.21,.035),
  // Offset shoulders interrupt the stair-like front profile. The western
  // face is keyed into the adjacent plunge-pool bank, not perched on a post.
  block(-2.15,4.11,-3.96,1.86,1.05,2.18,.23,.095),
  block(-2.31,5.23,-5.43,1.89,1.18,2.05,.23,-.115),
  block(.95,4.36,-4.56,1.52,1.25,2.10,.21,.09),
  block(.48,5.54,-6.31,1.57,1.18,1.84,.22,.07))
 const worn:Field=(x,y,z)=>mass(x,y,z)+.032*Math.sin(2.4*x+1.2*z+2.1*y)+.038*Math.sin(y*6.8+.6*Math.sin(x*1.1+z*.8))
 const rock=carveOut(worn,block(0,.9,2.2,1.15,1.35,1.7,.12),.06)
 const paint=(x:number,y:number,z:number)=>{
  const band=.5+.5*Math.sin(y*6.8+.8*Math.sin(x*.76)+.6*Math.cos(z*.43))
  const shade=.56+.44*band
  let c=mix(0x807b76,0x918279,shade)
  c=mix(c,0x958375,.27*Math.max(0,1-y))
  const e=.079,up=(rock(x,y+e,z)-rock(x,y-e,z))/(2*e)
  const patch=.5+.5*Math.sin(x*1.3+Math.cos(z*.88)*1.8)
  if(up>.55&&patch>.27)c=mix(c,0x809b5e,Math.min(.88,(up-.55)*2.7)*patch)
  return c
 }
 // The SDF was originally sampled at scale 3. Sample the larger roof
 // at equivalent world density, offset to keep it inside the sculpt table.
 const n=4,shift=-2.8
 const small:Field=(x,y,z)=>rock(x*n,y*n,z*n+shift)/n
 const geometry=sculpt([{form:small,paint:(x,y,z)=>paint(x*n,y*n,z*n+shift),cell:.049}]).scale(n,n,n).translate(0,0,shift)
 const mesh=new T.Mesh(geometry,stoneSkin);mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
