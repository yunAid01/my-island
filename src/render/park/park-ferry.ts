import * as T from 'three'
import {group,shape} from '../pets/toys.ts'
import {cream,cut,gold,sides} from '../vehicles/transport.ts'
import {paint} from './park-island.ts'

const navy=0x193856,coral=0xe74742,teal=0x139187,pine=0x814034
const {sin,cos,PI}=Math
const cube=new T.BoxGeometry(),puff=new T.IcosahedronGeometry(1,1)
function trim(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(g,cube,c,x,y,z,w,h,d)
}
export const crossingSeconds=5.55
export const seaTime=3.60

// Loft the planks from a broad transom to a raised stem. Deck and cap rails
// share these stations; leave a break in both rails at the boarding step.
function hull(g:T.Group){
 const frames=[[-3.14,.85,.13],[-2.89,1.17,.07],[-2.46,1.34,0],[1.56,1.34,0],[2.48,1.08,.1],[3.03,.68,.26],[3.52,.018,.48]] as const
 const layers=[[-1.11,.67,navy],[-.56,.91,coral],[-.45,.96,teal],[-.14,1,gold],[-.064,1.021,cream],[.022,1.025,0xe49650]] as const
 const pos:number[]=[],colors:number[]=[]
 function face(a:number[],b:number[],c:number[],d:number[],tone:number){
  const tint=new T.Color(tone)
  for(const p of [a,b,c,c,d,a]){
   pos.push(...p)
   colors.push(tint.r,tint.g,tint.b)
  }
 }
 const v=(i:number,j:number,s:number)=>{
  const [x,w,lift]=frames[i]!,[y,scale]=layers[j]!
  return [x*scale,y+lift,s*w*scale]
 }
 for(let j=0;j<layers.length-1;j++){
  const tone=layers[j]![2],n=frames.length-1
  for(let i=0;i<n;i++){
   face(v(i,j,1),v(i+1,j,1),v(i+1,j+1,1),v(i,j+1,1),tone)
   face(v(i,j,-1),v(i,j+1,-1),v(i+1,j+1,-1),v(i+1,j,-1),tone)
   if(j===4)face(v(i,5,-1),v(i,5,1),v(i+1,5,1),v(i+1,5,-1),layers[5][2])
  }
  face(v(0,j,-1),v(0,j,1),v(0,j+1,1),v(0,j+1,-1),tone)
  face(v(n,j,1),v(n,j,-1),v(n,j+1,-1),v(n,j+1,1),tone)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}))
 mesh.castShadow=mesh.receiveShadow=true
 mesh.name='park-ferry-hull'
 g.add(mesh)
}

function cabin(g:T.Group){
 for(let j=-5;j<=5;j++)trim(g,j%2?0xf3b36f:0xe69c5e,-.46,.031,j*.234,4.075,.018,.218)
 trim(g,cream,-1.47,.84,0,1.96,1.65,2.02)
 trim(g,teal,-1.47,.37,0,1.989,.42,2.052)
 trim(g,gold,-1.47,.627,0,2.053,.116,2.117)
 for(const s of sides){
  for(let j=0;j<3;j++){
   const x=-2.052+j*.578
   trim(g,navy,x,1.206,s*1.02,.509,.791,.065)
   trim(g,0x63cedc,x,1.206,s*1.059,.416,.68,.025)
   trim(g,0xc2fffb,x,1.25,s*1.082,.073,.461,.016).rotation.z=-.433
  }
  trim(g,navy,-.482,1.206,s*.445,.067,.81,.744)
  trim(g,0x63cedc,-.447,1.206,s*.445,.034,.69,.635)
  for(let j=0;j<4;j++){
   shape(g,new T.TorusGeometry(.286,.079,6,8,j===3?1.571:1.572),j%2?cream:coral,-1.52,.344,s*1.348).rotation.z=j*PI/2+.48
  }
  trim(g,pine,-1.468,1.711,s*.999,2.16,.101,.14)
  const bow=[[1.44,.44,1.24],[2.36,.57,1.016],[2.91,.71,.65],[3.42,.9,.025]]
  const pts=bow.map(([x,y,z])=>new T.Vector3(x!,y!,s*z!))
  shape(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.049,6),gold,0,0,0)
  for(const p of pts)trim(g,cream,p.x,p.y-.196,p.z,.073,.435,.073)
  trim(g,navy,-.19,.208,s*1.22,.103,.421,.095)
  trim(g,gold,-.19,.42,s*1.22,.16,.064,.134)
 }
 trim(g,navy,-1.455,1.786,0,2.45,.16,2.39)
 trim(g,coral,-1.455,1.909,0,2.57,.135,2.478)
 for(const [y,r,h,c] of [[2.23,.25,.65,cream],[2.46,.27,.199,coral],[2.63,.308,.165,navy]] as const)
  shape(g,new T.CylinderGeometry(r,r*.96,h,12),c,-1.975,y,0)
 trim(g,pine,-.85,2.554,0,.078,1.227,.075)
 shape(g,puff,gold,-.85,3.195,0,.107,.119,.107)


}

export function parkFerry(scene:T.Scene){
 const boat=group(scene)
 boat.name='park-ferry'
 boat.rotation.order='YXZ'
 hull(boat)
 const fixed=new T.Group()
 // Oak trim, brass cleats, cabin-side fenders and exposed foredeck planking.
 for(let i=0;i<7;i++)trim(fixed,i%2?0xeeb379:0xd99459,1.53+i*.23,.068,0,.213,.043,2.38-i*.26)
 for(const side of sides){
  for(const x of [-2.6,-.62,1.62]) {
   trim(fixed,navy,x,.015,side*1.13,.26,.13,.19)
   trim(fixed,gold,x,.142,side*1.13,.38,.071,.095)
  }
  for(const x of [-2.76,-.74]) {
   const f=group(fixed,x,-.235,side*1.24)
   f.rotation.z=.15
   shape(f,new T.CapsuleGeometry(.135,.26,4,8),0x263b4c,0,0,side*.055)
   trim(f,cream,0,.235,0,.053,.38,.05)
  }
  trim(fixed,0x216a70,-1.46,.2,side*1.13,1.91,.078,.18)
  trim(fixed,gold,2.72,.59,side*.63,.27,.13,.262)
  shape(fixed,puff,side>0?0xef7760:0x63e4a1,2.72,.69,side*.63,.093,.123,.093)
 }
 trim(fixed,pine,2.14,.29,0,.76,.16,.54)
 trim(fixed,cream,2.14,.39,0,.72,.045,.49)
 cabin(fixed)
 boat.add(paint(fixed,'park-wheelhouse'))
 const pennant=group(boat,-.85,3.086,.035)
 pennant.name='park-ferry-pennant'
 cut(pennant,0xd74d54,[[0,0],[-.964,.073],[-.733,-.181],[-.982,-.478],[0,-.38]],.037,.007)
 trim(pennant,cream,-.34,-.19,.024,.22,.22,.024).rotation.z=.782
 const deck=group(boat,.65,.044,0)
 deck.name='park-ferry-deck'
 const vapour=new T.InstancedMesh(puff,new T.MeshBasicMaterial({color:0xfff7e3}),6)
 const wake=new T.InstancedMesh(puff,new T.MeshBasicMaterial({color:0xe2ffef}),66)
 wake.name='park-wake'
 const spray=new T.InstancedMesh(puff,new T.MeshBasicMaterial({color:0xf1fff2}),28)
 spray.name='park-bow-spray';spray.frustumCulled=false
 scene.add(vapour,wake,spray)
 wake.frustumCulled=vapour.frustumCulled=false
 const stamp=new T.Object3D()
 function tick(t:number,u:number,leaving:boolean){
  const a=leaving?u:1-u,sign=leaving?1:-1,s=a*a*(1.25-.25*a)
  const speed=(2.5-.75*a)*a*Math.hypot(15,32*s)/(1.75*Math.hypot(15,32))
  const yaw=-sign*Math.atan2(32*s,15)
  const swell=Math.min(1,speed*2.3)
  boat.position.set(-.65+sign*15*s,-.042+(.012+.076*swell)*sin(t*2.17)+.032*swell*cos(t*4.67),24.434+16*s*s)
  boat.rotation.set((.012+.035*swell)*sin(t*2.84)-.045*speed,yaw,(.01+.034*swell)*cos(t*2.6)+.044*speed,'YXZ')
  pennant.rotation.y=.2*sin(t*6.8)+.27*swell*sin(t*9.4)
  spray.visible=speed>.012
  if(spray.visible){
   for(let i=0;i<spray.count;i++){
    const v=(i*.38197+t*1.37)%1,side=i%2?1:-1
    const fade=sin(PI*v)*Math.sqrt(speed)
    stamp.position.set(2.98-2.24*v,-.48+.47*fade,side*(.61+v*.87))
      .applyQuaternion(boat.quaternion).add(boat.position)
    stamp.scale.set(.15*fade,.055*fade,.08*fade)
    stamp.rotation.y=yaw
    stamp.updateMatrix();spray.setMatrixAt(i,stamp.matrix)
   }
   spray.instanceMatrix.needsUpdate=true
  }
  wake.visible=speed>.012
  if(wake.visible){
   for(let i=0;i<wake.count;i++){
    const side=i%2?1:-1,v=(i*.38197+t*.883)%1
    const width=(.067+.114*(1-v))*Math.sqrt(speed)
    const h=9*v*speed
    const x=2.33-h-4.4*v,z=side*(1.04+v*1.39+.28*sin(i*13)+.09*sin(t*6+i))
    stamp.position.set(boat.position.x+x*cos(yaw)+z*sin(yaw),-.592+.187*sin(PI*v)*speed**2,boat.position.z-x*sin(yaw)+z*cos(yaw))
    stamp.scale.set(width*(2+i%3),width*.69,width)
    stamp.rotation.y=yaw+side*.195
    stamp.updateMatrix();wake.setMatrixAt(i,stamp.matrix)
   }
   wake.instanceMatrix.needsUpdate=true
  }
  for(let i=0;i<vapour.count;i++){
   const v=(i/6+t*.524)%1,r=(.124+.22*v)*sin(PI*v)**.58
   stamp.position.set(-1.976-v*(.77+2.9*speed),2.67+v*1.81,.12*sin(v*5)).applyQuaternion(boat.quaternion).add(boat.position)
   stamp.scale.set(1.34*r,r,r)
   stamp.updateMatrix();vapour.setMatrixAt(i,stamp.matrix)
  }
  vapour.instanceMatrix.needsUpdate=true
  return {speed,yaw}
 }
 return {boat,deck,tick}
}
