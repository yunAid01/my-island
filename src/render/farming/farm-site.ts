import * as T from 'three'
import {farmFields,farmPitch} from '../../world/farming/fields.ts'
import {bedSites} from '../../world/farming/meadow.ts'
import {batch,box,group,oval,shape} from '../pets/toys.ts'
import {tuft} from '../land/wild-grass.ts'
import {softNormals} from '../plants/woodland.ts'

export const expansionSeconds=6 // behind the shared row, which stays open
const site={x:farmFields[1].x,z:bedSites[16]!.z},row=farmPitch.row,cream=0xfff0c5,amber=0xffb927,iron=0x34454b,coral=0xe65532
const aim=new T.Vector3(site.x,.47,site.z),eye=new T.Vector3(),rotation=new T.Quaternion()
const ease=T.MathUtils.smoothstep

export function frameExpansion(lens:T.PerspectiveCamera|T.OrthographicCamera,t:number){
 const mix=ease(t,0,.55)*(1-ease(t,5.5,expansionSeconds))
 const distance=lens instanceof T.PerspectiveCamera?Math.max(20,26/lens.aspect):28
 eye.set(-.11,.742,.66).multiplyScalar(distance).add(aim)
 rotation.copy(lens.quaternion)
 lens.position.lerp(eye,mix)
 lens.lookAt(aim)
 lens.quaternion.slerp(rotation,1-mix)
}

function grader(parent:T.Group){
 const root=group(parent)
 root.name='east-grader'
 const body=group(root)
 box(body,amber,0,.805,0,2.37,.789,1.47)
 box(body,iron,-.34,1.513,0,1.284,1.157,1.44)
 box(body,0x92d7d3,-.34,1.64,0,1.297,.781,1.504)
 box(body,amber,-.34,2.141,0,1.559,.201,1.71)
 box(body,cream,-.34,2.23,0,1.37,.04,1.54)
 oval(body,coral,0,2.32,0,.132,.17,.132)
 box(body,iron,-1.076,1.58,-.49,.108,1.531,.108)
 const drum=new T.CylinderGeometry(.338,.338,.28,16)
 const wheels:T.Group[]=[]
 for(const s of [-1,1]){
  const z=s*.785
  box(body,iron,0,.38,z,2.426,.646,.414)
  for(const x of [-.884,-.296,.296,.884]){
   const wheel=group(root,x,.364,z+s*.123)
   shape(wheel,drum,iron,0,0,0).rotation.x=Math.PI/2
   oval(wheel,amber,0,0,s*.146,.217,.217,.051)
   box(wheel,cream,0,0,s*.192,.326,.068,.041)
   wheels.push(wheel)
  }
  for(const x of [-.94,.254])box(body,iron,x,1.63,s*.752,.07,.854,.067)
  box(body,iron,1.108,.632,z,1.175,.199,.194).rotation.z=-.26
  box(body,cream,1.186,1.048,s*.46,.09,.222,.376)
  for(let j=0;j<3;j++)box(body,iron,.472+j*.173,.98,s*.735,.064,.204,.06)
 }
 const blade=group(body,1.676,.501,0)
 box(blade,amber,0,0,0,.156,.91,3.11).rotation.z=.222
 box(blade,iron,.134,-.391,0,.186,.154,3.146)
 for(let i=-4;i<=4;i++)box(blade,iron,.036,.219,i*.325,.057,.359,.154).rotation.x=.44
 batch(body)
 return {root,move(t:number){
  // Three passes in alternating directions joined by two semicircular turns.
  const lap=Math.min(2,Math.floor(t/1.8)),side=lap===1?-1:1
  const phase=t-1.8*lap,a=Math.PI*T.MathUtils.clamp((phase-1.32)/.48,0,1)
  const x=side*(-5+10*Math.min(phase/1.32,1)+(lap===2?0:row/2*Math.sin(a)))
  const z=(lap-1)*row+(lap===2?0:row/2*(1-Math.cos(a)))
  root.position.set(x,0,z)
  root.rotation.y=lap===2?0:lap===1?Math.PI+a:-a
  root.scale.setScalar(ease(t,0,.27)*(1-ease(t,4.89,5.37)))
  body.position.y=Math.sin(t*33)*.026
  wheels.forEach(w=>w.rotation.z=-t*26.38)
 }}
}

export function farmSite(parent:T.Group){
 const land=group(parent,site.x,0,site.z)
 const brush=group(land),pins=group(land)
 brush.name='east-brush';pins.name='east-pins'
 // Freshly mown borders outline all twelve working squares, below eventual crop beds.
 for(const col of [-1.5,-.5,.5,1.5])for(const line of [-1,0,1]){
  const x=col*farmPitch.col,z=line*row
  for(const s of [-1,1]){
   box(pins,0xa7d958,x+s*1.15,.012,z,.158,.024,2.5)
   box(pins,0xa7d958,x,.012,z+s*1.25,2.2,.024,.12)
  }
 }
 for(const s of [-1,1])for(const j of [-2,-1,0,1,2]){
  const x=j*2.65
  box(pins,0xae713e,x,.133,s*6-1.35,.21,.266,.21)
  box(pins,cream,x,.27,s*6-1.35,.232,.074,.232)
 }
 for(const s of [-1,1])for(const j of [-1,1]){
  box(pins,0xae713e,s*5.3,.133,j*2-1.35,.21,.266,.21)
  box(pins,cream,s*5.3,.27,j*2-1.35,.232,.074,.232)
 }
 batch(pins)
 // Stones tumble at odd angles. The weeds grow upright from the soil.
 const stones=new T.InstancedMesh(softNormals(new T.DodecahedronGeometry(1,1)),new T.MeshStandardMaterial({color:0x9c9b8a,roughness:.9}),12)
 const weeds=new T.InstancedMesh(tuft('plantain'),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),60)
 weeds.name='east-weeds'
 const matrix=new T.Object3D()
 const tufts=Array.from({length:stones.count+weeds.count},(_,i)=>{
  const col=Math.floor(i/6)%4,line=Math.floor(i/24),rock=i%6===0
  const x=(col-1.5)*farmPitch.col+.53*Math.sin(i*7.2),z=(line-1)*row+.57*Math.cos(i*5.2)
  const index=rock?i/6:i-Math.ceil(i/6)
  if(!rock)weeds.setColorAt(index,new T.Color(i%2?0xffecae:0xbdebc8))
  return {x,z,rock,index,at:line*1.8+.02+(.5+(line===1?-x:x)/10)*1.16}
 })
 brush.add(stones,weeds)
 let prev=-1
 function clear(t:number){
  if(t===prev)return
  prev=t
  tufts.forEach(({x,z,rock,at,index},i)=>{
   const k=1-ease(t,at-.08,at+.16)
   matrix.position.set(x,rock?.074:0,z)
   matrix.rotation.set(rock?.5*Math.cos(i):0,i,rock?.55*Math.sin(i):0)
   if(rock)matrix.scale.set(.34,.302,.33)
   else matrix.scale.set(.77+.09*(i%4),1.03+.19*(i%4),.83+.09*(i%3))
   matrix.scale.multiplyScalar(k)
   matrix.updateMatrix()
   const mesh=rock?stones:weeds
   mesh.setMatrixAt(index,matrix.matrix)
  })
  stones.instanceMatrix.needsUpdate=weeds.instanceMatrix.needsUpdate=true
 }
 clear(0)
 function assemble(){
  const works=group(land)
  works.name='east-works'
  const barricades=group(works)
  for(const side of [-1,1])for(const end of [-1,1]){
   const x=side*4.2,z=end*4.32
   for(const i of [-1,1])box(barricades,iron,x+i*.71,.496,z,.096,.987,.167)
   box(barricades,cream,x,.71,z,2.02,.423,.111)
   for(let j=-2;j<=2;j++)box(barricades,coral,x+j*.382,.71,z+.064,.175,.395,.034).rotation.z=-.48
   oval(barricades,amber,x,.992,z,.112)
  }
  batch(barricades)
  const machine=grader(works)
  const dust=Array.from({length:8},()=>oval(works,0xe9be82,0,0,0,.31))
  return {works,draw(t:number){
   barricades.scale.y=ease(t,0,.32)*(1-ease(t,5.1,5.61))
   machine.move(Math.max(0,t-.31))
   dust.forEach((p,i)=>{
    const f=(t*2.9+i*.39)%1,side=i%2?1:-1
    p.position.copy(machine.root.position)
    p.position.z+=side*(1+f*.611)
    p.position.y=.17+f*.641
    p.scale.setScalar(.325*Math.sin(f*Math.PI)*machine.root.scale.x)
   })
  }}
 }
 let construction:ReturnType<typeof assemble>|undefined
 return (expanded:boolean,t?:number)=>{
  brush.visible=!expanded||t!==undefined
  pins.visible=expanded&&(t===undefined||t>5)
  pins.scale.y=t===undefined?1:ease(t,5,5.52)
  if(t!==undefined){
   construction??=assemble()
   construction.draw(t)
  }
  if(construction)construction.works.visible=t!==undefined
  if(brush.visible)clear(t===undefined?0:t-.31)
 }
}
