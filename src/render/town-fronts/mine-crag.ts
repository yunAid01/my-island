import * as T from 'three'
import {block,carveOut,melt,sculpt,type Field} from '../parts/soft-form.ts'
import {mix} from '../people/animal-crew.ts'

// The lintel and jambs are cut into the waterfall’s east wall.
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
 const mass=melt(.14,
  // Backfill the recess between the two banks with one bed of stone.
  block(-.3,1.44,-.05,3.78,1.69,2.12,.28),
  block(-2.67,1.25,.67,1.28,1.55,1.68,.24,.06),
  block(2.86,.82,.31,1.1,1.12,1.65,.24,-.12),
  block(-.45,2.75,-.19,3.51,1.12,2.44,.23,.035),
  block(-1.2,4.02,-.47,2.91,1.21,2.45,.27,-.052),
  block(1.57,3.84,-.93,1.77,1.37,2.52,.21,.11),
  block(-.54,5.88,-1.39,3.15,1.04,2.55,.24,-.035))
 const worn:Field=(x,y,z)=>mass(x,y,z)+.032*Math.sin(2.4*x+1.2*z+2.1*y)+.038*Math.sin(y*6.8+.6*Math.sin(x*1.1+z*.8))
 const rock=carveOut(worn,block(0,1.2,2.2,1.56,1.73,1.7,.16),.06)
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
