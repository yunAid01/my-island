import {nearPond} from '../world/waters.ts'
import * as T from 'three'
import {homeHeight,groves,bridge,coast} from '../world/home.ts'
import {batch,box,group,oval,shape} from './toys.ts'

// A travelling gust reaches nearby objects together. Roots stay pinned.
const gust=`
float breeze(vec2 p,float seconds){
 float phase=dot(p,vec2(.81,.39))-seconds*2.18;
 float gust=.55+.45*sin(phase*.46+sin(p.y*.42));
 return .18+gust*(.6+.39*sin(phase)+.18*cos(3.*phase+.77*p.x));
}`
export function breeze(scene:T.Scene){
 const time={value:0}
 const grassRoot=group(scene)
 const geo=new T.BufferGeometry()
 const positions:number[]=[],colors:number[]=[],weights:number[]=[]
 let state=9402
 function random(){state=Math.imul(state,1664525)+1013904223>>>0;return state/4294967296}
 const base=new T.Color(0x56983d),tip=new T.Color(0xc9e866)
 for(let k=0;k<6100;k++){
  const x=random()*40-20,z=random()*40-20
  const y=homeHeight(x,z),r=Math.hypot(x,z)
  if(nearPond(x,z,3.4)||y<-.06||r<4||bridge(x,z)||Math.abs(x)<1.65&&z>0||Math.abs(x)<6&&z<1&&z>-6)continue
  const patch=Math.sin(1.8*x+Math.cos(z))+Math.cos(z*1.6+.8*x)
  if(patch<-.38||y>2)continue
  for(let i=0;i<6;i++){
   const a=random()*6.28,u=x+random()*.31,v=z+random()*.31
   const b=homeHeight(u,v)-.026,w=.024+random()*.032,h=.11+.055*patch+.18*random()
   const dx=w*Math.cos(a),dz=w*Math.sin(a)
   positions.push(u-dx,b,v-dz,u+dx,b,v+dz,u+dz*2,b+h,v-dx*2)
   weights.push(0,0,h)
   const c=tip.clone().lerp(base,random()*.51)
   colors.push(...base.toArray(),...base.toArray(),...c.toArray())
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('flex',new T.Float32BufferAttribute(weights,1))
 const mat=new T.ShaderMaterial({
  uniforms:{time},side:T.DoubleSide,vertexColors:true,
  vertexShader:`
  uniform float time;
  attribute float flex;
  varying vec3 tint;
  ${gust}
  void main(){
   vec3 p=position;
   float drift=breeze(p.xz,time);
   p.xz+=vec2(1.,.42)*flex*drift*.73;
   p.y-=flex*.18*drift*drift;
   tint=color*(1.+flex*.41*drift);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  varying vec3 tint;
  void main(){
   gl_FragColor=vec4(tint,1.);
   #include <colorspace_fragment>
  }`
 })
 grassRoot.add(new T.Mesh(geo,mat))
 const root=group(scene)
 const trunk=new T.CylinderGeometry(.17,.3,2.3,9)
 const leaf=new T.SphereGeometry(1,8,6)
 for(const [x,z] of groves){
  const g=group(root,x,homeHeight(x,z),z)
  g.scale.set(.4,.76,.4).multiplyScalar(.86+random()*.33)
  shape(g,trunk,0x875332,0,1,0)
  for(let i=0;i<6;i++){
   const a=i*1.257,r=i===5?0:.82
   const y=i===5?3.25:2.25+.2*random()
   const b=group(g,r*Math.cos(a),y,r*Math.sin(a))
   oval(b,0x428849,0,0,0,.96,.84,.97)
   for(let j=0;j<19;j++){
    const theta=j*2.4
    const dy=random()*1.37-.41,d=Math.sqrt(1-dy*dy)
    shape(b,leaf,dy>.49?0x89bd40:j%2?0x67af43:0x47984d,d*Math.cos(theta)*.86,dy*.93,d*Math.sin(theta)*.86,.332,.238,.34)
   }
  }
 }
 for(let i=-11;i<=11;i++){
  const x=i*.312
  box(root,i%2?0xb67646:0xc08852,-11.5+x,.1+.16*Math.cos(x*.45),0,.302,.13,2.02)
  if(i%5===0)for(const s of [-1,1]){
   box(root,0x965530,-11.5+x,.12,s*1.03,.19,1.7,.19)
   box(root,0xf4be76,-11.5+x,.99,s*1.03,.23,.09,.23)
  }
 }
 for(const s of [-1,1])box(root,0x824d30,-11.5,.83,s*1.03,6.52,.14,.13)
 for(let i=0;i<110;i++){
  const a=i*2.39996,r=coast(a)-.71-random()*1.15,x=r*Math.cos(a),z=r*Math.sin(a)
  const y=homeHeight(x,z)
  if(y<-.69)continue
  const shell=group(root,x,y+.037,z)
  shell.rotation.y=a
  if(i%5===0){
   for(let j=0;j<5;j++){
    const ray=group(shell);ray.rotation.y=j*1.257
    shape(ray,leaf,0xf77b51,.11,.016,0,.144,.046,.052)
   }
  }else shape(shell,leaf,i%3?0xffefcb:0xf8bba0,0,0,0,.095,.051,.071)
 }
 batch(root)
 const leaves=new Set([0x428849,0x89bd40,0x67af43,0x47984d,0x459953,0x5fa947,0x76bb48,0xf74e3d,0xff9184,0xfffbe5,0xffbf28,0x4a9d4a])
 scene.traverse(o=>{
  if(!(o instanceof T.InstancedMesh)||!leaves.has(o.material.color.getHex()))return
  const m:T.MeshStandardMaterial=o.material.clone()
  o.material=m
  m.onBeforeCompile=shader=>{
   shader.uniforms.windTime=time
   shader.vertexShader='uniform float windTime;\n'+gust+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 sway=vec3(.098,-.018,.04)*breeze(world.xz,windTime)*smoothstep(.02,2.1,world.y+.6);
    transformed+=inverse(mat3(instanceMatrix))*sway;
   `)
  }
 })
 return (t:number)=>{time.value=t}
}
