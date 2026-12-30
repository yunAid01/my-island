import * as T from 'three'
import {box,oval,shape,group} from '../pets/toys.ts'
import {waterparkDeck as deck} from '../../world/waterpark/waterpark.ts'
// Colours, water and the furniture that both halves of the park share.
export const cream=0xf4e5c4,wood=0xa86e48,teal=0x348d8a,navy=0x315966,coral=0xe77968,aqua=0x88dbd1
const round=new T.CylinderGeometry(1,1,1,14)
const torus=new T.TorusGeometry(.53,.105,8,28)
export const poolClock={value:0}
export function waterMaterial(){
 const mat=new T.MeshStandardMaterial({color:0x42c9d9,transparent:true,opacity:.42,roughness:.23,metalness:.03,depthWrite:false,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.parkTime=poolClock
  shader.vertexShader='varying vec2 poolUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\npoolUV=uv;')
  shader.fragmentShader='uniform float parkTime; varying vec2 poolUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uv=poolUV*vec2(34.,26.);
   float a=sin(uv.x+.7*sin(uv.y*.48+parkTime*.9)+parkTime*1.7);
   float b=sin(uv.y*.84+.74*sin(uv.x*.53-parkTime*.7)-parkTime*.98);
   float caustic=pow(max(0.,1.-abs(a+b)),12.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.98,.94),caustic*.24);
   diffuseColor.rgb*=.93+.07*sin(uv.x*.31+uv.y*.19+parkTime*.45);`)
 }
 mat.customProgramCacheKey=()=> 'seaside-pool-v2'
 return mat
}
export function slab(parent:T.Group,l:number,r:number,b:number,f:number){
 const cols=Math.max(1,Math.ceil((r-l)/.64)),rows=Math.max(1,Math.ceil((f-b)/1.0))
 const w=(r-l)/cols,d=(f-b)/rows
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
  box(parent,[0xddc59b,0xe5cea6,0xd6bd91][(i*7+j*5)%3]!,l+w*(i+.5),deck.y-.085,b+d*(j+.5),w-.014,.17,d-.016)
}
export function rail(root:T.Group,x0:number,z0:number,x1:number,z1:number,glass=false){
 const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(d/.82))
 for(let i=0;i<=n;i++){
  const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t
  box(root,cream,x,deck.y+.49,z,.12,.98,.12)
  box(root,navy,x,deck.y+1.02,z,.21,.09,.21)
 }
 for(const y of glass?[1.01]:[.42,1.01]){
  const b=box(root,glass?cream:teal,(x0+x1)/2,deck.y+y,(z0+z1)/2,d,.095,.095)
  b.rotation.y=-Math.atan2(z1-z0,x1-x0)
 }
}
export function lifering(root:T.Group,x:number,z:number){
 const ring=group(root,x,deck.y+.76,z)
 ring.rotation.y=Math.PI/2
 shape(ring,torus,coral,0,0,0,.62,.62,.62)
 for(let a=0;a<4;a++){
  const b=a*Math.PI/2
  const patch=box(ring,cream,.33*Math.cos(b),.33*Math.sin(b),0,.14,.15,.16)
  patch.rotation.z=b
 }
}
export function lounger(root:T.Group,x:number,z:number,color:number){
 const g=group(root,x,deck.y,z)
 for(const xx of [-.64,.64])for(const zz of [-.36,.36])box(g,wood,xx,.19,zz,.13,.37,.13)
 box(g,wood,0,.39,0,1.57,.13,.88)
 box(g,color,-.23,.49,0,.94,.15,.78)
 const back=box(g,color,.52,.65,0,.65,.142,.78);back.rotation.z=.57
 box(g,cream,.66,.79,0,.26,.11,.55).rotation.z=.57
}
export function umbrella(root:T.Group,x:number,z:number,c:number){
 shape(root,round,wood,x,deck.y+1.18,z,.055,2.36,.055)
 const g=group(root,x,deck.y+2.36,z)
 const cloth=new T.ConeGeometry(.88,.38,8)
 shape(g,cloth,c,0,.06,0)
 for(let i=0;i<8;i++){const a=i*Math.PI/4;oval(g,cream,.72*Math.cos(a),-.09,.72*Math.sin(a),.18,.10,.18)}
 oval(g,navy,0,.26,0,.085)
}
