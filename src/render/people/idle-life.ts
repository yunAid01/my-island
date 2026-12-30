import * as T from 'three'
import {shareShader,sharesShader} from '../crowd-batch/shared-shader.ts'

const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
// Every few seconds a standing character glances to one side, holds for a
// moment and turns back. The seed keeps neighbours out of step.
export function idleGlance(t:number,seed:number){
 const period=5.3+seed*1.7,u=(t+seed*2.9)%period
 const n=Math.floor((t+seed*2.9)/period)
 const side=(n*7+seed*3)%3===0?-1:1
 const turn=ease((u-3.2)/.35)*(1-ease((u-4.6)/.4))
 return side*.42*turn
}
// Squash as the foot lands, stretch on the passing pose. Volume is kept
// (x*x*y=1) and an idle body is exactly neutral.
export function stepSquash(rise:number,weight:number){
 if(weight<=0)return {x:1,y:1}
 const y=1+1.4*rise-.03*weight
 return {x:1/Math.sqrt(y),y}
}
// A plush finish for characters: a soft warm rim where the surface turns
// away from the camera, and on hair a bright sheen band near the crown.
// Materials are patched in place, so outfit and sleeve tints keep working.
type Kind='cloth'|'hair'
export function plush<M extends T.Material>(m:M,kind:Kind):M{
 if(!(m instanceof T.MeshStandardMaterial)||m.userData.plush)return m
 m.userData.plush=kind
 const common=sharesShader(m),before=m.onBeforeCompile.bind(m)
 m.onBeforeCompile=(shader,renderer)=>{
  before(shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.93,.85)*pow(1.-facing,2.6)*${kind==='hair'?'.32':'.42'};
   ${kind==='hair'?'float band=smoothstep(.35,.6,normal.y)*(1.-smoothstep(.62,.9,normal.y));totalEmissiveRadiance+=vec3(.16,.14,.13)*band*facing;':''}`)
 }
 if(common)shareShader(m)
 const key=m.customProgramCacheKey.bind(m)
 m.customProgramCacheKey=()=>key()+'|plush-'+kind
 m.needsUpdate=true
 return m
}
export function plushCharacter(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  for(const m of Array.isArray(o.material)?o.material:[o.material])plush(m,(m.name??'').startsWith('hair:')?'hair':'cloth')
 })
}
