import * as T from 'three'
import {fish} from '../../../world/fishing/catalog/fishing.ts'
import type {TankDesign} from '../../../world/fishing/aquarium/aquarium-design.ts'
import {trophy} from '../../shops/trophy.ts'
import {waterColumn,tunnel,reefGarden} from './aquarium-reef.ts'
import {whaleShark} from './aquarium-whale.ts'
import {oceanDecor} from './aquarium-decor.ts'
import {group} from '../../pets/toys.ts'
import {extendOceanTunnel,wetHabitats} from './aquarium-habitats.ts'
type Specimen=typeof fish[number]
// Each pod follows its own course. Its swimmers share a single moving
// specimen rig including its fins, gills, patterns and body deformation.
function pod(scene:T.Scene,spec:Specimen,index:number){
 const leader=new T.Group(),swim=trophy(leader)
 const copies=13,batches:{source:T.Mesh,mesh:T.InstancedMesh}[]=[]
 swim(spec.name,spec.color,4)
 leader.traverseVisible(source=>{
  if(!(source instanceof T.Mesh))return
  const mesh=new T.InstancedMesh(source.geometry,source.material,copies)
  if(source.name==='specimen-skin')mesh.name=index?'ocean-shoal-'+index:'ocean-shoal'
  mesh.userData.species=spec.name
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  batches.push({source,mesh})
  scene.add(mesh)
 })
 const q=new T.Object3D(),combined=new T.Matrix4()
 return (t:number)=>{
  swim(spec.name,spec.color,4+t*(.78+.048*index)+.84*index)
  leader.updateMatrixWorld(true)
  for(let j=0;j<copies;j++){
   const k=j+index*copies
   const a=t*.145+index*Math.PI/2+.064*j
   const r=7.39+1.018*Math.cos(k*6.08)
   q.position.set(Math.cos(a)*r,4.37+2.02*Math.cos(a*2+k*.077)+.64*Math.sin(k*7.38+t)+.24*Math.sin(k*2.75),-13+4.74*Math.sin(a)+.55*Math.cos(k))
   q.rotation.set(.11*Math.sin(k+t),Math.atan2(4.74*Math.cos(a),r*Math.sin(a))+.08*Math.sin(t*7.51+k*1.3),.16*Math.sin(t+k*2.6),'YXZ')
   q.scale.setScalar(.41+.083*Math.cos(k))
   q.updateMatrix()
   for(const {source,mesh} of batches){
    mesh.setMatrixAt(j,combined.multiplyMatrices(q.matrix,source.matrixWorld))
   }
  }
  for(const batch of batches)batch.mesh.instanceMatrix.needsUpdate=true
 }
}

function shoal(scene:T.Scene){
 const groups=['귤빛돔','달점농어','홍옥놀래기','청보리송사리'].map((name,i)=>pod(scene,fish.find(f=>f.name===name)!,i))
 return (t:number)=>{for(const animate of groups)animate(t)}
}

export function oceanGallery(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.08,90)
 const glow=waterColumn(scene),arch=tunnel(scene),garden=reefGarden(scene)
 extendOceanTunnel(arch);wetHabitats(scene)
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
  const ray=fish.find(f=>f.name===(side===1?'오로라가오리':'천둥가오리'))!
  part.userData.species=ray.name
  return (time:number)=>{
   const phase=time*.25+side*1.69
   part.position.set(Math.cos(phase)*4.9,2.84+.37*Math.cos(phase*2.6),-8+2*Math.sin(phase))
   part.rotation.set(-.89+.21*Math.sin(phase),Math.atan2(2*Math.cos(phase),4.9*Math.sin(phase)),0,'YXZ')
   part.scale.setScalar(side===1?1.65:1.26)
   wave(ray.name,ray.color,time*.59+4)
  }
 })
 const rim=new T.PointLight(0xffde94,10,6)
 scene.add(rim)
 const underwater=new T.PointLight(0x7dfff2,13,10)
 underwater.position.set(0,3.7,-1)
 scene.add(underwater)
 const companions=Array.from({length:6},()=>{
  const member=group(scene)
  member.visible=false
  member.name='ocean-companion'
  return {member,swim:trophy(member)}
 })
 function animate(t:number,aspect:number,state:TankDesign,stock:readonly Specimen[],focus:number,pan=0,level=0){
  const narrow=Math.min(1,aspect/1.25)
  if(camera.aspect!==aspect||camera.fov===56){
   camera.aspect=aspect;camera.fov=53+31*(1-narrow)
   camera.updateProjectionMatrix()
  }
  const xLimit=Math.max(.88,Math.min(3.8,aspect*2.39))
  const width=6*Math.tan(camera.fov*Math.PI/360)*aspect
  camera.position.set(.46*pan,2.13,6+.36*level)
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
  for(const [i,{member,swim}] of companions.entries()){
   member.visible=i<3*level&&i+1<stock.length
   if(!member.visible)continue
   const spec=stock[(focus+i+1)%stock.length]!,phase=.42*t+i*2.399
   member.userData.species=spec.name
   const radius=Math.min(width*.65,4.1)
   member.position.set(radius*Math.cos(phase),1.11+.47*i+.16*Math.cos(phase*2),-6.58+.71*Math.sin(phase))
   member.rotation.set(.07*Math.cos(phase),Math.atan2(.71*Math.cos(phase),radius*Math.sin(phase)),.12*Math.sin(phase*2),'YXZ')
   member.scale.setScalar(.69+spec.size*.003)
   swim(spec.name,spec.color,t*.64+i+3)
  }
  const spec=stock[focus]
  focal.visible=!!spec
  focal.userData.species=spec?.name
  if(spec){
   const phase=t*.35
   const radius=Math.min(2.49,width*.52)
   focal.position.set(-Math.sin(phase)*radius,2.26+.23*Math.cos(t),-3.66+.7*Math.cos(phase))
   focal.rotation.set(/가오리|넙치|가자미/.test(spec.name)?-.48:0,Math.atan2(-.7*Math.sin(phase),radius*Math.cos(phase)),.09*Math.cos(phase*2),'YXZ')
   focal.scale.setScalar(1.66+.006*spec.size)
   show(spec.name,spec.color,t*.68+3)
  }
 }
 return {animate,scene,camera}
}
