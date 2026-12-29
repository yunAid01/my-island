import * as T from 'three'
import {treePaint} from '../farming/tree-finish.ts'

export type Breeze={time:{value:number},gust:string}
// Crowns lean with the same travelling gust as the grass. Roots stay pinned.
function sway(material:T.MeshStandardMaterial,wind:Breeze|undefined,name:string){
 if(!wind)return material
 const finish=material.onBeforeCompile
 material.customProgramCacheKey=()=>name+':'+wind.gust
 material.onBeforeCompile=(shader,renderer)=>{
  finish.call(material,shader,renderer)
  shader.uniforms.windTime=wind.time
  shader.vertexShader='uniform float windTime;\n'+wind.gust+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 localTree=(instanceMatrix*vec4(position,1.)).xyz;
   float wind=breeze(localTree.xz,windTime)*smoothstep(1.5,8.6,position.y);
   transformed+=inverse(mat3(instanceMatrix))*vec3(.067,-.014,.029)*wind;
  `)
 }
 return material
}
export function treeMaterials(wind?:Breeze){
 const wood=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,shadowSide:T.BackSide})
 // Single fronds have no far side to cast the shadow for them.
 const palm=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide,shadowSide:T.DoubleSide})
 const fruit=treePaint.clone();fruit.onBeforeCompile=treePaint.onBeforeCompile;fruit.customProgramCacheKey=()=>'orchard-v1'
 return {wood:sway(wood,wind,'woodland-wind'),palm:sway(palm,wind,'woodland-wind'),fruit:sway(fruit,wind,'fruit-wind')}
}
