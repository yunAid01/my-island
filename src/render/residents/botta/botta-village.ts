import * as T from 'three'
import {bottaCenter,bottaHomes} from '../../../world/residents/botta/botta-village.ts'
import {group,box,shape} from '../../toys.ts'
import {carve} from '../../carvings.ts'
import {cut} from '../../transport.ts'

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

function roof(p:T.Group,h:Home){
 const {id,roof,accent}=h
 if(id==='peace'){
  // Split the studio cornice like the two-tone fringe on the camera host.
  for(const s of sides){
   const c=s===1?blue:pink
   box(p,c,s*.941,3.153,0,1.883,.749,3.188)
   for(let j=0;j<3;j++)beam(p,cream,s*(.294+j*.562),3.161,1.614,.077,.556,.04).rotation.z=.48
  }
  box(p,ink,0,3.591,0,3.937,.174,3.286)
  box(p,roof,0,3.754,-.187,2.798,.241,2.458)
  for(const s of sides)for(let j=0;j<3;j++)dot(p,cream,s*(.88+.333*j),3.602,1.661,.056)
 }else{
  // Distinct gables and eave profiles for the bakery, chicken shop and diner.
  const pitch=id==='toast'?.508:id==='chicken'?.623:.322
  const rise=1.937*Math.tan(pitch),top=2.803+rise
  cut(p,cream,[[-1.757,2.629],[0,top-.071],[1.757,2.629]],2.624,.013)
  const width=1.96/Math.cos(pitch)
  for(const s of sides){
   const side=group(p,.962*s,2.804+rise*.5,0)
   side.rotation.z=-s*pitch
   beam(side,wood,0,.001,0,width,.196,3.271)
   for(let i=0;i<5;i++){
    const x=(i-2)*width/5
    box(side,i%2?roof:accent,x,.102,0,width*.204,.122,3.241)
    beam(side,roof,x,.177,0,width*.188,.029,3.234)
   }
   box(side,cream,0,.019,1.641,width+.055,.147,.097)
   if(id==='spoon')for(let i=0;i<10;i++)box(side,roof,s*width*.482,.137,-1.416+i*.313,.519,.101,.285).rotation.z=s*.564
  }
  box(p,roof,0,top+.126,0,.286,.193,3.412)
  if(id==='toast'){
   box(p,red,-1.142,3.568,-.689,.524,1.317,.521)
   for(let i=0;i<2;i++)box(p,wood,-1.142,4.183+.161*i,-.689,.649,.134,.629)
  }
 }
 const sign=group(p,0,id==='spoon'?3.115:3.327,1.738)
 carve('shell',sign,wood,0,0,0,.653,.599,.087)
 carve('shell',sign,honey,0,0,.068,.603,.552,.074)
 carve('shell',sign,roof,0,0,.122,.54,.491,.064)
 icon(group(sign,0,0,.293),h.id)
}

function house(root:T.Group,h:Home){
 const lot=group(root,h.x,0,h.z)
 lot.name='botta-house-'+h.id
 const p=new T.Group()
 const {roof:dye,accent}=h
 box(p,wood,0,.184,0,3.544,.366,2.864)
 box(p,cream,0,1.541,0,3.397,2.478,2.663)
 for(let j=0;j<3;j++)beam(p,oak,0,.347+j*.156,1.351,3.392,.137,.093)
 for(const s of sides){
  for(const f of sides)beam(p,wood,s*1.65,1.535,f*1.327,.183,2.551,.109)
  const w=group(p,s*1.069,1.548,1.381)
  box(w,wood,0,0,0,.914,1.119,.094)
  for(const t of sides)for(const q of sides)box(w,t*q===1?sky:0x69adc0,t*.194,q*.241,.047,.357,.448,.042)
  for(const t of sides)beam(w,cream,t*.202,.119,.074,.029,.139,.017).rotation.z=-.576
  box(w,dye,0,-.606,.054,.988,.134,.314)
  for(let j=0;j<5;j++){
   const c=j%2?cream:accent
   box(w,c,(j-2)*.195,.635,.144,.198,.045,.538).rotation.x=.362
   carve('shell',w,c,(j-2)*.195,.529,.391,.099,.108,.027)
  }
 }
 const door=group(p,0,1.172,1.429)
 cut(door,wood,[[-.493,-.857],[-.493,.744],[-.324,.934],[0,1.037],[.329,.933],[.493,.729],[.493,-.857]],.154,.026)
 for(let j=-2;j<=2;j++)beam(door,dye,j*.169,-.026-.023*j*j,.09,.162,1.592-.044*j*j,.043)
 box(door,cream,0,.376,.117,.512,.427,.032)
 for(const s of sides)beam(door,sky,s*.113,.376,.14,.187,.341,.038)
 dot(door,honey,.281,-.027,.16,.077)
 for(let j=0;j<2;j++)box(p,oak,0,.084+j*.149,1.747-.185*j,1.423,.152,.381)
 roof(p,h)
 bake(lot,p)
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
 // One broad two-storey share house with four recognizable shop bays.
 const shared=group(root,bottaCenter.x,0,bottaCenter.z-2.9)
 shared.name='botta-shared-house'
 const hall=new T.Group()
 box(hall,wood,0,.18,0,17.45,.35,3.02)
 box(hall,cream,0,2.6,0,17.24,4.85,2.68)
 box(hall,wood,0,2.65,0,17.42,.17,2.83)
 box(hall,wood,0,4.94,0,17.55,.24,2.94)
 for(const s of sides){
  const r=box(hall,red,0,5.36,s*.77,17.8,.22,1.77);r.rotation.x=s*.36
 }
 box(hall,wood,0,5.69,0,17.95,.15,.28)
 for(const x of [-4.5,0,4.5])beam(hall,wood,x,2.61,1.39,.14,4.89,.13)
 for(const x of [-8.53,8.53])beam(hall,wood,x,2.61,1.39,.18,4.89,.13)
 bake(shared,hall)
 for(const h of bottaHomes){
  const bay=group(root,h.x,0,h.z),trim=new T.Group()
  bay.name='botta-house-'+h.id // stable named bay, not an independent house
  box(trim,wood,0,1.12,1.405,1.05,2.05,.13)
  box(trim,h.roof,0,1.12,1.48,.88,1.91,.07)
  dot(trim,honey,.3,1.03,1.54,.065)
  for(const y of [1.48,3.7])for(const x of (y<2?[-1.45,1.45]:[-.78,.78])){
   box(trim,wood,x,y,1.39,1.13,1.12,.14)
   box(trim,sky,x,y,1.48,.96,.96,.055)
   box(trim,cream,x,y,1.52,.08,.96,.038)
   box(trim,cream,x,y,1.52,.96,.08,.038)
  }
  box(trim,h.roof,0,2.49,1.49,3.15,.15,.37)
  icon(group(trim,0,2.95,1.56),h.id)
  bake(bay,trim)
  stall(root,h)
 }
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
