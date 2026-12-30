import {carve} from '../parts/carvings.ts'
import * as T from 'three'
import {batch,box,group,shape} from '../pets/toys.ts'
import {tailored,shell} from './tailoring.ts'
import type {Region} from '../../world/land/terrain.ts'
import {fitHeadwear} from '../player-clothes/fit.ts';import {softClothes} from '../parts/soft-body.ts'
const brass=0xffc458,ivory=0xfff2cc,leather=0x673c32,night=0x263859
const rim=new T.Shape()
const cutout=new T.Path()
for(const [loop,r] of [[rim,1],[cutout,.94]] as const){
 loop.moveTo(-.58*r,.84*r)
 loop.bezierCurveTo(-1.12*r,.66*r,-1.08*r,-.55*r,-.7*r,-.81*r)
 loop.bezierCurveTo(-.45*r,-1.02*r,.45*r,-1.02*r,.7*r,-.81*r)
 loop.bezierCurveTo(1.08*r,-.55*r,1.12*r,.66*r,.58*r,.84*r)
 loop.quadraticCurveTo(0,1.05*r,-.58*r,.84*r)
}
rim.holes.push(cutout)
const ring=new T.ExtrudeGeometry(rim,{depth:.05,bevelSize:.012,bevelThickness:.012,bevelSegments:2})
const cloth=shell('brim').clone().scale(2,1,2)
const crest=new T.OctahedronGeometry(1)
const dome=shell('visor').clone().scale(2,2,2)
const pane=new T.MeshPhongMaterial({color:0x99eaff,transparent:true,opacity:.125,depthWrite:false})
const jackets={moon:0x4e428a,ice:0x3865ac,lava:0xb13d30,sky:0x206b91,amazon:0x327557,deep:0x15527a,desert:0xb25035,squirrel:0x93522c}
const garments=new WeakMap<T.Object3D,T.Group>()

// Each hood lives on the moving skull while the voyage owns the coat.
export function syncOutfit(head:T.Object3D){
 let wearing=false
 for(const part of head.children){
  const coat=garments.get(part)
  if(!coat)continue
  part.visible=coat.visible
  if(part.visible){fitHeadwear(head,part);wearing=true;head.userData.sleeve=coat.userData.sleeve}
 }
 const visitor=head.children.find(part=>part.name==='guest-headwear')
 if(visitor)visitor.visible=!wearing
 return wearing
}

export function outfit(actor:T.Group,id:Region,i:number){
 const coat=group(actor.getObjectByName('portrait-body')??actor)
 if(id==='home')return coat
 const head=actor.getObjectByName('portrait-head')
 const hat=group(head??coat,0,head?0:1.39,0)
 hat.name='travel-hat';hat.userData.coversEars=id==='ice'
 garments.set(hat,coat)
 const fabric=jackets[id],trim=i?0xff8a80:0xffc654
 coat.userData.sleeve=fabric
 softClothes(tailored(coat,'shirt',fabric,0,.626,0,.924,.657,.748))
 const details=group(coat)
 // A folded fly with parallel topstitching and three brass snaps.
 box(details,night,0,.612,.367,.102,.405,.041)
 for(const s of [-1,1]){
  for(let j=0;j<5;j++)box(details,ivory,.037*s,.485+j*.064,.39,.009,.033,.008)
  box(details,leather,s*.215,.727,-.313,.082,.3,.063).rotation.z=-s*.19
  box(details,trim,s*.176,.791,.306,.305,.089,.097).rotation.z=s*.412
 }
 for(let j=0;j<3;j++)carve('pin',details,brass,0,.506+j*.098,.398,.027,.027,.017)
 tailored(coat,'pouch',leather,0,.687,-.397,.496,.273,.172)
 tailored(coat,'pouch',id==='deep'?brass:0xbf7444,0,.746,-.465,.493,.142,.073)
 box(details,leather,0,.691,-.508,.074,.137,.019)
 box(details,brass,0,.652,-.519,.094,.053,.018)
 softClothes(...details.children);batch(details)

 const trimWork=group(hat)
 const band=(color:number,y:number,width:number,height:number,depth:number)=>
  shape(trimWork,cloth,color,0,y,-.048,width,height,depth)
 const crown=(color:number,h=.51)=>tailored(hat,'cap',color,0,.409+h/2,-.048,1.638,h,1.484)
 if(id==='moon'||id==='deep'){
  const visor=new T.Mesh(dome,pane)
  visor.position.y=.04
  visor.scale.set(.943,.897,.916)
  hat.add(visor)
  shape(trimWork,ring,brass,0,.04,.281,.892,.854,.81)
  for(const s of [-1,1]){
   carve('shell',trimWork,night,s*.899,.004,0,.113,.222,.199)
   carve('pin',trimWork,trim,s*.969,.004,0,.057,.157,.141)
   for(let j=-1;j<=1;j++)box(trimWork,night,s*1.017,j*.054,0,.025,.021,.127)
  }
  box(trimWork,night,0,.885,.122,.366,.194,.249)
  carve('pin',trimWork,brass,0,.886,.254,.139,.14,.064)
  carve('pin',trimWork,ivory,0,.886,.288,.1,.099,.058)
 }else if(id==='ice'){
  crown(fabric)
  band(ivory,.431,.848,.168,.755)
  for(let j=0;j<40;j++){
   const a=j*Math.PI/20
   carve('streak',trimWork,ivory,.82*Math.sin(a),.431,.734*Math.cos(a)-.048,.042,.085,.037)
  }
  for(const s of [-1,1]){
   box(trimWork,night,s*.781,.262,-.086,.071,.481,.14)
   carve('shell',trimWork,ivory,s*.802,.049,-.051,.146,.221,.218)
   carve('pin',trimWork,trim,s*.918,.049,-.051,.045,.13,.133)
  }
  carve('pin',trimWork,trim,0,.972,-.062,.166)
  for(let j=0;j<7;j++){
   const a=j*Math.PI*2/7
   carve('streak',trimWork,trim,.118*Math.sin(a),.985,.118*Math.cos(a)-.062,.079)
  }
 }else if(id==='sky'){
  crown(ivory,.399)
  tailored(hat,'brim',night,0,.445,-.048,1.707,.127,1.563)
  tailored(hat,'brim',night,0,.394,.574,1.237,.072,.553)
  band(brass,.411,.829,.026,.757)
  carve('pin',trimWork,brass,0,.576,.652,.137,.148,.067)
  carve('pin',trimWork,night,0,.576,.696,.098,.106,.047)
  shape(trimWork,crest,ivory,0,.577,.74,.059,.094,.022)
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)carve('leaf',trimWork,brass,s*(.168-j*.014),.578-j*.039,.713,.038,.113-j*.013,.024).rotation.z=-s*1.167
  }
 }else if(id==='lava'){
  crown(0x503343)
  tailored(hat,'brim',leather,0,.498,-.048,1.712,.134,1.568)
  box(trimWork,brass,0,.513,.742,.214,.047,.044)
  for(const s of [-1,1]){
   carve('crest',trimWork,brass,s*.636,.836,-.091,.119,.244,.123).rotation.z=-s*.42
   const goggles=group(hat,s*.235,.512,.701)
   goggles.rotation.y=s*.256
   carve('eye',goggles,trim,0,0,0,.214,.16,.093)
   carve('eye',goggles,night,0,0,.044,.18,.128,.073)
   box(goggles,0x93e2f2,-.04,.04,.112,.041,.115,.018).rotation.z=-.69
  }
 }else if(id==='amazon'){
  crown(0xeac57d,.427)
  band(0xeac57d,.402,.928,.073,.853)
  band(leather,.387,.936,.029,.866)
  band(fabric,.49,.825,.133,.745)
  for(const s of [-1,1])carve('leaf',trimWork,s===1?0x88c858:0x398153,.536-s*.072,.57,.57,.089,.174,.037).rotation.z=s*.58
  carve('pin',trimWork,trim,.543,.474,.563,.074)
 }else if(id==='desert'){
  crown(ivory)
  for(let j=0;j<3;j++){
   const wrap=band(j===1?fabric:ivory,.431+.114*j,.843-.041*j,.138,.757-.028*j)
   wrap.rotation.z=j===1?.088:-.074
  }
  carve('pin',trimWork,brass,0,.568,.677,.136,.157,.068)
  shape(trimWork,crest,0x34bdad,0,.569,.734,.102,.129,.054)
 }else{
  crown(0xa96736)
  band(0x6e3827,.461,.842,.153,.752)
  for(let j=0;j<30;j++){
   const a=j*Math.PI/15
   carve('streak',trimWork,0x92542e,.816*Math.sin(a),.467,.728*Math.cos(a)-.048,.066,.086,.065)
  }
  box(trimWork,leather,0,.942,-.091,.115,.247,.124).rotation.z=-.31
  carve('leaf',trimWork,0x75aa4a,.171,1.022,-.071,.094,.195,.041).rotation.z=-.898
 }
 batch(trimWork)
 return coat
}
