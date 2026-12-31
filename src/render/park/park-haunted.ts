import {viewRatio} from '../draw/view-size.ts'
import * as T from 'three'
import {group,oval,shape} from '../pets/toys.ts'
import {hauntedSite,hauntView,hauntDuration} from '../../world/park/park-haunt.ts'
import {arch,block,cylinder,fancyWindow,gable,ring,stars} from './park-atelier.ts'
import {cut} from '../vehicles/transport.ts'
import {paint} from './island/paint.ts'

const slate=0x625d77,stone=0xa69aab,wood=0x49364e,purple=0x655783,gold=0xf2bd72,ink=0x302638
const plum=0x875c72,cream=0xf1ddba,glass=0xa9bec9
function lantern(p:T.Group,x:number,y:number,z:number){
 const g=group(p,x,y,z)
 cylinder(g,wood,0,-.175,0,.16,.07)
 cylinder(g,gold,0,0,0,.124,.27)
 for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])
  block(g,wood,.13*Math.cos(a),0,.13*Math.sin(a),.035,.31,.035)
 shape(g,new T.ConeGeometry(.195,.23,8),wood,0,.27,0)
 ring(g,gold,0,.428,0,.063,.016)
}
function pumpkin(p:T.Group,x:number,y:number,z:number,s=.9){
 const g=group(p,x,y,z)
 for(let k=0;k<8;k++){
  const a=k*Math.PI/4
  oval(g,k%2?0xc77738:0xd99647,.12*s*Math.cos(a),0,.12*s*Math.sin(a),.22*s,.22*s,.21*s)
 }
 cylinder(g,0x6d8156,0,.23*s,0,.046*s,.17*s)
 for(const side of [-1,1])cut(g,wood,[[-.08,-.06],[.06,-.06],[0,.075]],.024,.004,side*.10*s,.03,.285*s).scale.setScalar(s)
}
function moon(p:T.Group,x:number,y:number,z:number,r:number){
 const points:[number,number][]=[]
 for(let i=0;i<=20;i++){const a=-Math.PI*.67+i*Math.PI*1.34/20;points.push([-Math.cos(a)*r,Math.sin(a)*r])}
 for(let i=20;i>=0;i--){const a=-Math.PI*.67+i*Math.PI*1.34/20;points.push([-.12*r-Math.cos(a)*r*.43,Math.sin(a)*r])}
 cut(p,gold,points,.08,.015,x,y,z)
}
function masonry(p:T.Group,x:number,z:number,w:number,rows:number,dir=0){
 const wall=group(p,x,0,z);wall.rotation.y=dir
 for(let j=0;j<rows;j++){
  const n=Math.ceil(w/.8)
  for(let i=0;i<n;i++){
   const b=w/n,xx=-w/2+(i+.5)*b
   block(wall,[0x82798e,0x968aa1,0x8d8398,0xa49aae][(i*5+j*3)%4]!,xx,.28+j*.28,0,b-.023,.255,.12)
  }
 }
}
function facade(p:T.Group){
 // Stone skirt and three timber bays, with a real gabled loft instead of a cone roof.
 block(p,stone,0,.19,0,8.7,.38,9.2)
 block(p,slate,0,2.26,0,7.8,3.76,8.35)
 for(const s of [-1,1]){
  masonry(p,0,s*4.19,7.82,3,s===1?0:Math.PI)
  masonry(p,s*3.92,0,8.3,3,s*Math.PI/2)
  for(const z of [-4.16,4.16]){
   block(p,wood,s*3.86,2.51,z,.22,3.45,.22)
   block(p,stone,s*3.86,.65,z,.36,.33,.34)
  }
  const side=group(p,s*3.94,0,0);side.rotation.y=s*Math.PI/2
  for(const z of [-2.39,0,2.39])fancyWindow(side,wood,gold,glass,z,1.4,.03,1.1,1.7)
  for(const z of [-4.12,4.12]){
   block(p,wood,0,1.12,z,7.85,.19,.18)
   block(p,wood,0,4.02,z,7.95,.22,.22)
   block(p,cream,0,3.78,z,7.78,.075,.08)
  }
  block(p,wood,s*3.94,1.12,0,.15,.19,8.3)
  block(p,wood,s*3.94,4.02,0,.22,.21,8.3)
 }
 cut(p,slate,[[-3.9,4.14],[3.9,4.14],[0,6.36]],.19,.03,0,0,4.1)
 cut(p,slate,[[-3.9,4.14],[3.9,4.14],[0,6.36]],.19,.03,0,0,-4.1)
 const roof=group(p);gable(roof,purple,wood,8.5,9.3,4.05,2.47)
 // Dormer on both visible slopes: angled little peaked roofs and round moon windows.
 for(const s of [-1,1]){
  const dormer=group(p,s*2.52,5.22,2.48)
  dormer.rotation.y=s*Math.PI/2
  block(dormer,slate,0,.3,0,1.42,.69,1.1)
  cut(dormer,plum,[[-.71,.69],[.71,.69],[0,1.21]],.14,.015,0,0,.55)
  gable(dormer,plum,wood,1.68,1.38,.65,.61)
  fancyWindow(dormer,wood,gold,glass,0,.035,.635,.75,.54)
 }
 // Layered entry portal: arch jambs, recessed door planks, metal rails and moon sign.
 const door=group(p,0,0,4.23)
 arch(door,wood,0,.25,0,2.76,3.34,.19)
 arch(door,stone,0,.32,.105,2.36,3.05,.13)
 arch(door,ink,0,.38,.19,2.05,2.78,.13)
 for(const s of [-1,1]){
  arch(door,0x685270,s*.47,.4,.27,.89,2.63,.065)
  for(let i=0;i<3;i++)block(door,wood,s*.47+(i-1)*.22,1.29,.32,.032,1.72,.038)
  block(door,gold,s*.47,1.11,.33,.8,.075,.04)
  ring(door,gold,s*.15,1.49,.385,.093,.018)
 }
 // Shaped stone voussoirs fitted around the top arch.
 for(let i=0;i<=10;i++){
  const a=i*Math.PI/10
  const key=block(door,i===5?gold:stone,1.23*Math.cos(a),2.78+.55*Math.sin(a),.21,.24,.24,.19)
  key.rotation.z=a-Math.PI/2
 }
 for(const s of [-1,1]){
  fancyWindow(p,wood,gold,glass,s*2.54,1.59,4.23,1.22,1.63)
  block(p,wood,s*1.62,1.92,4.27,.13,2.98,.15)
  lantern(p,s*1.66,2.24,4.53)
  pumpkin(p,s*2.56,.65,4.48,s===1?.86:1)
  pumpkin(p,s*3.03,.58,4.47,.64)
 }
 const sign=group(p,0,3.86,4.33)
 arch(sign,wood,0,0,0,2.05,.72,.14)
 arch(sign,plum,0,.065,.084,1.87,.58,.07)
 moon(sign,-.15,.385,.144,.28);stars(sign,gold,.37,.28,.146,.113)
 fancyWindow(p,wood,gold,glass,0,4.65,4.18,1.24,.95)
 for(const s of [-1,1])block(p,wood,s*1.5,4.9,4.21,.11,1.48,.1).rotation.z=s*.68
 // Copper chimney has offset stone courses, cornice and an actual soot opening.
 block(p,stone,-2.12,5.83,-2.35,.75,1.68,.74)
 for(let i=0;i<6;i++)block(p,0x8e8290,-2.12,5.12+i*.25,-1.966,.75,.034,.04)
 block(p,wood,-2.12,6.7,-2.35,.97,.17,.96)
 block(p,ink,-2.12,6.795,-2.35,.64,.03,.61)
}
export function hauntedExterior(scene:T.Scene){
 const g=group(scene,hauntedSite.x,0,hauntedSite.z)
 g.name='park-haunted-house'
 const model=new T.Group();facade(model)
 g.add(paint(model,'haunt-moon-manor'))
 return g
}
function ghostGeometry(){
 const pts:number[]=[],ix:number[]=[]
 const count=32,rows=12
 for(let j=0;j<=rows;j++){
  const u=j/rows
  const theta=u*Math.PI*.69
  const r=.53*Math.sin(theta)
  for(let i=0;i<=count;i++){
   const a=i*2*Math.PI/count,flute=.04*Math.sin(6*a)*u**5
   pts.push((r+flute)*Math.cos(a),.62-1.31*(.5-.5*Math.cos(Math.PI*u))+.12*Math.sin(6*a)*u**7,(r+flute)*Math.sin(a)*.84)
   if(j&&i){const k=j*(count+1)+i;ix.push(k,k-1,k-count-2,k,k-count-2,k-count-1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals()
 return g
}
const shroud=ghostGeometry()
function ghost(parent:T.Object3D,x:number,z:number){
 const g=group(parent,x,.9,z),model=new T.Group(),c=0xe9ddf0
 const cloth=shape(model,shroud,c,0,0,0)
 cloth.material.side=T.DoubleSide
 for(const s of [-1,1]){
  oval(model,c,s*.43,-.14,0,.26,.15,.21).rotation.z=s*.3
  oval(model,ink,s*.16,.20,.423,.064,.091,.031)
  oval(model,plum,s*.265,.035,.412,.09,.03,.031)
 }
 oval(model,wood,0,.016,.447,.066,.035,.025)
 g.add(paint(model,'silken-ghost'))
 return g
}
function archway(p:T.Group,z:number){
 const archRoot=group(p,0,0,z)
 for(const s of [-1,1]){
  block(archRoot,wood,s*3.05,.17,0,.66,.28,.58)
  block(archRoot,stone,s*3.05,1.62,0,.39,2.72,.44)
  block(archRoot,cream,s*3.05,2.87,0,.68,.23,.64)
 }
 for(let i=0;i<20;i++){
  const a=i*Math.PI/20+.009,b=(i+1)*Math.PI/20-.009
  const outline:[number,number][]=[]
  for(let k=0;k<=3;k++){
   const c=a+(b-a)*k/3;outline.push([3.28*Math.cos(c),2.94+1.31*Math.sin(c)])
  }
  for(let k=3;k>=0;k--){
   const c=a+(b-a)*k/3;outline.push([2.82*Math.cos(c),2.94+.94*Math.sin(c)])
  }
  cut(archRoot,i%4===0?cream:stone,outline,.48,.018)
 }
}
export function hauntedInterior(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.07,65)
 scene.background=new T.Color(ink)
 scene.fog=new T.FogExp2(ink,.027)
 scene.add(new T.HemisphereLight(0xc1c6f1,0x6b537b,2.04))
 const sun=new T.DirectionalLight(0xffdbad,1.42);sun.position.set(-4,7,6);scene.add(sun)
 const g=new T.Group(),glow=new T.Group()
 block(g,0x54405c,0,-.18,-4,9,.36,29)
 for(let i=0;i<30;i++)for(let x=-4;x<=4;x++){
  const c=x===0||Math.abs(x)===1?(i%2?0x845b76:0x79546d):(i+x)%2?0x797087:0x665d76
  block(g,c,x,.013,9-i,.98,.035,.98)
 }
 // A runner in the center with inlaid diamond border, clear under the camera.
 for(const s of [-1,1])for(let z=-17;z<=9;z++){
  block(g,0xd5a56c,s*1.48,.036,z,.085,.018,.99)
  if(z%2===0)block(g,gold,s*.99,.038,z,.12,.018,.12).rotation.y=Math.PI/4
 }
 for(const s of [-1,1]){
  const wall=group(g,s*4.1,0,-4);wall.rotation.y=-s*Math.PI/2
  block(wall,slate,0,2.16,0,29,4.32,.2)
  for(const y of [.22,1.18,4.16])block(wall,wood,0,y,.13,29,.15,.22)
  for(let j=0;j<24;j++){
   const x=j*1.2-14
   block(wall,0x8b6c94,x,.65,.13,1.08,.8,.08)
   block(wall,wood,x,.65,.18,.96,.69,.04)
   block(wall,plum,x,.65,.208,.83,.57,.03)
  }
  for(const z of [7,1,-5,-11]){
   fancyWindow(wall,wood,gold,0x92a1cb,z+4,1.58,.18,2.28,2.15)
   const light=group(glow,s*3.875,0,z);light.rotation.y=-s*Math.PI/2
   moon(light,0,2.7,0,.46);stars(light,0xe8d7b9,.68,2.37,.015,.09)
   block(wall,wood,z+4,1.52,.26,2.4,.16,.36)
  }
 }
 block(g,ink,0,4.44,-4,8.4,.22,29)
 for(const z of [6,0,-6,-12]){
  archway(g,z)
  for(const s of [-1,1]){
   lantern(g,s*2.78,2.16,z+.16)
   block(g,wood,s*3.48,.55,z+1.2,.83,.97,.87)
   block(g,cream,s*3.48,1.06,z+1.2,.96,.13,.97)
   pumpkin(g,s*3.48,1.38,z+1.2,.9)
   cylinder(g,0x78556d,s*3.45,.78,z-1,.32,.45)
   lantern(g,s*3.45,1.18,z-1)
  }
  const chandelier=group(g,0,3.69,z+.8);cylinder(chandelier,wood,0,.22,0,.055,.56)
  const frame=ring(chandelier,gold,0,-.037,0,.66,.052);frame.rotation.x=Math.PI/2
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3
   lantern(chandelier,.65*Math.cos(a),-.13,.65*Math.sin(a))
  }
 }
 block(g,wood,0,2.1,-17.25,8.15,4.2,.24)
 arch(g,stone,0,0,-17.04,3.55,3.77,.19)
 arch(g,plum,0,.09,-16.91,3.13,3.46,.1)
 for(const s of [-1,1]){
  arch(g,wood,s*.74,.12,-16.81,1.36,3.29,.07)
  ring(g,gold,s*.22,1.49,-16.75,.107,.021)
 }
 moon(g,0,3.63,-16.85,.26)
 scene.add(paint(g,'haunted-corridor'),paint(glow,'moonlit-mural',true))
 const spirits=[ghost(scene,-2.35,2),ghost(scene,2.34,-3.7),ghost(scene,-2.45,-9.1)]
 const bats=Array.from({length:5},(_,i)=>{
  const b=group(scene,i%2?2.1:-2.1,3.12,4-i*3.7)
  oval(b,ink,0,0,0,.11,.17,.12)
  const wings=[-1,1].map(side=>{
   const w=group(b,side*.08,0,0)
   cut(w,0x52415d,[[0,0],[side*.29,.22],[side*.59,.13],[side*.43,-.02],[side*.36,-.16],[side*.22,-.055],[side*.13,-.13]],.057,.009)
   return w
  })
  return {b,wings}
 })
 function tick(t:number,renderer:T.WebGLRenderer){
  const [x,y,z]=hauntView(t)
  spirits.forEach((s,i)=>{
   const side=i===1?1:-1,near=Math.max(0,1-Math.abs(z-s.position.z)/4)
   s.position.x=side*(2.45-.68*near)
   s.position.y=1.04+.19*Math.sin(t*2+i)
   s.rotation.y=Math.atan2(x-s.position.x,z-s.position.z);s.rotation.z=.06*Math.sin(t*2+i)
  })
  bats.forEach(({b,wings},i)=>{b.position.y=3.08+.15*Math.sin(t*1.3+i);wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*.52*Math.sin(t*8+i))})
  camera.position.set(x,y,z);camera.lookAt(x+.12*Math.sin(t*.6),y-.13,z-4.3)
  camera.aspect=viewRatio();camera.fov=camera.aspect<.7?74:67
  camera.updateProjectionMatrix();renderer.render(scene,camera)
  return t>=hauntDuration
 }
 return {tick,scene,camera}
}
