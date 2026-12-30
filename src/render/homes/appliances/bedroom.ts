import {batch,box,group,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {type Build,dark,oak,cream,honey,pearl,navy,green,blue,cherry,sides,disc,loop,joint,feet,lamp,cabinet} from './parts.ts'

export const bed:Build=(model,g,c)=>{
 feet(g,1,1.64,.49)
 box(g,oak,0,.48,0,2.29,.27,3.67)
 box(g,cream,0,.707,0,2.21,.32,3.59)
 box(g,oak,0,.92,-1.82,2.39,1.42,.18)
 box(g,c,0,1.18,-1.71,2.16,.68,.13)
 for(let i=-2;i<=2;i++)carve('spark',g,cream,.36*i,1.33-.073*Math.abs(i),-1.63,.061,.08,.026)
 box(g,pearl,0,.943,-1.2,1.69,.174,.703)
 box(g,c,0,.878,.54,2.27,.15,2.52)
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
  box(g,(i+j)%2?0xf4b6ae:0xe99aa7,.432*i,.955,.584+j*.688,.422,.046,.676)
  carve('roseHeart',g,cream,.432*i,.988,.584+j*.688,.101,.106,.016).rotation.x=-Math.PI/2
 }
 box(g,pearl,0,.982,-.57,2.29,.105,.31)
 const light=lamp(model,honey,0,1.619,-1.708,1.97)
 return u=>{light.emissiveIntensity=.93*(1-u)}
}
export const chair:Build=(model,g,c)=>{
 feet(g,.418,.36,.49)
 box(g,oak,0,.467,.01,1.068,.14,1.02)
 for(const side of sides)box(g,oak,side*.428,1.011,-.434,.116,1.194,.12)
 for(let i=-1;i<=1;i++)box(g,oak,.195*i,1.06,-.435,.065,1.11,.067)
 box(g,c,0,1.58,-.428,1.129,.261,.194)
 carve('leaf',g,cream,0,1.58,-.324,.103,.081,.024)
 const cushion=joint(model,'seat-pad',0,.571,.11)
 box(cushion,c,0,0,0,1.047,.138,.865)
 return u=>{cushion.scale.y=1-.078*u}
}
export const dining:Build=(model,g,c)=>{
 feet(g,.956,.544,.87)
 box(g,dark,0,.849,0,2.18,.15,1.267)
 box(g,c,0,.968,0,2.319,.14,1.46)
 box(g,cream,0,1.042,0,.715,.018,1.456)
 for(const s of sides){
  const x=.701*s
  shape(g,disc,pearl,x,1.076,.049,.302,.064,.302)
  shape(g,disc,honey,x,1.114,.049,.273,.018,.273)
  box(g,navy,x+s*.351,1.055,.087,.032,.031,.431)
  box(g,pearl,.265*s,1.31,-.309,.16,.32,.16)
  shape(g,disc,green,.265*s,1.138,-.309,.145,.171,.145)
  carve('leaf',g,green,.261*s,1.489,-.309,.092,.119,.047)
 }
 const meal=joint(model,'brunch',0,1.128)
 for(const s of sides){
  for(let i=0;i<3;i++)shape(meal,disc,i===1?oak:honey,s*.701,i*.063,.049,.204,.062,.204)
  box(meal,cream,s*.701,.174,.049,.15,.048,.117).rotation.y=.41
  for(const v of sides)carve('roseHeart',meal,cherry,s*.701+v*.13,.193,.137,.049,.071,.038)
 }
 batch(meal)
 return u=>{meal.visible=u>.01;meal.scale.setScalar(.01+.99*u)}
}
export const dresser:Build=(model,g,c)=>{
 cabinet(g,1.75,.825,1.21,c)
 const rows=[0,1,2].map(i=>{
  const row=joint(model,i===2?'top-drawer':'drawer-'+i,0,.443+i*.365,.322)
  box(row,i===2?0xffdfac:c,0,0,0,1.546,.342,.113)
  box(row,oak,0,-.131,-.296,1.47,.047,.579)
  for(const s of sides){
   box(row,oak,s*.699,0,-.292,.049,.26,.55)
   box(row,dark,s*.41,0,.104,.187,.074,.094)
   box(row,i%2?green:cherry,s*.285,-.01,-.32,.481,.155,.35)
   box(row,cream,s*.285,.074,-.32,.074,.017,.35)
  }
  batch(row);return row
 })
 return u=>{rows.forEach((row,i)=>row.position.z=.322+u*(.053+i*.191))}
}
export const wardrobe:Build=(model,g,c)=>{
 cabinet(g,1.91,.962,2.39,c)
 box(g,honey,0,2.206,0,1.71,.058,.077)
 for(let j=-2;j<=2;j++){
  const item=group(g,j*.298,1.664,0)
  item.rotation.y=.976
  shape(item,loop,honey,0,.472,0,.074,.093,.081)
  for(const s of sides)box(item,oak,s*.171,.304,0,.425,.048,.061).rotation.z=-s*.404
  carve('coat',item,[cream,blue,cherry,honey,pearl][j+2]!,0,-.056,0,.327,.392,.058)
  carve('roseHeart',item,c,0,.043,.059,.087,.069,.021)
 }
 box(g,oak,0,.812,0,1.716,.096,.797)
 for(const s of sides)box(g,cream,s*.383,.512,0,.624,.347,.714)
 const doors=sides.map(s=>{
  const leaf=joint(model,s<0?'left-door':'right-door',s*.867,1.39,.382)
  box(leaf,c,-s*.431,0,0,.851,2.243,.119)
  box(leaf,green,-s*.431,0,.071,.711,2.067,.061)
  box(leaf,honey,-s*.741,0,.121,.051,.298,.065)
  carve('wing',leaf,cream,-s*.419,.619,.11,.219,.154,.027).rotation.z=s*.514
  for(const i of [-1,0,1])carve('spark',leaf,honey,-s*(.41+i*.084),-.633+.092*Math.cos(i*3),.112,.044,.066,.016)
  batch(leaf);return leaf
 })
 return u=>{doors.forEach((d,i)=>d.rotation.y=sides[i]!*u*1.36)}
}
export const rug:Build=(model,g,c)=>{
 for(const side of sides)for(let j=-9;j<=9;j++)box(g,cream,1.307*side,.012,j*.09,.137,.018,.032)
 const faces=[c,navy].map((color,i)=>{
  const face=joint(model,'rug-'+i)
  box(face,color,0,.014,0,2.55,.027,1.807)
  for(const s of sides){
   box(face,cream,1.148*s,.028,0,.055,.003,1.68)
   box(face,cream,0,.028,.761*s,2.42,.003,.046)
  }
  for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++)
   carve(i?'spark':'leaf',face,(j+k)%2?cream:honey,j*.416,.032,k*.426,.143,.148,.004).rotation.x=-Math.PI/2
  batch(face);return face
 })
 return u=>{faces.forEach((f,i)=>{f.visible=(u>.5?1:0)===i;f.scale.x=Math.max(.008,Math.abs(1-2*u))})}
}
export const curtains:Build=(model,g,c)=>{
 box(g,oak,0,1.16,-.131,2.387,2.32,.136)
 box(g,0xffb670,0,1.18,-.053,2.2,2.071,.043)
 shape(g,disc,honey,.498,1.61,-.022,.251,.046,.251).rotation.x=Math.PI/2
 for(let j=-2;j<=2;j++)carve('cap',g,j%2?0x7288ba:green,j*.362,.578,0,.361,.43+.111*Math.cos(j*3),.018)
 box(g,cream,0,1.178,.027,2.191,.077,.047)
 box(g,cream,0,1.178,.028,.077,2.098,.047)
 box(g,dark,0,2.397,.106,2.538,.087,.089)
 const folds=sides.map(s=>{
  const drape=joint(model,s<0?'left-drape':'right-drape',s*1.208,0,.089)
  for(let k=0;k<11;k++){
   const x=-s*(k+.5)*.109
   if(k%2===0)shape(drape,loop,honey,x,2.345,.011,.055,.095,.071)
   box(drape,k%2?0x645ba7:c,x,1.185,k%2?.029:.088,.129,2.181,.076)
   box(drape,cream,x,.238,k%2?.072:.129,.126,.068,.021)
  }
  batch(drape);return drape
 })
 return u=>{for(const fold of folds)fold.scale.x=1-.764*u}
}
