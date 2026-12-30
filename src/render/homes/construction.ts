import * as T from 'three'
import {batch,box,group,oval} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'

export const constructionDuration=6.4
const smooth=T.MathUtils.smoothstep
const timber=0xa65b31,honey=0xe8aa5e,oak=0x774130,iron=0x425766,cream=0xffedbe,orange=0xf16532
const sides=[-1,1]

// Save the real instance transforms before the first stroke. Animated boards
// stay in their existing batches, including the cottage's doors and roof tiles.
function pieces(node:T.Group){
 let bottom=Infinity,top=-Infinity
 const batches=node.children.filter((o):o is T.InstancedMesh=>o instanceof T.InstancedMesh).map(mesh=>{
  mesh.computeBoundingSphere()
  const parts=Array.from({length:mesh.count},(_,i)=>{
   const matrix=new T.Matrix4()
   mesh.getMatrixAt(i,matrix)
   const e=matrix.elements
   const upright=mesh.geometry instanceof T.BoxGeometry&&e[5]>.65&&Math.abs(e[1])<.04&&Math.abs(e[9])<.04
   const offset=upright?-e[5]/2:.55
   const y=e[13]+e[12]*.037-e[14]*.051+(upright?.84*offset:0)
   bottom=Math.min(y,bottom);top=Math.max(y,top)
   return {matrix,y,offset}
  })
  return {mesh,parts}
 })
 const temp=new T.Matrix4(),size=new T.Vector3()
 return (progress:number)=>{
  for(const {mesh,parts} of batches){
   parts.forEach(({matrix,y,offset},i)=>{
    const start=.72*(y-bottom)/Math.max(.001,top-bottom)
    const u=smooth(progress,start,start+.28)
    temp.copy(matrix)
    if(u<1){
     const h=Math.max(.0001,u),w=offset<0?Math.min(1,h*4):h
     temp.scale(size.set(w,h,w))
     temp.elements[13]+=(1-h)*offset
    }
    mesh.setMatrixAt(i,temp)
   })
   mesh.instanceMatrix.needsUpdate=true
   mesh.boundingBox=null
  }
 }
}
const assembling=new WeakMap<T.Group,ReturnType<typeof pieces>>()
export function assemble(node:T.Group,progress:number){
 let update=assembling.get(node)
 if(!update&&progress>=1)return
 if(!update){update=pieces(node);assembling.set(node,update)}
 update(progress)
 if(progress>=1)assembling.delete(node)
}

// Temporary works are built in world metres, independent of cottage scaling.
export function buildingSite(parent:T.Object3D){
 const site=group(parent)
 site.name='construction'
 site.visible=false
 function layer(name:string){
  const node=group(site)
  node.name=name
  return node
 }
 const supplies=layer('sawhorses'),frame=layer('scaffold'),roof=layer('rafters')
 for(const s of sides){
  // Ground shoes, uprights, cross braces and a three-plank catwalk.
  for(const x of [s*1.6,s*4.87]){
   box(supplies,iron,x,.11,4.18,.46,.22,.5)
   box(frame,timber,x,2.51,4.18,.21,4.89,.23)
   for(const y of [.38,2.11,3.84,4.89]){
    box(frame,iron,x,y,4.18,.256,.137,.27)
    oval(frame,cream,x,y,4.316,.053,.053,.025)
   }
  }
  for(const h of [1.23,2.98]){
   box(frame,honey,3.235*s,h,4.05,3.75,.138,.132).rotation.z=s*.49
   box(frame,timber,3.235*s,h,4.33,3.75,.138,.132).rotation.z=-s*.49
  }
  for(const h of [.38,2.11,3.84,4.89])box(frame,oak,s*3.235,h,4.025,3.53,.136,.14)
  for(let j=0;j<3;j++)box(frame,j===1?honey:timber,3.23*s,4.04,3.55+j*.24,3.84,.16,.225)
  // The side returns carry the rear purlin. Keep the door free for the hammer.
  box(frame,timber,4.87*s,2.2,-3.35,.22,4.4,.22)
  for(const y of [2.11,3.84])box(frame,oak,4.87*s,y,.41,.17,.18,7.78)
  for(const z of [4.14,-3.35]){
   box(roof,honey,2.44*s,6.09,z,6.46,.24,.23).rotation.z=-s*.656
   box(roof,timber,1.85*s,5.18,z,2.79,.16,.15).rotation.z=s*.77
  }
  // Striped barricades and trestle feet.
  const stand=group(supplies,3.2*s,0,4.92)
  for(const x of [-.96,.96]){
   for(const d of sides)box(stand,oak,x,.55,d*.18,.14,1.16,.135).rotation.x=-d*.32
   oval(stand,iron,x,.91,.115,.068,.068,.032)
  }
  box(stand,cream,0,.93,0,2.67,.4,.21)
  for(let i=-2;i<=2;i++)box(stand,orange,i*.47,.93,.114,.27,.418,.034).rotation.z=-.47
 }
 for(const z of [4.14,-3.35]){
  box(roof,oak,0,4.12,z,10.19,.22,.25)
  box(roof,timber,0,6.03,z,.21,3.85,.21)
  box(roof,iron,0,7.93,z,.49,.38,.32)
  oval(roof,cream,0,7.93,z+.17,.085,.085,.04)
 }
 for(const s of [-1,0,1])box(roof,honey,s*2.9,8.08-Math.abs(s)*2.23,.39,.21,.18,8.01)
 const ladder=group(frame,-4.18,0,5.36)
 ladder.rotation.x=-.227
 for(const s of sides)box(ladder,honey,s*.39,2.42,0,.13,4.94,.17)
 for(let i=1;i<=11;i++)box(ladder,cream,0,i*.398,0,.76,.093,.148)

 // A hoist carries a bound load up to the catwalk.
 const lift=layer('lift')
 for(let i=0;i<4;i++)box(lift,i%2?honey:timber,0,.075+i*.146,0,1.96,.137,.44)
 for(const s of sides){
  box(lift,iron,.61*s,.292,0,.084,.612,.49)
  box(lift,cream,.31*s,.939,0,.063,.963,.062).rotation.z=s*.69
 }
 const pulley=group(roof,2.8,5.83,5.03)
 box(pulley,oak,0,0,-.43,.17,.19,1.22)
 oval(pulley,iron,0,-.19,0,.233,.233,.092)
 oval(pulley,honey,0,-.19,.094,.098,.098,.028)
 const cable=box(site,cream,2.8,0,5.03,.06,1,.06)
 for(const node of [supplies,frame,roof,lift])batch(node)

 const sparks=Array.from({length:12},(_,i)=>carve('spark',site,i%2?cream:0xffbf2e,0,0,0,1))
 function stage(node:T.Group,u:number){
  node.visible=u>0
  if(node.visible)assemble(node,u)
 }
 return (t:number,x=0,z=0,angle=0,y=0)=>{
  site.visible=t>=0&&t<constructionDuration
  if(!site.visible)return
  site.position.set(x,y,z)
  site.rotation.y=angle
  stage(supplies,Math.min(t/.62,(5.94-t)/.33))
  stage(frame,Math.min((t-.38)/1.69,(5.72-t)/.53))
  stage(roof,Math.min((t-1.88)/1.52,(5.38-t)/.48))
  lift.visible=cable.visible=t>=3.08&&t<5.04
  if(lift.visible){
   const h=.17+3.98*smooth(t,3.08,4.85)
   lift.position.set(2.8,h,5.03)
   lift.scale.setScalar(Math.min(smooth(t,3.08,3.29),1-smooth(t,4.82,5.04)))
   cable.scale.y=5.62-h-lift.scale.y*1.28
   cable.position.y=5.62-cable.scale.y/2
  }
  sparks.forEach((spark,i)=>{
   const u=(t-5.35-(i%4)*.08)/.8
   spark.visible=u>0&&u<1
   if(!spark.visible)return
   spark.position.set((i%2?-1:1)*(1.78+(i%6)*.53+1.17*u),1+(i%5)*.97+6*u-4*u*u,4.64)
   spark.rotation.z=i+u*2.1
   spark.scale.setScalar(.225*Math.sin(Math.PI*u))
  })
 }
}

export function frameConstruction(camera:T.Camera,target:T.Vector3,t:number,aspect:number){
 const ease=smooth(t,0,.8)*(1-smooth(t,5.73,constructionDuration))
 const aim=target.clone().add(new T.Vector3(0,1.98,-3.94))
 const a=-.43+.69*smooth(t,.6,5.73)
 const view=new T.Vector3(Math.sin(a),.32,Math.cos(a)).multiplyScalar(Math.max(20.55,16.3/aspect))
 camera.position.lerp(view.add(aim),ease)
 return target.clone().lerp(aim,ease)
}

export function constructionMeter(){
 const meter=document.createElement('section')
 meter.id='constructionMeter'
 meter.innerHTML='<b role="status"></b><span aria-hidden="true"></span><progress aria-label="공사 진행률" max="100"></progress>'
 const phase=meter.querySelector('b')!,number=meter.querySelector('span')!,bar=meter.querySelector('progress')!
 return (title:string,t:number)=>{
  if(!title){if(meter.isConnected)meter.remove();return}
  if(!meter.isConnected)document.body.append(meter)
  const label=title+' · '+(t<.7?'터 다지기':t<2?'기둥 세우기':t<3.39?'서까래 올리기':t<5.25?'목재 조립하기':'마무리')
  if(phase.textContent!==label)phase.textContent=label
  const value=Math.min(100,Math.round(100*t/constructionDuration))
  if(value!==bar.value||!number.textContent){
   bar.value=value
   number.textContent=value+'%'
  }
 }
}
