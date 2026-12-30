import * as T from 'three'
import {archY,crossing} from '../../world/homestead/lighthouse.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {tideLine} from '../../world/harbor/marina.ts'
import type {Joiner} from '../parts/house-kit.ts'
const {from,to,half,z}=crossing,long=to-from,wide=half+.42
const feet=-9,bays=3,bay=long/bays,r=bay/2-1.15,spring=.6,tall=4.7
export const masonrySize={width:512,height:256} as const
const clamp=(n:number)=>Math.max(0,Math.min(255,Math.round(n)))
const mod=(n:number,d:number)=>(n%d+d)%d
// A single small deterministic tile: staggered limestone courses, recessed
// warm mortar, softly worn edges and fine mineral grain. No external asset.
export function bridgeMasonryPixels(){
 const {width:w,height:h}=masonrySize,color=new Uint8Array(w*h*4),relief=new Uint8Array(w*h*4)
 const stone=[225,215,196],mortar=[170,161,148]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const row=Math.floor(y/64),v=y%64,block=Math.floor(mod(x+(row%2)*64,w)/128)
  const u=mod(x+(row%2)*64+Math.sin(y*.13+block*.8+row*.35)*.55,128)
  const edge=Math.min(u,128-u,v,64-v)
  const joint=T.MathUtils.smoothstep(edge,1.8,4.7)
  const mineral=.56*Math.sin(x*.23+y*.17)+.29*Math.sin(x*.89-y*.77)+.15*Math.sin(x*1.91+y*2.17)
  const tone=6*Math.sin((block+row*4)*2.399)+4*Math.cos(row*2.3)+mineral*5.5
  const bevel=joint*(1-T.MathUtils.smoothstep(edge,4.7,9.4))*(v<9?6:-5)
  const i=(y*w+x)*4
  for(let c=0;c<3;c++)color[i+c]=clamp(mortar[c]!+(stone[c]!+tone+bevel-mortar[c]!)*joint+mineral*2)
  color[i+3]=255
  const bump=clamp(48+joint*(166+mineral*11));relief[i]=relief[i+1]=relief[i+2]=bump;relief[i+3]=255
 }
 return {color,relief}
}
function texture(data:Uint8Array,srgb=false){
 const map=new T.DataTexture(data,masonrySize.width,masonrySize.height,T.RGBAFormat)
 if(srgb)map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.25,.5)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return map
}
export function bridgeStoneMaterial(){
 const {color,relief}=bridgeMasonryPixels()
 const m=new T.MeshStandardMaterial({map:texture(color,true),bumpMap:texture(relief),bumpScale:.048,roughness:.92,metalness:0})
 m.customProgramCacheKey=()=>'bridge-limestone-wet-v1'
 m.onBeforeCompile=s=>{
  s.uniforms.bridgeWaterline={value:tideLine}
  s.vertexShader='varying float bridgeHeight;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbridgeHeight=position.y;')
  s.fragmentShader='varying float bridgeHeight;uniform float bridgeWaterline;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float dryStone=smoothstep(bridgeWaterline-.4,bridgeWaterline+1.2,bridgeHeight);
   diffuseColor.rgb*=mix(vec3(.54,.58,.57),vec3(1.),dryStone);
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.72,roughnessFactor,dryStone);')
 }
 return m
}
// Exact original arched support silhouette and bed, now kept as one textured
// mesh. The walkway, collision, lights and saved coordinates are unchanged.
export function bridgeBody(parent:T.Object3D){
 const side=new T.Shape();side.moveTo(0,feet);side.lineTo(0,highlandLevel-.18)
 for(let i=1;i<=30;i++)side.lineTo(long*i/30,highlandLevel+archY(from+long*i/30)-.18)
 side.lineTo(long,feet)
 for(let i=bays-1;i>=0;i--){const c=(i+.5)*bay;side.lineTo(c+r,feet);side.lineTo(c+r,spring);side.absellipse(c,spring,r,tall,0,Math.PI,false,0);side.lineTo(c-r,feet)}
 side.closePath()
 const g=new T.ExtrudeGeometry(side,{depth:wide*2,bevelEnabled:false,curveSegments:22})
 const body=new T.Mesh(g,bridgeStoneMaterial());body.name='bridge-stone'
 body.position.set(from,0,z-wide);body.castShadow=body.receiveShadow=true;parent.add(body);return body
}
// Actual radial voussoir wedges, not disconnected rectangular blocks.
export function bridgeArchTrim(k:Joiner){
 const tones=[0xe3d6bc,0xf0e3cb,0xd0c0a3,0xd9cbb2]
 for(let i=0;i<bays;i++){
  const c=from+(i+.5)*bay
  for(const s of [-1,1])for(let j=0;j<17;j++){
   const key=j===8,out=key?.62:.43,a=j/17*Math.PI+.008,b=(j+1)/17*Math.PI-.008
   const point=(t:number,d:number)=>new T.Vector2((r+d)*Math.cos(t),(tall+d)*Math.sin(t))
   const wedge=new T.Shape([point(a,.035),point(b,.035),point(b,out),point(a,out)])
   const g=new T.ExtrudeGeometry(wedge,{depth:.15,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:1,steps:1})
   k.put(g,key?0xf1dfb9:tones[(i+j*3)%4]!,c,spring,z+s*wide+(s<0?-.15:0),undefined,.045);g.dispose()
  }
 }
 // A dressed stringcourse traces the path crown and gives a real shadow line
 // below the parapet while retaining its original dimensions.
 for(const s of [-1,1])for(let i=0;i<22;i++){
  const run=long/22,x=from+(i+.5)*run,y=highlandLevel+archY(x)
  const tilt=Math.atan2(archY(x+.2)-archY(x-.2),.4)
  k.box(0xc7b89e,x,y-.54,z+s*(wide+.045),run-.018,.18,.12,{rz:tilt},.035)
  k.box(0xe8dcc5,x,y-.36,z+s*(wide+.065),run-.018,.17,.16,{rz:tilt},.035)
 }
}
