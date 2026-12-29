import * as T from 'three'
import {sharesShader} from './shared-shader.ts'

// Larger things are scenery with their own savings.
export const partLimit=2600,copyLimit=16
const plainMaps=['normalMap','bumpMap','displacementMap','roughnessMap','metalnessMap','emissiveMap','aoMap','alphaMap','envMap','lightMap'] as const

// Whatever two materials must agree on to be drawn together. Colour, roughness and
// metalness are left out: every part carries its own.
export function family(m:T.Material):string|undefined{
 if(m.type!=='MeshStandardMaterial'||!(m instanceof T.MeshStandardMaterial)||!sharesShader(m))return
 if(m.transparent||m.opacity!==1||!m.visible||m.wireframe||m.alphaTest||m.alphaHash||m.stencilWrite||m.clippingPlanes?.length||m.blending!==T.NormalBlending)return
 if(m.name==='house-paint'||m.name==='orchard-bark-leaves-fruit'||plainMaps.some(k=>m[k]))return
 return [m.customProgramCacheKey(),m.map?.uuid,m.emissive.getHex(),m.emissiveIntensity,m.side,m.shadowSide,m.flatShading,
  m.depthTest,m.depthWrite,m.depthFunc,m.colorWrite,m.polygonOffset&&[m.polygonOffsetFactor,m.polygonOffsetUnits],m.toneMapped,m.dithering,m.fog].join('|')
}
// Cheap enough to ask of every material in every frame.
export function lookOfPaint(){
 const last=new WeakMap<T.Material,{at:number,key:string|undefined,state:unknown[]}>()
 return (material:T.Material,now:number)=>{
  const m=material as T.MeshStandardMaterial,known=last.get(m)
  if(known?.at===now)return known.key
  const e=m.emissive,state=[m.version,m.transparent,m.opacity,m.visible,m.side,m.map,m.emissiveIntensity,m.depthWrite,m.onBeforeCompile,e?.r,e?.g,e?.b]
  if(known&&state.every((v,i)=>v===known.state[i])){known.at=now;return known.key}
  const key=family(m);last.set(m,{at:now,key,state})
  return key
 }
}

const own=['onBeforeRender','onAfterRender','onBeforeShadow','onAfterShadow'] as const
export function partable(o:T.Mesh){
 const g=o.geometry,p=g.attributes.position
 return !!p&&!!g.attributes.normal&&p.count<=partLimit&&!Array.isArray(o.material)&&!(o as T.Mesh&{isSkinnedMesh?:true}).isSkinnedMesh&&
  !(o as T.Mesh&{isBatchedMesh?:true}).isBatchedMesh&&!o.renderOrder&&!o.customDepthMaterial&&!Object.keys(g.morphAttributes).length&&
  g.drawRange.start===0&&g.drawRange.count===Infinity&&!own.some(k=>Object.hasOwn(o,k))&&
  !(o instanceof T.InstancedMesh&&(o.count>copyLimit||o.instanceColor||o.morphTexture))
}
// Goes up whenever somebody rewrites the shape.
export function shapeVersion(g:T.BufferGeometry){
 let n=(g.index?.version??0)
 for(const k of ['position','normal','color','uv']){const a=g.attributes[k];if(a)n+=(a as T.BufferAttribute).version??0}
 return n
}
