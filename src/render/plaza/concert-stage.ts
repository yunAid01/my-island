import {frameFight} from '../fishing/angling/fishing-view.ts'
import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {stageCenter,stageSeats} from '../../world/plaza/concert.ts'
import {batch,box,group,oval,shape} from '../pets/toys.ts'
import {confetti} from '../plants/festival-lights.ts'
import {carve} from '../parts/carvings.ts'

const oak=0x945335,honey=0xf1b563,cream=0xffedb5,red=0xcc3553,pine=0x1c7663,ink=0x253b4c
const ring=new T.TorusGeometry(1,.037,6,40)
const bulb=new T.SphereGeometry(.088,10,7)
const aim=new T.Vector3(stageCenter.x,1.64,stageCenter.z)
const groupShot={point:aim,view:{x:0,z:1},groupShot:true,performance:true}

export function concertStage(home:T.Scene){
 const root=group(home,stageCenter.x/span,0,stageCenter.z/span)
 root.name='concert-stage'
 root.scale.set(1/span,1/rise,1/span)
 const frame=group(root)
 // Thin inset planks and two dance marks sit flush with the walkable ground.
 box(frame,oak,0,-.046,0,10.5,.107,6.05)
 for(let i=-8;i<=8;i++)box(frame,i%2?honey:0xe6a458,i*.6,-.028,0,.594,.081,5.83)
 for(const s of [-1,1]){
  box(frame,red,s*5.1,0,0,.105,.04,5.86)
  box(frame,red,0,0,s*2.89,10.29,.04,.116)
 }
 for(const seat of stageSeats){
  const x=seat.x-stageCenter.x
  shape(frame,ring,cream,x,.022,0,.91,.91,.27).rotation.x=-Math.PI/2
  for(const s of [-1,1])carve('spark',frame,cream,x+s*.74,.022,0,.18,.18,.012).rotation.x=-Math.PI/2
 }
 const lights=[0xffdc70,0xff8477,0x8bece0].map(color=>new T.MeshBasicMaterial({color}))
 function light(x:number,y:number,z:number,i:number,size=1){
  const lamp=new T.Mesh(bulb,lights[i%3])
  lamp.position.set(x,y,z)
  lamp.scale.setScalar(size)
  frame.add(lamp)
 }
 const rear=-2.5
 // Ribboned timber proscenium with pleated curtains, a small speaker stack on each side.
 for(const s of [-1,1]){
  const x=4.45*s
  box(frame,oak,x,2.1,rear,.38,4.25,.38)
  box(frame,honey,x,.2,rear,.86,.4,.8)
  for(const y of [.48,3.88,4.19])box(frame,cream,x,y,rear,.55,.124,.55)
  for(let j=-2;j<=2;j++){
   const u=x+j*.212
   const drape=j%2?0xaf2644:red
   box(frame,drape,u,2.95,rear+.31,.31,2.34,.28).rotation.z=-j*.094
   box(frame,drape,u,1.12,rear+.31,.31,1.49,.28).rotation.z=j*.133
  }
  box(frame,honey,x,1.83,rear+.31,.86,.17,.45)
  carve('spark',frame,cream,x,1.82,rear+.57,.16,.22,.06)
  const cabinet=group(frame,x,.69,-1.56)
  cabinet.rotation.y=-s*.19
  box(cabinet,ink,0,0,0,1.03,1.36,.64)
  for(const y of [.33,-.24]){
   const r=y>0?.19:.33
   oval(cabinet,0x0d2436,0,y,.298,r,r,.104)
   shape(cabinet,ring,honey,0,y,.345,r,r,r)
   oval(cabinet,ink,0,y,.38,r*.54,r*.54,.09)
  }
  for(let i=0;i<7;i++)light(s*4.92,.1,-.48+i*.48,i,.7)
 }
 box(frame,oak,0,4.16,rear,9.86,.27,.44)
 box(frame,cream,0,4.33,rear,9.93,.104,.51)
 // Twin evergreen swags with alternating lamps and little brass stars.
 for(const s of [-1,1]){
  for(let i=0;i<=16;i++){
   const u=i/16,x=s*4.54*u,y=4.27-.74*Math.sin(Math.PI*u)
   oval(frame,pine,x,y,rear+.18,.253,.212,.21)
   if(i%2)light(x,y-.112,rear+.374,i+(s>0?1:0))
   if(i===4||i===12){
    box(frame,honey,x,y-.39,rear+.2,.027,.53,.027)
    carve('spark',frame,cream,x,y-.73,rear+.2,.151,.232,.046)
   }
  }
 }
 for(let i=0;i<19;i++){
  const a=i*Math.PI*2/19
  oval(frame,pine,.62*Math.sin(a),4.05+.62*Math.cos(a),rear+.42,.17)
  if(i%2)light(.62*Math.sin(a),4.05+.62*Math.cos(a),rear+.57,i,.78)
 }
 carve('spark',frame,cream,0,4.05,rear+.55,.37,.45,.072)
 for(const s of [-1,1]){
  carve('roseHeart',frame,red,.187*s,3.39,rear+.64,.186,.206,.078).rotation.z=-s*1.43
  box(frame,red,.129*s,3.18,rear+.64,.124,.364,.054).rotation.z=s*.48
 }
 light(0,3.39,rear+.76,0,1.27)
 // Fluted fan shell with a graduated sky behind the dancers.
 const arch=new T.TorusGeometry(1,.018,6,56,Math.PI)
 for(let band=0;band<3;band++){
  const trim=shape(frame,arch,[0xf2ae50,0xffdb8b,0x27746e][band]!,0,.3,rear-.28,4.13-.22*band,3.57-.17*band,2)
  trim.rotation.z=0
 }
 const backdrop=new T.Shape()
 backdrop.moveTo(-4.12,-.04);backdrop.lineTo(-4.12,.28)
 backdrop.absellipse(0,.28,4.12,3.55,Math.PI,0,true,0)
 backdrop.lineTo(4.12,-.04);backdrop.closePath()
 const cloth=new T.ShapeGeometry(backdrop),attr=cloth.attributes.position!,colorsAt:number[]=[]
 for(let i=0;i<attr.count;i++){
  const color=new T.Color(0x734576).lerp(new T.Color(0x112e54),Math.min(1,attr.getY(i)/3))
  colorsAt.push(color.r,color.g,color.b)
 }
 cloth.setAttribute('color',new T.Float32BufferAttribute(colorsAt,3))
 const curtain=new T.Mesh(cloth,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 curtain.position.z=rear-.36
 root.add(curtain)
 for(let i=0;i<24;i++){
  const x=(i%8-3.5)*.82+.16*Math.sin(i*11)
  const y=.58+(i%3)*.74+.17*Math.cos(i*13)
  if(i%4===0)carve('spark',frame,cream,x,y,rear-.2,.127,.177,.04)
  else light(x,y,rear-.2,i,.31+.17*(i%3))
 }
 for(const side of [-1,1]){
  for(let j=0;j<7;j++){
   const x=side*(.51+j*.723)
   const stand=group(frame,x,.077,2.86)
   box(stand,ink,0,0,0,.31,.149,.22)
   light(x,.158,2.86,j,.78)
  }
  for(let j=0;j<4;j++){
   const x=side*(1.42+j*.9)
   box(frame,ink,x,3.96,-1.85,.086,.482,.106)
   box(frame,ink,x,3.76,-1.75,.316,.335,.45).rotation.x=.62
   light(x,3.624,-1.58,j,1.38)
  }
 }
 batch(frame,true)
 const encore=group(root)
 encore.name='encore';encore.visible=false
 const rain=confetti(encore,'stage-streamers')
 const beam=new T.CylinderGeometry(.072,1.11,1,24,1,true)
 const beams=[-1,1].map((side,i)=>{
  const mesh=new T.Mesh(beam,new T.MeshBasicMaterial({color:i?0x80ebf4:0xffacde,transparent:true,opacity:.135,depthWrite:false,blending:T.AdditiveBlending}))
  encore.add(mesh)
  return {mesh,origin:new T.Vector3(side*3.22,3.624,-1.58),direction:new T.Vector3()}
 })
 const up=new T.Vector3(0,1,0)
 const spots=lights.map((m,i)=>{
  const mat=new T.MeshBasicMaterial({color:m.color,transparent:true,opacity:.31,depthWrite:false,blending:T.AdditiveBlending})
  const cone=new T.Mesh(new T.CircleGeometry(1.21,32),mat)
  cone.rotation.x=-Math.PI/2
  cone.name='stage-spot-'+i
  root.add(cone)
  return cone
 })
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const eye=new T.Vector3(),look=new T.Vector3(),rotation=new T.Quaternion()
 const colors=lights.map(m=>m.color.clone())
 let blend=0
 return {
  shot(p:{x:number,z:number}){
   if(Math.abs(p.x-stageCenter.x)<2.85&&Math.abs(p.z-stageCenter.z)<1.5)return groupShot
  },
  tick(seconds:number){
   const t=reduced?0:seconds
   rain(t,encore.visible)
   spots.forEach((spot,i)=>{
    const phase=i*2*Math.PI/3
    lights[i]!.color.copy(colors[i]!).multiplyScalar(.95+.28*Math.cos(3.4*t+phase))
    spot.visible=encore.visible
    spot.position.set(3.12*Math.cos(t*1.24+phase),.044,.88*Math.sin(t*1.7+phase))
    const b=beams[i]
    if(b&&encore.visible){
     b.mesh.position.lerpVectors(b.origin,spot.position,.5)
     b.direction.subVectors(b.origin,spot.position)
     b.mesh.scale.y=b.direction.length()
     b.mesh.quaternion.setFromUnitVectors(up,b.direction.normalize())
    }
   })
  },
  frame(lens:T.PerspectiveCamera|T.OrthographicCamera,dt:number,on:boolean){
   // This is the last word on the island camera each frame, so the fishing
   // shot is applied here too and never needs its own hook in main.ts.
   frameFight(lens,dt)
   blend=reduced?Number(on):T.MathUtils.damp(blend,Number(on),6,dt)
   encore.visible=blend>.035
   if(blend<.001)return
   const r=lens instanceof T.PerspectiveCamera?Math.max(11.45,3.7+15.8/lens.aspect):18
   eye.set(0,r*.28,r).add(aim)
   rotation.copy(lens.quaternion)
   lens.position.lerp(eye,blend)
   lens.lookAt(look.copy(aim))
   lens.quaternion.slerp(rotation,1-blend)
  }
 }
}
