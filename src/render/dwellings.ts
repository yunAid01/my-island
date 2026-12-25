import * as T from 'three'
import {box,group,oval,shape} from './toys.ts'
import {carve,type Cut} from './carvings.ts'
import {forms} from './forms.ts'
import {addFacadeHardware} from './facade-hardware.ts'
import type {Region} from '../world/terrain.ts'

const ink=0x332835,wood=0x87472f,oak=0xc9763c,cream=0xffedc4,brass=0xffbf4b
const frost=0xefffff,sky=0x67e2e3,rose=0xff7768
const sides=[-1,1]
type Lot=T.Group
type Section=[height:number,width:number,depth:number]

// Flat front for the sill, cutaway sides for the eaves. Each course
// follows the one below, including the inward curve at the top of a trunk.
const outline=[[-.78,1],[.78,1],[1,.62],[1,-.68],[.74,-1],[-.74,-1],[-1,-.68],[-1,.62]] as const
function loft(...rows:Section[]){
 const points:number[]=[],faces:number[]=[]
 const n=outline.length
 rows.forEach(([y,w,d],j)=>outline.forEach(([u,v],i)=>{
  points.push(u*w,y,v*d)
  if(!j)return
  const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n
  faces.push(k,l,k+n,l,l+n,k+n)
 }))
 const cap=(rows.length-1)*n
 for(let i=1;i<n-1;i++)faces.push(0,i+1,i,cap,cap+i,cap+i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(faces);g.computeVertexNormals()
 return g
}
const frame=loft([0,1.47,1.12],[.23,1.48,1.12],[2.11,1.41,1.12])
const tapered=loft([0,1.51,1.13],[.49,1.32,1.12],[1.78,1.27,1.12],[2.47,1.08,.96])
const deck=loft([0,1.7,1.36],[.15,1.76,1.42],[.22,1.73,1.39])
const pagoda=loft([0,1.81,1.46],[.17,1.64,1.38],[.51,1.18,.96],[1.02,.28,.25])
const acorn=loft([0,1.73,1.44],[.27,1.77,1.48],[.64,1.51,1.24],[1.01,.71,.66],[1.11,.29,.24])
const gable=loft([0,1.63,1.2],[.3,1.23,1.2],[.86,.62,1.2],[1.44,.021,1.2])
const pipe=new T.CylinderGeometry(1,1,1,14)
const rim=new T.TorusGeometry(1,.13,6,24)
const emissive=new Map<number,T.MeshStandardMaterial>()
function light(m:T.Mesh,c:number){
 let mat=emissive.get(c)
 if(!mat){
  mat=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.46,roughness:.36})
  emissive.set(c,mat)
 }
 m.material=mat
}
function facade(g:Lot,c:number,glass:number,symbol:Cut,index:number,port=false){
 const trim=index%2?ink:wood
 box(g,trim,0,.875,1.13,1.07,1.75,.124)
 const door=box(g,c,0,.818,1.203,.88,1.636,.075)
 door.name='door'
 for(const s of sides){
  box(g,trim,s*.191,.802,1.246,.016,1.5,.015)
  const x=s*.886
  if(port){
   shape(g,rim,trim,x,1.09,1.171,.292,.292,.24)
   light(oval(g,glass,x,1.09,1.142,.269,.269,.06),glass)
  }else{
   box(g,trim,x,1.066,1.121,.597,.877,.11)
   light(box(g,glass,x,1.066,1.184,.483,.754,.054),glass)
   box(g,trim,x,1.214,1.223,.484,.045,.041)
   box(g,trim,x,1.066,1.223,.046,.754,.04)
   box(g,c,x,.624,1.187,.607,.094,.245)
  }
 }
 oval(g,brass,index%2?-.298:.298,.747,1.286,.063)
 carve(symbol,g,cream,0,1.268,1.267,.163,.168,.041)
}

function smithy(g:Lot,i:number,s:number){
 const iron=0x514353
 shape(g,frame,iron,0,0,0)
 shape(g,deck,ink,0,2,0)
 shape(g,pagoda,0xa74332,0,2.17,0,1,.71,1)
 for(let k=0;k<2+i%3;k++){
  const x=s*(.93-.55*k),h=(k===0?1.81:1.14)+i*.11
  box(g,ink,x,2.14+h/2,-.52,.478,h,.564)
  for(const offset of [.34,.08])box(g,iron,x,2.14+h-offset,-.52,.578,.12,.663)
  light(box(g,0xff6221,x,2.14+h-.211,-.52,.489,.108,.579),0xff6221)
 }
 for(const side of sides)for(let k=0;k<6;k++)
  box(g,k%2?0x773d45:0x90463d,side*1.413,.184+k*.32,0,.18,.296,1.61)
 box(g,ink,0,1.93,1.249,1.28,.407,.206)
 box(g,brass,0,1.952,1.39,.611,.114,.091).rotation.z=-.6
 box(g,cream,.223,1.809,1.394,.206,.332,.104).rotation.z=-.6
 facade(g,0xbf5636,0xff8825,'flame',i)
}

function windmill(g:Lot,i:number,s:number){
 const azure=[0x5289cc,0x35afa4,0xb979bd,0xe77454][i]!
 shape(g,tapered,cream,0,0,0)
 shape(g,deck,azure,0,2.11,0,.79,.77,.81)
 shape(g,pagoda,azure,0,2.326,0,.81,1.12+i*.113,.82)
 const hub=group(g,0,3.088,1.493)
 box(g,wood,0,3.088,.827,.156,.152,1.372)
 const count=[4,5,3,6][i]!
 for(let k=0;k<count;k++){
  const blade=group(hub)
  blade.rotation.z=k*Math.PI*2/count+s*.34
  box(blade,wood,0,.607,0,.055,1.22,.086)
  box(blade,frost,-.14,.853,.01,.255,.77,.041)
  box(blade,azure,-.14,1.137,.039,.256,.082,.028)
 }
 oval(hub,brass,0,0,.09,.187,.19,.136)
 facade(g,azure,0xffdc82,'wing',i,true)
}

function chalet(g:Lot,i:number,s:number){
 const tint=[0xa03b34,0x496e91,0x2d796d,0x936092][i]!
 shape(g,frame,oak,0,0,0)
 for(let j=0;j<8;j++)box(g,j%2?wood:0x9b593b,0,.128+.259*j,0,3.03,.245,2.23)
 const pitch=1.18+i*.073
 shape(g,gable,wood,0,2,0,1,pitch,1)
 shape(g,forms.roof,tint,0,2.01,0,1.868,pitch*2,1.508)
 shape(g,forms.roof,frost,0,2.203,0,1.872,pitch*2,1.518)
 for(const side of sides)for(let k=0;k<5;k++)
  oval(g,frost,side*1.74,2.167,k*.599-1.166,.168,.17+(k+i)%3*.043,.381)
 box(g,0x704652,s*.849,2.889,-.52,.407,1.793,.49)
 box(g,frost,s*.849,3.798,-.52,.532,.136,.599)
 shape(g,rim,cream,0,2.542,1.224,.307,.307,.37)
 light(oval(g,brass,0,2.542,1.21,.285,.285,.039),brass)
 facade(g,tint,0xffd573,'spark',i)
}

function lodge(g:Lot,i:number,s:number){
 shape(g,frame,0xcd9358,0,0,0)
 for(const side of sides){
  for(let j=-2;j<3;j++)shape(g,pipe,wood,side*1.422,1.05,j*.304,.072,2.1,.072)
  for(const z of [-.916,.916])shape(g,pipe,oak,side*1.361,1.091,z,.14,2.182,.14)
 }
 shape(g,deck,wood,0,2,0)
 for(let j=0;j<3;j++){
  const scale=1-j*.168
  shape(g,pagoda,[0x265d4e,0x448541,0x85a840][j]!,0,2.196+j*(.327+i*.026),0,scale,.98,scale)
 }
 for(let k=-5;k<=5;k++){
  const frond=shape(g,forms.leaf,k%2?0x528c3b:0x88b947,k*.29,2.359,1.284,.56,.46,.42)
  frond.rotation.x=2.82
 }
 for(let k=0;k<=i;k++){
  const x=s*(1.38-k*.148)
  box(g,0x335539,x,1.99,1.248,.027,.539,.031)
  oval(g,k%2?brass:rose,x,1.684,1.248,.108,.145,.109)
 }
 facade(g,0x237a67,0xffcd67,'leaf',i)
}

function courtyard(g:Lot,i:number,s:number){
 const adobe=[0xf6c785,0xfaac76,0xfcd099,0xed9667][i]!
 shape(g,frame,adobe,0,0,0)
 box(g,0xaf6441,0,2.095,0,3.146,.114,2.464)
 for(const side of sides){
  box(g,adobe,side*1.392,2.288,0,.241,.367,2.415)
  box(g,adobe,0,2.289,side*1.084,2.642,.368,.221)
 }
 const x=s*.736,h=.715+i*.212
 box(g,adobe,x,2.118+h/2,-.44,.904,h,.819)
 box(g,cream,x,2.119+h,-.44,1.062,.161,.955)
 for(const offset of [-.19,0,.19])box(g,wood,x+offset,1.848+h,-.024,.122,.301,.038)
 for(let j=-3;j<=3;j++)box(g,j%2?0x208e99:cream,.351*j,1.925,1.373,.357,.086,.634).rotation.x=.246
 for(const side of sides)box(g,wood,side*1.193,.919,1.464,.064,1.838,.068)
 facade(g,0x20798a,0xffd183,'pin',i)
}

function treeHouse(g:Lot,i:number,s:number){
 const cap=[0xa54327,0xb96d29,0x7e4727,0x953f35][i]!
 shape(g,tapered,wood,0,0,0)
 for(const side of sides)for(let j=-2;j<=2;j++)
  oval(g,j%2?0xab6334:0x703822,side*1.249,1.156,j*.294,.223,1.155,.192)
 shape(g,acorn,cap,0,2.125,0,1,1.11+i*.085,1)
 for(let k=-4;k<=4;k++)oval(g,k%2?oak:0xba6333,k*.33,2.288,1.385-Math.abs(k)*.026,.174,.192,.116)
 const top=3.337+i*.094
 box(g,wood,0,top+.144,0,.184,.544,.181).rotation.z=s*.26
 for(let k=0;k<=i;k++)carve('leaf',g,0x699235,s*.307,top+.27,.05,.331,.173,.078).rotation.y=k*1.64
 facade(g,0xc97b44,0xffcf68,'cap',i,true)
}

function shellHouse(g:Lot,i:number,s:number){
 const nacre=[0xc493e7,0x7caddc,0xf698a7,0x7cd0cc][i]!
 shape(g,tapered,nacre,0,0,0)
 shape(g,acorn,0x686bba,0,2.041,0,.961,1.033,.956)
 for(let k=-3;k<=3;k++){
  const fan=group(g,0,1.854,.581)
  fan.rotation.z=k*.276+s*.042
  const length=1.822-.118*Math.abs(k)+.065*i
  oval(fan,k%2?0xffcee2:nacre,0,length*.49,0,.384,length*.535,.496)
  oval(fan,cream,0,length*.947,.175,.107)
 }
 for(const side of sides)for(let j=0;j<3;j++){
  const x=side*(1.286+.067*j),h=.666+.216*((i+j)%3)
  oval(g,rose,x,h*.5,.767-j*.37,.118,h*.5,.148)
  light(oval(g,sky,x,h,.767-j*.37,.151),sky)
 }
 facade(g,0x36548b,sky,'shell',i,true)
}

function observatory(g:Lot,i:number,s:number){
 const band=[0x6259ab,0x21658f,0xaa5685,0x426daf][i]!
 shape(g,frame,0xdedaf4,0,0,0)
 shape(g,deck,band,0,1.977,0)
 oval(g,0xc2cfeb,0,2.156,0,1.443,1.334,1.21)
 oval(g,ink,0,2.396,.592,.409,1.071,.639)
 const scope=group(g,0,2.553,.126)
 scope.rotation.x=.697+i*.109
 scope.rotation.z=-s*.178
 shape(scope,pipe,band,0,.881,0,.289,1.722,.289)
 shape(scope,pipe,brass,0,1.67,0,.355,.233,.355)
 light(shape(scope,pipe,sky,0,1.797,0,.278,.029,.278),sky)
 for(const side of sides){
  box(g,band,side*1.459,1.11,0,.099,1.626,1.17)
  for(let j=-2;j<=2;j++)box(g,0xa1a3cd,side*1.513,1.111+j*.309,0,.034,.031,1.168)
 }
 facade(g,band,sky,'spark',i,true)
}

const builders={lava:smithy,sky:windmill,ice:chalet,amazon:lodge,desert:courtyard,squirrel:treeHouse,deep:shellHouse,moon:observatory}
export function dwelling(house:Lot,id:Region,index:number){
 if(id==='home')throw new Error('Use the plaza cottage on the home island')
 builders[id](house,index,index%2?-1:1)
 addFacadeHardware(house,id)
}
