import type {Group,Scene} from 'three'
import {span,rise} from '../world/harbor.ts'
import {houses} from '../world/walk.ts'
import {mainHomes} from '../world/main-homes.ts'
import {seatRole} from './island-storage.ts'
import {fields,plotCenters} from '../world/fields.ts'
import {forms} from './forms.ts'
import {carve} from './carvings.ts'
import {batch,box,group,shape} from './toys.ts'
import {bed} from './crops.ts'
import {joinedField,plotSize} from './joined-field.ts'
import {assemble} from './construction.ts'

export {plotCenters}
const oak=0x905033,plank=0xd68d4b,cream=0xffefc7,gold=0xffbf45
const sides=[-1,1]

function veranda(p:Group,paint:number){
 for(const s of sides){
  const x=1.114*s
  box(p,oak,x,.099,1.366,.958,.194,.413)
  for(let i=0;i<5;i++)box(p,plank,x+(i-2)*.185,.206,1.371,.176,.04,.419)
  box(p,cream,x,.531,1.573,.932,.076,.075)
  for(let i=-2;i<=2;i++){
   box(p,cream,x+i*.207,.366,1.573,.049,.349,.049)
  }
  for(const u of [.702,1.521]){
   box(p,oak,s*u,1.036,1.566,.075,1.766,.075)
   box(p,cream,s*u,1.651,1.566,.096,.137,.103)
  }
  box(p,oak,s*.752,1.697,1.534,.044,.153,.042)
  box(p,gold,s*.752,1.559,1.534,.121,.161,.115)
  for(const y of [1.474,1.648])box(p,oak,s*.752,y,1.534,.163,.04,.151)
 }
 for(let j=-7;j<=7;j++){
  const c=j%2?paint:cream
  box(p,c,j*.218,1.877,1.511,.218,.083,.541).rotation.x=.331
  carve('beak',p,c,j*.218,1.755,1.747,.107,.086,.046)
 }
 box(p,oak,0,1.779,1.697,3.283,.074,.077)
}

// Side bays face outwards and stay within the cottage collision margins.
function bayWindows(p:Group,paint:number){
 for(const s of sides){
  const bay=group(p,s*1.559,0,0)
  bay.rotation.y=s*Math.PI/2
  box(bay,plank,0,.757,0,1.582,1.384,.204)
  box(bay,oak,0,1.157,.106,1.413,1.087,.136)
  for(const column of [-1,0,1]){
   const x=column*.435
   box(bay,0xffe79a,x,1.153,.174,.378,.901,.046)
   box(bay,cream,x,1.273,.199,.397,.055,.026)
   carve('spark',bay,cream,x-.072,1.419,.201,.044,.079,.009)
  }
  box(bay,oak,0,.567,.129,1.617,.117,.236)
  box(bay,paint,0,1.795,.09,1.762,.15,.381).rotation.x=.301
  for(const edge of sides){
   box(bay,oak,edge*.594,.395,.137,.076,.283,.086).rotation.x=-.519
   const shutter=group(p,s*1.043+edge*.438,1.154,1.262)
   box(shutter,paint,0,0,0,.105,.902,.069)
   for(let j=-3;j<=3;j++)box(shutter,cream,0,j*.109,.041,.088,.032,.031)
  }
 }
}
function tower(p:Group,paint:number){
 // The rear-left ridge is free of the existing right chimney.
 const turret=group(p,-.911,0,-.375)
 box(turret,0xffdc9b,0,3.025,0,1.038,1.857,1.054)
 for(const y of [3.165,3.951])box(turret,oak,0,y,0,1.133,.122,1.146)
 for(let i=0;i<4;i++){
  const wall=group(turret)
  wall.rotation.y=i*Math.PI/2
  box(wall,oak,0,3.559,.532,.714,.675,.067)
  box(wall,0xffdf81,0,3.559,.574,.596,.554,.032)
  box(wall,cream,0,3.558,.604,.058,.621,.031)
  box(wall,cream,0,3.593,.604,.619,.043,.031)
  for(const s of sides)box(wall,paint,.458*s,3.552,.53,.09,.718,.077)
 }
 for(let j=-3;j<=3;j++)shape(turret,forms.roof,j%2?paint:oak,0,4.021,j*.188,.761,1.067,.098)
 box(turret,gold,0,4.962,0,.047,.526,.049)
 carve('spark',turret,gold,0,5.222,0,.114,.127,.057)
}
function additions(home:Scene,i:number){
 const {x,z,angle,roof:paint,role}=mainHomes[seatRole(i)]!
 const cottage=group(home,x/span,0,z/span)
 cottage.name=x<0?'left-upgrades':'right-upgrades'
 cottage.rotation.y=angle
 if(role>=2)cottage.scale.set(1/span,1.41/rise,1/span)
 else cottage.scale.set(.38,.66,.38)
 const changes=[veranda,bayWindows,tower].map(make=>{
  const node=group(cottage)
  node.name=make.name
  make(node,paint)
  batch(node)
  node.visible=false
  return node
 })
 return (level:number)=>{
  for(let j=0;j<changes.length;j++){
   const node=changes[j]!
   node.visible=level>j
   if(node.visible)assemble(node,level-j)
  }
 }
}

function gardenWindmill(root:Group,frame:Group){
 const {x,z:center}=fields[0],z=center-2.982
 for(const s of sides){
  box(frame,oak,x+s*.217,.793,z,.125,1.685,.156).rotation.z=s*.173
  for(let i=0;i<3;i++){
   box(frame,oak,x+s*(.775+i*.987),.371,z,.144,.802,.163)
   box(frame,cream,x+s*(.775+i*.987),.797,z,.171,.094,.191)
  }
  for(const y of [.232,.561])box(frame,plank,x+s*1.494,y,z-.115,2.913,.113,.096)
 }
 box(frame,plank,x,1.494,z,.381,.357,.35)
 box(frame,oak,x,1.494,z+.232,.106,.108,.284)
 const rotor=group(root,x,1.494,z+.341)
 for(let i=0;i<4;i++){
  const blade=group(rotor)
  blade.rotation.z=i*Math.PI/2
  box(blade,oak,0,.404,0,.061,.855,.066)
  box(blade,i%2?0x4ba98a:0xe85541,.117,.523,0,.211,.569,.056).rotation.y=.432
  box(blade,cream,.117,.719,0,.214,.071,.081).rotation.y=.432
 }
 carve('spark',rotor,gold,0,0,.061,.161,.166,.053)
 batch(rotor)
 return rotor
}

// Hand-painted signs sit behind the beds, clear of the working lane.
function gardenFence(frame:Group,field:typeof fields[number]){
 const pond=field===fields[1],paint=pond?0x249b98:0xd7553b
 const fence=group(frame,field.x,0,field.z-2.96)
 for(const y of [.25,.61])box(fence,plank,0,y,-.12,5.62,.125,.089)
 for(let i=-3;i<=3;i++){
  const x=i*.9
  box(fence,oak,x,.43,0,.146,.91,.17)
  box(fence,paint,x,.884,0,.188,.127,.211)
 }
 box(fence,oak,0,1.19,0,1.39,.93,.163)
 box(fence,cream,0,1.19,.082,1.262,.802,.051)
 if(pond){
  carve('beak',fence,paint,-.066,1.2,.143,.32,.21,.04)
  carve('crest',fence,paint,.25,1.2,.143,.181,.17,.04).rotation.z=Math.PI/2
  carve('pin',fence,cream,-.204,1.24,.185,.039,.039,.018)
 }else{
  carve('chest',fence,paint,0,1.12,.143,.271,.225,.04)
  box(fence,oak,0,1.38,.143,.041,.179,.025).rotation.z=.14
  carve('leaf',fence,0x498346,.13,1.43,.149,.152,.064,.039)
 }
}

export function homestead(home:Scene){
 const root=group(home)
 root.name='kitchen-garden'
 root.scale.set(1/span,1/rise,1/span)
 const frame=group(root)
 const soil=group(root)
 soil.name='village-field-soil'
 joinedField(soil,plotCenters.map(([x,z],i)=>({x,z,y:0,tag:i})),{pitchX:3,pitchZ:2.8,width:plotSize,depth:plotSize})
 const plots=plotCenters.map(([x,z],i)=>bed(root,x,z,i))
 const rotor=gardenWindmill(root,frame)
 for(const field of fields.slice(1))gardenFence(frame,field)
 batch(frame)
 const cottages=houses.map((_,i)=>additions(home,i))
 return (stages:readonly number[],crops:readonly number[],levels:readonly number[],t:number)=>{
  for(let i=0;i<plots.length;i++)plots[i]!(stages[i]??-1,crops[i]??0,t)
  for(let i=0;i<cottages.length;i++)cottages[i]!(levels[i]??0)
  rotor.rotation.z=-t*1.22+.21*Math.sin(t*2.05)
 }
}
