import * as T from 'three'
import {retreats} from '../../world/travel/retreat.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {carve,type Cut} from './carvings.ts'
import {shape,group,box,batch} from '../pets/toys.ts'

const {PI,sin,cos}=Math
const vault=new T.PlaneGeometry(3.34,4.21)
const prism=new T.OctahedronGeometry(1)
const sides=[-1,1]
const wedge=(()=>{
 const q=new T.Shape()
 const a=PI/34-.004
 q.moveTo(-sin(a)*1.61,cos(a)*1.61)
 q.lineTo(-sin(a)*2.31,cos(a)*2.31)
 q.lineTo(sin(a)*2.31,cos(a)*2.31)
 q.lineTo(sin(a)*1.61,cos(a)*1.61)
 q.closePath()
 const block=new T.ExtrudeGeometry(q,{depth:.86,bevelSize:.006,bevelThickness:.016,bevelSegments:1})
 return block.translate(0,0,-.43)
})()
const gemRing=new T.TorusGeometry(1,.045,6,48)
const brass=0xd49f59,cream=0xffecaf,shadow=0x2e2946
// The face is recessed from the walkway. The fluted piers, imposts and
// voussoirs all live inside the old fenced plot, including the corner stones.
export function archway(base:T.Group,id:IslandId,emblem:Cut){
 const {color,accent}=retreats[id]
 const gate=group(base,0,0,-.59),stone=group(gate)
 const slate=new T.Color(color).lerp(new T.Color(0x37334c),.82).getHex()
 const ash=new T.Color(color).lerp(new T.Color(0x968e99),.68).getHex()
 const block=(c:number,x:number,y:number,w:number,h:number,d:number,z=0)=>box(stone,c,x,y,z,w,h,d)
 for(const s of sides){
  const x=2.48*s
  block(slate,x,2.23,1.64,4.52,1.18)
  for(const [y,w,h,d,c] of [[.14,2.03,.33,1.59,shadow],[.38,1.88,.16,1.49,ash],[.51,1.7,.1,1.48,brass],
   [2.36,1.86,.28,1.55,ash],[2.53,1.95,.08,1.58,brass],[4.33,1.88,.29,1.46,ash]] as const)
   block(c,x,y,w,h,d)
  for(const side of sides){
   const u=x+side*.545
   block(ash,u,1.47,.36,1.97,.24,.678)
   for(let j=-1;j<=1;j++)block(slate,u+j*.11,1.42,.043,1.43,.052,.8)
   for(const y of [.64,2.1])block(brass,u,y,.46,.142,.37,.66)
   block(ash,u,3.54,.38,1.22,.31,.58)
   block(brass,u,3.54,.075,1.17,.043,.756)
  }
  block(shadow,x,1.41,.67,1.61,.13,.61)
  block(color,x,1.41,.49,1.46,.13,.64)
  for(const y of [.89,1.98])carve('spark',stone,cream,x,y,.73,.077,.113,.033)
  carve(emblem,stone,accent,x,1.45,.73,.212,.267,.081)
  // Corbelled shoulders and side spires frame the floating compass.
  for(let j=0;j<3;j++)block(j===1?brass:slate,s*(2.82-j*.32),4.84+j*.18,1.02,.195,1.12)
  block(shadow,2.92*s,5,.54,.2,.61)
  shape(stone,prism,accent,2.92*s,5.47,0,.224,.511,.22)
  for(const sign of sides)shape(stone,prism,brass,(2.92+sign*.229)*s,5.31,0,.112,.326,.12).rotation.z=-.21*s*sign
  for(let j=0;j<4;j++)block(j%2?brass:ash,1.63*s,.3+j*.619,.096,.611,.94)
 }
 for(let i=-8;i<=8;i++){
  const a=i*PI/17
  const node=group(stone,0,2.49,0)
  node.rotation.z=-a
  shape(node,wedge,i?i%2?ash:slate:brass,0,0,0,1,1,i?1.66:2)
  if(!i)continue
  shape(node,prism,i%2?cream:accent,0,1.89,.743,.087,.161,.061)
  box(node,brass,0,1.645,.75,.287,.052,.057)
 }
 for(const [y,w,h,d,c] of [[4.58,6.92,.22,1.68,shadow],[4.728,7.09,.085,1.72,brass],[4.86,6.8,.18,1.55,ash]] as const)
  block(c,0,y,w,h,d)
 block(shadow,0,5.038,3.96,.23,1.09)
 for(const s of sides){
  block(brass,s*1.02,5.303,2.313,.114,1.23).rotation.z=-s*.266
  block(ash,s*.81,5.192,1.77,.24,1.128).rotation.z=-s*.243
 }
 for(const s of sides)block(ash,0,.041,3.34,.13,.621,s*.306)
 batch(stone,true)
 const compass=group(gate,0,5.43,.83)
 compass.name='retreat-compass'
 shape(compass,gemRing,brass,0,0,0,.67,.67,.67)
 shape(compass,gemRing,accent,0,0,0,.491,.491,.51)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  shape(compass,prism,i%3?cream:accent,sin(a)*.665,cos(a)*.665,0,i%3?.046:.107,i%3?.086:.23,.09).rotation.z=-a
 }
 batch(compass)
 const sigil=carve(emblem,gate,cream,0,5.43,.87,.326,.346,.11)
 const glow=new T.ShaderMaterial({
  uniforms:{hue:{value:new T.Color(color)},rim:{value:new T.Color(accent)},time:{value:0},near:{value:0}},
  side:T.DoubleSide,
  vertexShader:`varying vec2 tex;
   void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 tex;
   uniform vec3 rim,hue;
   uniform float time,near;
   void main(){
    vec2 p=vec2(2.*tex.x-1.,2.55*tex.y-1.51);
    float edge=length(vec2(p.x,max(p.y,0.)));
    if(edge>1.)discard;
    vec2 q=(p+vec2(0.,.245))*vec2(1.,.81);
    float a=atan(q.y,q.x+.0001),r=length(q),t=time*.56;
    float swirl=4.*a+13.*r-2.*t+.86*sin(a*3.+r*5.+t);
    float bands=.5+.5*sin(swirl);
    float mist=.5+.5*sin(6.*q.y+5.*q.x+bands*3.+t);
    vec3 light=vec3(.017,.008,.059)+mix(.24*hue,rim,bands*.38)*mist*(.23+near*.58);
    light+=(.13+.24*near)*rim*pow(bands,7.)*smoothstep(.05,.67,r);
    float runes=step(.38,cos(24.*a+2.*t));
    float halo=1.-smoothstep(.005,.016,abs(r-.73));
    float ticks=1.-smoothstep(.012,.042,abs(r-.653));
    float glints=pow(.5+.5*cos(a*9.-t*3.),45.)*pow(.5+.5*sin(41.*r+4.*t),13.);
    light+=rim*(.47*halo+runes*ticks+.87*glints)*(.47+.94*near);
    light+=rim*((.76+near)*smoothstep(.82,1.,edge)+.24*pow(1.-tex.y,11.));
    float star=abs(q.x*q.y)*54.+r*r*2.9;
    light+=mix(rim,vec3(1.),.64)*(1.-smoothstep(.0,.44,star))*(.5+1.34*near);
    gl_FragColor=vec4(light,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const portal=new T.Mesh(vault,glow)
 portal.name='retreat-portal'
 portal.position.set(0,2.105,0)
 gate.add(portal)
 return {
  tick(t:number,dist:number){
   const near=1-T.MathUtils.smoothstep(dist,2.4,8)
   glow.uniforms.time!.value=t
   glow.uniforms.near!.value=near
   sigil.position.y=compass.position.y=5.46+.064*sin(t*1.69)+.16*near
   compass.rotation.z=.24*t+near*PI/3
   sigil.rotation.y=.36*sin(t*1.08)
  },
  dispose:()=>glow.dispose()
 }
}
