import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {galaxyHeight} from '../../world/travel/rail-profile.ts'
import {routeFish,routeFishPose} from './route-fish.ts'
import {charms} from './route-charms.ts'

function sculpture(id:Region){
 const [palette,coords,faces]=charms[id==='home'?'sky':id]
 const ink=palette.map(c=>new T.Color(c))
 const vertices:number[]=[],colors:number[]=[]
 for(let i=0;i<faces.length;i+=4){
  const c=ink[faces[i+3]!]!
  for(let j=i;j<i+3;j++){
   const k=faces[j]!*3
   vertices.push(coords[k]!*.001,coords[k+1]!*.001,coords[k+2]!*.001)
   colors.push(c.r,c.g,c.b)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

const hues={sky:0xe3fdff,desert:0xffd678,lava:0xff9b41,squirrel:0xffdea4,ice:0x90faff,amazon:0xbefff9,deep:0x60e6fd,moon:0xc3a2ff,home:0xffffff}
export function routeEffects(parent:T.Group,id:Region,reduced:boolean){
 const dive=id==='deep',water=id==='amazon',rail=id==='moon'
 const seed=(i:number)=>T.MathUtils.euclideanModulo(Math.sin(i*77.713+9.431)*34781,1)
 const pieces=new T.InstancedMesh(water||dive?routeFish(dive):sculpture(id),new T.MeshStandardMaterial({
  vertexColors:true,side:T.DoubleSide,roughness:.52,emissive:hues[id],emissiveIntensity:id==='lava'||rail?.39:.082
 }),reduced?24:dive?110:76)
 pieces.frustumCulled=false
 pieces.name='route-detail-'+id
 parent.add(pieces)
 const layout=Array.from({length:pieces.count},(_,i)=>{
  const close=!reduced&&i%6===0
  const x=dive?Math.floor(i/11)*16-9+i%11:seed(i)*146-14
  return {x,y:seed(i+139),z:close?3.85+seed(i+583)*1.6:-5-seed(i+514)*14,
   scale:(close?.17:.29)+seed(i+256)*.32,angle:seed(i+433)*6.28}
 })
 const dummy=new T.Object3D()

 // Sample the bow's actual track at previous distances. Both edges of each
 // wake share stations, while the spray narrows at the ends and breaks up.
 const steps=34,verts=new T.BufferAttribute(new Float32Array((steps+1)*4*3),3)
 const indices:number[]=[],colors:number[]=[]
 const color=new T.Color(hues[id])
 for(let k=0;k<2;k++)for(let i=0;i<=steps;i++){
  const n=2*(k*(steps+1)+i),u=i/steps
  if(i<steps)indices.push(n,n+1,n+2,n+1,n+3,n+2)
  const alpha=Math.sin(Math.PI*u)**.7*(1-u)*(reduced?.26:water?.96:.62)
  colors.push(color.r,color.g,color.b,alpha,color.r,color.g,color.b,alpha*.08)
 }
 const g=new T.BufferGeometry()
 g.setIndex(indices)
 g.setAttribute('position',verts.setUsage(T.DynamicDrawUsage))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 const wake=new T.Mesh(g,new T.MeshBasicMaterial({
  transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:water?T.NormalBlending:T.AdditiveBlending
 }))
 wake.name='wake-'+id
 wake.frustumCulled=false
 parent.add(wake)

 return (pos:T.Vector3,seconds:number,back:boolean)=>{
  const t=reduced?seconds*.18:seconds
  for(let i=0;i<layout.length;i++){
   const {x,y,z,scale,angle:a}=layout[i]!
   const drift=dive?-1.95*t:id==='desert'?-1.32*t:Math.sin(a+t*.95)
   const px=back&&dive?127-x-drift:back?118-x+drift:x+drift
   if(water||dive){
    const pose=routeFishPose(t,a,dive,dive?!back:back,scale)
    dummy.position.set((back?(dive?127:118)-x:x)+pose.dx,dive?-1.3+y*4+pose.y:pose.y,z+pose.z)
    dummy.rotation.set(0,pose.yaw,pose.pitch)
    dummy.scale.setScalar(scale)
    dummy.updateMatrix();pieces.setMatrixAt(i,dummy.matrix);continue
   }
   const wave=Math.sin(t*1.85+a)
   const base=water?1.7:dive?0:rail?7+galaxyHeight(px):7
   let h=base+(y-.35)*(water?6:10)+wave*.65
   if(id==='ice'||id==='lava')h=base-3+((y*10+(id==='lava'?t:20-t)*.59)%10)
   if(z>0)h=base+(i%12===0?3.2:-1.25)+wave*.54
   const front=back&&dive?Math.PI:0
   dummy.position.set(px,h,z+.67*Math.sin(t+a))
   dummy.rotation.set(dive?.14*wave:Math.sin(t+a)*.72,front+(dive?.29*Math.sin(t*4+a):.79*Math.cos(t+a)),dive?.18*wave:id==='lava'?.2*wave:a+t*.67)
   dummy.scale.setScalar(scale)
   dummy.updateMatrix()
   pieces.setMatrixAt(i,dummy.matrix)
  }
  pieces.instanceMatrix.needsUpdate=true
  for(let k=0;k<2;k++)for(let i=0;i<=steps;i++){
   const u=i/steps,s=k?1:-1
   const x=pos.x-(rail?3.5:water?.9:1.65)-u*(water?7:5.8)
   const z=rail?0:3.21*Math.sin(x*.095)
   const spread=(water?.94:rail?.66:.44)+u*(water?1.98:.88)
   const center=z+s*spread+u*.18*Math.sin(11*u-t*3)
   const y=water?.12+.085*Math.sin(x*1.4-seconds*2+center*.7)+.07*Math.cos(center*1.8+seconds)
    :rail?7+galaxyHeight(x)+.44:dive?1.21*Math.cos(x*.11)+u*u*2:6.54+1.47*Math.sin(x*.125)
   const w=(water?.37:.116)*(1.16+.62*Math.sin(u*24-t*5))
   const n=2*(k*(steps+1)+i)
   verts.setXYZ(n,x,y,center)
   verts.setXYZ(n+1,x,y+(water?0:w*.82),center+s*w)
  }
  verts.needsUpdate=true
 }
}
