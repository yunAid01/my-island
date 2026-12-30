import {shareShader} from '../crowd-batch/shared-shader.ts'
import * as T from 'three'

// One tile, four linear data channels. Generate it once, then let mipmaps
// fade fine fibres and pores with distance instead of evaluating noise per pixel.
let tile:T.DataTexture|undefined
export function grainTile(){
 if(tile)return tile
 const n=128,tau=Math.PI*2,{sin,cos}=Math
 const pixels=new Uint8Array(n*n*4)
 let seed=473
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)
 const grain=new Float32Array(n*n).map(random)
 function noise(x:number,y:number,width:number,height:number){
  const u=x*width,v=y*height,i=Math.floor(u),j=Math.floor(v)
  const at=(dx:number,dy:number)=>grain[((j+dy)&(height-1))*n+((i+dx)&(width-1))]!
  const mix=T.MathUtils.lerp
  return mix(mix(at(0,0),at(1,0),u-i),mix(at(0,1),at(1,1),u-i),v-j)
 }
 const byte=(v:number)=>Math.round(T.MathUtils.clamp(128+v,0,255))
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i/n,y=j/n,k=4*(j*n+i),fine=grain[k/4]!
  const warp=noise(x,y,4,4),broad=noise(x,y,8,8)
  const rings=tau*(7*y+.34*sin(tau*x)+.35*warp+.08*sin(tau*(3*x+y)))
  pixels[k]=byte(40*sin(rings)-32*cos(2*rings)+77*noise(x,y,8,64)+19*fine)
  pixels[k+1]=byte(96*broad+94*noise(x,y,32,32)+80*fine+48*warp)
  const curl=x+.024*sin(tau*(y*2+x))+.047*broad
  pixels[k+2]=byte(132*noise(curl,y,32,8)+104*noise(curl,y,64,16)+32*fine)
  const row=Math.floor(j/8),knit=i+Math.abs(j%8-4)*.65+row*4
  pixels[k+3]=byte(54*sin(tau*knit/8)+32*cos(tau*y*16)+62*noise(x,y,16,16)+24*fine)
 }
 tile=new T.DataTexture(pixels,n,n)
 tile.name='island-grain'
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 tile.generateMipmaps=true
 tile.minFilter=T.LinearMipmapLinearFilter
 tile.magFilter=T.LinearFilter
 tile.needsUpdate=true
 return tile
}

export const finishes={
 timber:{uv:'vec2(p.x+.45*p.z,p.y+p.z*.81)*vec2(.54,1.06)',sample:'mix(g.g*.31,g.r*.55,wood)'},
 stone:{uv:'vec2(p.x+.6*p.z,p.y-.69*p.z)*1.28',sample:'g.g*.43'},
 fur:{uv:'vec2(p.x+.71*p.z,p.y-.37*p.z)*1.84',sample:'g.b*.54'},
 cloth:{uv:'vec2(p.x+.58*p.z,p.y-.6*p.z)*2.2',sample:'g.a*.42'},
 hair:{uv:'vec2(p.x+.88*p.z,p.y+.26*p.z)*vec2(1.3,.74)',sample:'g.b*.42'}
} as const

export function textured(material:T.MeshStandardMaterial,kind:keyof typeof finishes){
 const {uv,sample}=finishes[kind]
 material.customProgramCacheKey=()=>'island-grain-'+kind
 material.onBeforeCompile=shader=>{
  shader.uniforms.islandGrain={value:grainTile()}
  shader.vertexShader='varying vec2 grainUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   {vec3 p=position;grainUV=${uv};}
  `)
  shader.fragmentShader='uniform sampler2D islandGrain; varying vec2 grainUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 g=texture2D(islandGrain,grainUV)-.5;
   ${kind==='timber'?'float wood=smoothstep(.015,.15,diffuseColor.r-diffuseColor.g)*smoothstep(.008,.12,diffuseColor.g-diffuseColor.b);':''}
   float grainTone=${sample};
   diffuseColor.rgb*=1.+grainTone;
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor-grainTone*.56,.12,1.);
  `)
 }
 shareShader(material)
 return material
}

export const buildingPaint=textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),'timber')
buildingPaint.name='house-paint'
export const firedStone=textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),'stone')
