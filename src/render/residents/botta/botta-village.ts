import * as T from 'three'
import {bottaCenter,bottaHomes} from '../../../world/residents/botta/botta-village.ts'
import {group,box,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {cut} from '../../vehicles/transport.ts'
import {bottaHouse} from './botta-house.ts'

const ink=0x39283b,cream=0xfff0d1,honey=0xffbc34,wood=0x8e5037,oak=0xc47645,red=0xe24f3d
const mint=0x498f72,blue=0x4782bc,pink=0xf798c3,sky=0xa6e3dd
const sides=[-1,1],pi=Math.PI
const plank=new T.BoxGeometry(),bead=new T.IcosahedronGeometry(1,1)
const hoop=new T.TorusGeometry(.238,.032,7,24),light=new T.CylinderGeometry(1,1,1,16)
type Home=typeof bottaHomes[number]
function beam(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,plank,c,x,y,z,w,h,d)
}
function dot(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 return shape(p,bead,c,x,y,z,r,r,r)
}

// A single draw for each repeated material-independent shape in a building.
const finish=new T.MeshStandardMaterial({roughness:.78})
function bake(root:T.Group,source:T.Group){
 const groups=new Map<T.BufferGeometry,T.Mesh[]>()
 source.updateMatrixWorld(true)
 source.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  if(!groups.has(o.geometry))groups.set(o.geometry,[])
  groups.get(o.geometry)!.push(o)
 })
 for(const [geometry,parts] of groups){
  const batch=new T.InstancedMesh(geometry,finish,parts.length)
  parts.forEach((part,i)=>{
   batch.setMatrixAt(i,part.matrixWorld)
   batch.setColorAt(i,(part.material as T.MeshStandardMaterial).color)
  })
  batch.castShadow=batch.receiveShadow=true
  root.add(batch)
 }
}

function toast(p:T.Group){
 const slice:[number,number][]=[[-.229,-.223],[-.229,.057],[-.291,.098],[-.289,.205],[-.174,.277],[0,.302],[.172,.275],[.289,.201],[.292,.102],[.226,.055],[.226,-.223]]
 cut(p,wood,slice,.147,.035)
 cut(p,cream,slice,.036,.022,0,0,.092).scale.set(.844,.842,1)
 box(p,honey,0,.018,.132,.194,.166,.033).rotation.z=.27
}
function bowl(p:T.Group){
 cut(p,red,[[-.314,.083],[.313,.083],[.266,-.092],[.12,-.205],[-.124,-.205],[-.26,-.091]],.284,.035)
 box(p,cream,0,.088,0,.696,.062,.364)
 beam(p,ink,0,-.212,0,.296,.063,.167)
 for(const s of [-1,0,1])carve('streak',p,cream,s*.162,.26,0,.033,.096,.041).rotation.z=-.353
}
function camera(p:T.Group){
 box(p,ink,0,0,0,.645,.411,.274)
 box(p,0x656279,0,.203,0,.268,.108,.158)
 box(p,sky,0,0,.143,.551,.278,.03)
 for(const [i,c] of [ink,cream,blue].entries())shape(p,light,c,0,.01,.181+i*.039,.182-.041*i,.064,.182-.041*i).rotation.x=pi/2
 dot(p,red,.22,.157,.155,.038)
 dot(p,cream,-.042,.047,.299,.023)
}
function icon(p:T.Group,id:Home['id']){
 if(id==='toast')toast(p)
 else if(id==='spoon')bowl(p)
 else if(id==='peace')camera(p)
 else{
  p.rotation.z=-.57
  box(p,cream,0,-.196,0,.105,.302,.108)
  for(const s of sides)dot(p,cream,s*.048,-.337,0,.076)
  cut(p,0xd97422,[[-.09,-.131],[-.214,.036],[-.231,.229],[-.126,.333],[.069,.352],[.216,.262],[.224,.048],[.104,-.123]],.178,.051)
  for(const s of sides)carve('spark',p,honey,s*.094,.151+.039*s,.147,.046,.054,.017)
 }
}

function stall(root:T.Group,h:Home){
 const base=group(root,h.x,0,h.counter)
 const p=new T.Group()
 for(const s of sides)for(const t of sides)beam(p,wood,s*.911,.376,.872+t*.214,.089,.748,.091)
 box(p,wood,0,.724,.866,2.232,.11,.655)
 box(p,cream,0,.789,.871,2.267,.054,.681)
 for(let j=-5;j<=5;j++){
  const dye=j%2?h.roof:h.accent
  beam(p,dye,.197*j,.551,1.209,.197,.406,.035)
  carve('shell',p,dye,.197*j,.369,1.209,.096,.087,.022)
 }
 if(h.id==='peace'){
  for(let j=0;j<3;j++){
   const leg=group(p,0,0,.844);leg.rotation.y=j*2*pi/3
   beam(leg,ink,.139,1.021,0,.031,.495,.041).rotation.z=.498
  }
  camera(group(p,0,1.381,.834))
 }else for(let j=-1;j<=1;j++){
  shape(p,light,cream,j*.651,.839,.879,.282,.043,.282)
  const treat=group(p,j*.651,1.013,.879)
  treat.scale.setScalar(.58)
  icon(treat,h.id)
 }
 bake(base,p)
}
export function bottaVillage(scene:T.Scene){
 const root=group(scene)
 root.name='botta-village'
 bottaHouse(root)
 for(const h of bottaHomes)stall(root,h)
 const road=new T.Group()
 const {x,z}=bottaCenter
 box(road,0xb88c68,x,.015,z+3.7,18.504,.032,2.899)
 for(let row=0;row<4;row++)for(let i=0;i<17;i++){
  box(road,(row+i)%3?0xf1c893:0xe4ad7e,x+(i-8)*1.06+(row%2?-.18:.18),.041,z+2.699+row*.674,1.018,.034,.642)
 }
 for(let i=-2;i<=2;i++){
  const post=group(road,x+4.499*i,0,z-.965)
  beam(post,wood,0,1.394,0,.124,2.792,.124)
  box(post,ink,0,2.736,0,.398,.142,.398)
  box(post,0xffd85d,0,3.006,0,.317,.453,.317)
  carve('cap',post,ink,0,3.303,0,.287,.154,.263)
  if(i===2)continue
  for(let j=0;j<9;j++){
   const u=(j+.5)/9,y=2.719-.294*Math.sin(pi*u)
   beam(post,wood,u*4.5,y,0,.511,.031,.031).rotation.z=-.205*Math.cos(pi*u)
   cut(post,[red,honey,mint,blue][j%4]!,[[-.155,0],[.155,0],[0,-.236]],.023,.006,u*4.5,y,0)
  }
 }
 bake(root,road)
 return root
}
