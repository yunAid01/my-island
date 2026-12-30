import * as T from 'three'
import {group,shape} from '../pets/toys.ts'
import {cut,cream,gold,sides} from '../vehicles/transport.ts'
import {red,teal,navy,sun,bar,gem,hoop,lathe,flag} from './park-craft.ts'
import {paint} from './park-island.ts'

const {sin,cos,PI}=Math
function dome(scene:T.Scene){
 const geo=new T.SphereGeometry(122,40,28,0,PI*2,0,PI*.58)
 const pos=geo.getAttribute('position'),tints:number[]=[]
 const horizon=new T.Color(0xfff1bc),sky=new T.Color(0x88dff3),zenith=new T.Color(0x318ccd)
 const color=new T.Color()
 for(let i=0;i<pos.count;i++){
  const t=pos.getY(i)/122
  color.copy(horizon).lerp(sky,T.MathUtils.smoothstep(t,-.044,.15)).lerp(zenith,Math.max(0,t)**.74)
  tints.push(color.r,color.g,color.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 const shell=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,vertexColors:true,fog:false}))
 shell.name='park-sky'
 // Centre the sky on every camera including the tall portrait overview.
 shell.frustumCulled=false
 shell.onBeforeRender=(_renderer,_scene,camera)=>{
  shell.position.setFromMatrixPosition(camera.matrixWorld)
  shell.updateMatrixWorld()
 }
 shell.renderOrder=-10
 scene.add(shell)
 const clouds=new T.Group()
 const edge:[number,number][]=[[-8,-.11],[-7.18,.47],[-5.81,.52],[-5.22,1.21],[-4.27,1.44],[-3.49,1.27],[-2.86,2.37],[-1.81,3.18],[.13,3.52],[1.71,3.21],[2.98,2.22],[3.32,1.29],[4.45,1.72],[5.61,1.59],[6.5,.67],[8,.4],[8.9,-.07]]
 for(let i=0;i<22;i++){
  const a=2.39996*i,r=82+i%5*4
  const p=group(clouds,cos(a)*r,10+7*(i%4)+3*sin(i*.71),-10+sin(a)*r)
  p.rotation.y=-PI/2-a
  p.scale.set(1.06+.44*cos(i*7),.83+.43*sin(i*2.78),1)
  cut(p,0xfff9e4,edge,1.12,.23)
  cut(p,0xe1f6fb,[[-7,.15],[7,.19],[4.53,-.47],[-4.11,-.69]],1.13,.12)
 }
 const banks=paint(clouds,'park-clouds',true)
 scene.add(banks)
 return banks
}
function headlands(scene:T.Scene){
 const g=new T.Group()
 function ridge(x:number,z:number,w:number,h:number,c:number){
  const p=group(g,x,-.91,z)
  p.scale.set(w,h,w*.69)
  lathe(p,0xffdb90,[[1.18,0],[1.09,.088],[.76,.135]],10)
  lathe(p,c,[[1.05,.064],[.73,.348],[.425,.766],[.254,.934],[0,1]],9)
 }
 for(let j=0;j<18;j++){
  const a=j*PI/9,r=116+7*sin(24*j),w=7.4+3.1*sin(5.86*j)
  const x=r*cos(a),z=r*sin(a)-28
  ridge(x,z,w,6.7+4*cos(j*2.17),j%2?0x52a78b:0x63a9a1)
  ridge(x+w*.87,z+.35*w,w*.519,2.9+1.42*sin(j*3.7),0x96cb72)
 }
 // A striped beacon marks the end of the channel. The balcony, glass
 // lantern and copper hood sit on the same tapered masonry foundation.
 const light=group(g,-46,.2,26)
 lathe(light,0xf2ca85,[[5.79,-.96],[5.243,-.141],[4.038,.19],[0,.19]],12)
 lathe(light,0x91cb6d,[[4.36,.114],[3.406,.495],[0,.495]],12)
 for(let i=0;i<5;i++){
  const y=.434+i*1.3,r=1.9-.177*i
  lathe(light,i%2?red:cream,[[r,y],[r-.177,y+1.3]],14)
 }
 for(let k=0;k<3;k++)bar(light,navy,0,2.347+k*1.3,1.678-k*.182,.304,.628,.177)
 lathe(light,navy,[[1.021,6.932],[1.672,7.151],[1.672,7.32],[.889,7.32]],16)
 hoop(light,red,0,7.887,0,1.54,.063).rotation.x=PI/2
 for(let i=0;i<8;i++){
  bar(light,red,1.54*cos(i*PI/4),7.54,1.54*sin(i*PI/4),.105,.712,.105)
  bar(light,navy,.94*cos(i*PI/4),8.106,.94*sin(i*PI/4),.085,1.64,.085)
 }
 lathe(light,sun,[[.79,7.23],[.846,8.94]],12)
 lathe(light,teal,[[1.31,8.92],[1.331,9.078],[0,10.12]],12)
 gem(light,gold,0,10.196,0,.183)
 const islands=paint(g,'park-lighthouse')
 islands.castShadow=false
 scene.add(islands)
}

function sailboat(scene:T.Scene,i:number){
 const boat=new T.Group()
 cut(boat,teal,[[-2.61,.4],[2.61,.4],[2.04,-.279],[-1.94,-.279]],1.371)
 for(const s of sides)bar(boat,cream,0,.345,s*.676,5.12,.154,.12)
 bar(boat,navy,-.29,2.34,0,.116,4.78,.116)
 cut(boat,cream,[[-.161,.72],[2.087,.891],[-.175,4.429]],.143)
 cut(boat,i%2?gold:red,[[-.489,.936],[-2.043,1.146],[-.47,3.983]],.14)
 flag(boat,-.291,4.43,0,red)
 const m=paint(boat,'park-sailboat')
 m.castShadow=false
 scene.add(m)
 return m
}
function glints(scene:T.Scene){
 const g=new T.Group()
 for(let i=0;i<627;i++){
  const a=i*2.39996,x=sin(a),z=cos(a)
  const r=((x/71)**8+(z/49)**8)**(-.125)+.75+(i*17.3)%32
  const s=group(g,x*r,-.58,z*r-28)
  s.rotation.y=.314*sin(i*13.3)
  bar(s,i%3?0x92ecdf:0xd9f9ed,0,0,0,.26+(i%9)*.202,.031,.079+(i%3)*.056)
  if(i%3===2)bar(s,0x7ce2e2,.48,0,.293,.67,.023,.086)
 }
 const film=paint(g,'park-glints',true)
 scene.add(film)
 return film
}

export function parkHorizon(scene:T.Scene){
 const clouds=dome(scene),shimmer=glints(scene)
 headlands(scene)
 const sails=Array.from({length:5},(_,i)=>sailboat(scene,i))
 return (t:number)=>{
  clouds.rotation.y=.019*sin(t*.21)
  shimmer.position.set(.72*sin(t*.54),.022*cos(t*1.62),.314*sin(t*.663))
  for(const [i,sail] of sails.entries()){
   const theta=i*1.254+.037*t+.31
   sail.position.set(101*sin(theta),-.556+.042*sin(2*t+i),-28+76*cos(theta))
   sail.rotation.set(.054*cos(t+i),Math.atan2(76*sin(theta),101*cos(theta)),.088*sin(t+i),'YXZ')
  }
 }
}
