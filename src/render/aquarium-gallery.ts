import * as T from 'three'
import type {fish} from '../world/fishing.ts'
import type {TankDesign} from '../world/aquarium-design.ts'
import {trophy} from './trophy.ts'
import {waterColumn,tunnel,reefGarden} from './aquarium-reef.ts'
import {whaleShark} from './aquarium-whale.ts'
import {oceanDecor} from './aquarium-decor.ts'
import {group} from './toys.ts'

type Specimen=typeof fish[number]

function shoal(scene:T.Scene){
 const vertices:number[]=[],colors:number[]=[]
 function tri(a:number[],b:number[],c:number[],color:number){
  const pigment=new T.Color(color)
  for(const v of [a,b,c]){
   vertices.push(...v)
   colors.push(pigment.r,pigment.g,pigment.b)
  }
 }
 for(const side of [-1,1]){
  const tip=[-.32,.016,0],spine=[-.071,.142,0],belly=[-.053,-.13,0]
  const gill=[-.088,.013,.068*side],end=[.197,0,0]
  tri(tip,spine,gill,0xffdc46);tri(tip,gill,belly,0xffecb1)
  tri(gill,spine,end,0xff9438);tri(gill,belly,end,0xffba3a)
  tri([.136,0,0],[.325,.12,side*.02],[.29,0,0],0xff9340)
  tri([.136,0,0],[.325,-.12,side*.02],[.29,0,0],0xed653c)
  tri([-.176,.059,.056*side],[-.227,.032,.056*side],[-.177,.003,.056*side],0x0a2943)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const school=new T.InstancedMesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),52)
 school.name='ocean-shoal';school.frustumCulled=false
 const q=new T.Object3D()
 school.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(school)
 for(let j=0;j<school.count;j++)school.setColorAt(j,new T.Color(j%5?0xfff7df:0xf7aeff))
 return (t:number)=>{
  for(let j=0;j<school.count;j++){
   const a=t*.145+Math.floor(j/13)*Math.PI/2+.061*(j%13)
   const r=7.39+1.018*Math.cos(j*6.08)
   q.position.set(Math.cos(a)*r,4.37+2.02*Math.cos(a*2+j*.077)+.64*Math.sin(j*7.38+t)+.24*Math.sin(j*2.75),-13+4.74*Math.sin(a)+.55*Math.cos(j))
   q.rotation.set(.11*Math.sin(j+t),Math.atan2(4.74*Math.cos(a),r*Math.sin(a))+.13*Math.sin(t*7.51+j*1.3),.16*Math.sin(t+j*2.6),'YXZ')
   q.scale.setScalar(.71+.22*Math.cos(j))
   q.updateMatrix();school.setMatrixAt(j,q.matrix)
  }
  school.instanceMatrix.needsUpdate=true
 }
}

export function oceanGallery(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.08,90)
 const glow=waterColumn(scene),arch=tunnel(scene),garden=reefGarden(scene)
 const decor=group(scene,0,0,-5.54)
 decor.name='ocean-decor'
 oceanDecor(decor)
 const shadow=new T.Mesh(new T.PlaneGeometry(6.1,3.08),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=2.0*uv-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.01,.12,.24,.49*(1.-smoothstep(.11,1.,dot(v,v))));}'
 }))
 shadow.rotation.x=-Math.PI/2
 scene.add(shadow)
 const shark=group(scene),swim=whaleShark(shark),school=shoal(scene)
 const focal=group(scene),show=trophy(focal)
 focal.name='ocean-donation'
 const rays=[-1,1].map(side=>{
  const part=group(scene),wave=trophy(part)
  return (time:number)=>{
   const phase=time*.25+side*1.69
   part.position.set(Math.cos(phase)*4.9,2.84+.37*Math.cos(phase*2.6),-8+2*Math.sin(phase))
   part.rotation.set(-.89+.21*Math.sin(phase),Math.atan2(2*Math.cos(phase),4.9*Math.sin(phase)),0,'YXZ')
   part.scale.setScalar(side===1?1.65:1.26)
   wave('산호가오리',side===1?0x8eacff:0x5cd9e9,time*.59+4)
  }
 })
 const rim=new T.PointLight(0xffde94,10,6)
 scene.add(rim)
 const underwater=new T.PointLight(0x7dfff2,13,10)
 underwater.position.set(0,3.7,-1)
 scene.add(underwater)
 function animate(t:number,aspect:number,state:TankDesign,stock:readonly Specimen[],focus:number,pan=0){
  const narrow=Math.min(1,aspect/1.25)
  if(camera.aspect!==aspect||camera.fov===56){
   camera.aspect=aspect;camera.fov=53+31*(1-narrow)
   camera.updateProjectionMatrix()
  }
  const xLimit=Math.max(.88,Math.min(3.8,aspect*2.39))
  const width=6*Math.tan(camera.fov*Math.PI/360)*aspect
  camera.position.set(.46*pan,2.13,6)
  camera.lookAt(pan*2.85,2.36,-6)
  arch.scale.set(width/3.98,1.04+.43*(1-narrow),1)
  decor.position.x=(state.place-1)*xLimit
  decor.children.forEach((obj,i)=>{obj.visible=i===state.decor})
  shadow.position.set(decor.position.x,-.02,-5.54)
  rim.position.set(decor.position.x-1,2.21,-4.23)
  glow(t,state.light,aspect);school(t);garden(t,state.garden)
  const a=t*.136-.076
  shark.position.set(-Math.sin(a)*5.67,4.62+.34*Math.sin(t*.48),-9.42+2.79*Math.cos(a))
  shark.rotation.set(.065*Math.sin(1.76*a),Math.atan2(-2.79*Math.sin(a),5.67*Math.cos(a)),-.068*Math.cos(t*.46),'YXZ')
  swim(t)
  for(const ray of rays)ray(t)
  const spec=stock[focus]
  focal.visible=!!spec
  if(spec){
   const phase=t*.35
   focal.position.set(-Math.sin(phase)*Math.min(2.49,width*.52),2.26+.23*Math.cos(t),-3.66+.7*Math.cos(phase))
   focal.rotation.set(/가오리|넙치|가자미/.test(spec.name)?-.48:0,Math.atan2(-.7*Math.sin(phase),2.49*Math.cos(phase)),.09*Math.cos(phase*2),'YXZ')
   focal.scale.setScalar(1.66+.006*spec.size)
   show(spec.name,spec.color,t*.68+3)
  }
 }
 return {animate,scene,camera}
}
