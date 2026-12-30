import * as T from 'three'
import type {Outfit} from '../../world/wardrobe/player-clothes.ts'
import {carve} from '../parts/carvings.ts'
import {group} from '../pets/toys.ts'
import {tailored} from '../wardrobe/tailoring.ts'
import {sin,cos,PI,cream,leaf,gold,rose,ink,sew,piping,button,flower,bark,clover} from './geometry.ts'

export function seasonalHat(hat:T.Group,{color,trim,id}:Outfit){
 if(id==='blossom'){
  // Pleated organza brim, a wrapped ribbon and a spray of cherry blossom.
  sew(hat,trim,[[.284,1.059,0,.063],[.393,.971,0,.038],[.457,.837],[.647,.721],[.773,.549],[.813,0]])
  sew(hat,color,[[.272,1.072,0,.063],[.31,1.061,0,.061]])
  sew(hat,rose,[[.433,.867],[.532,.818]])
  flower(hat,.54,.536,.6,.182,color).rotation.y=.68
  flower(hat,.34,.48,.709,.115,cream).rotation.y=.38
  carve('leaf',hat,clover,.658,.617,.47,.063,.173,.052).rotation.z=-.67
 }else if(id==='honey'){
  sew(hat,color,[[.285,.864],[.5,.851],[.662,.747],[.825,.475],[.886,.237],[.9,0]])
  sew(hat,trim,[[.258,.877],[.389,.889],[.416,.881]])
  sew(hat,trim,[[.563,.825],[.65,.77]])
  for(const s of [-1,1]){
   piping(hat,trim,.038,[[s*.239,.77,.128],[s*.257,.952,.179],[s*.375,1.063,.195]])
   button(hat,trim,s*.377,1.063,.195,.093)
   button(hat,cream,s*.383,1.086,.273,.028)
  }
 }else if(id==='rain'){
  sew(hat,color,[[.209,.885],[.456,.898],[.702,.709],[.808,.522],[.847,0]])
  sew(hat,trim,[[.226,.912],[.287,.93],[.327,.905]])
  for(const s of [-1,1]){
   const eye=group(hat,s*.484,.714,.29)
   carve('shell',eye,color,0,0,0,.232,.223,.194)
   carve('shell',eye,cream,0,0,.127,.165,.157,.086)
   carve('shell',eye,ink,-s*.016,.009,.203,.073,.091,.032)
   button(eye,cream,.012,.048,.232,.026)
  }
  piping(hat,ink,.021,[[-.17,.509,.733],[0,.46,.772],[.17,.509,.733]])
 }else if(id==='surf'||id==='ski'){
  const ski=id==='ski',lens=ski?0xf57943:0x2783af
  if(ski){
   sew(hat,color,[[.273,.884],[.424,.891],[.703,.767],[.84,.526],[.895,0]])
   for(const s of [-1,1])carve('shell',hat,trim,s*.833,.122,0,.159,.242,.218)
   sew(hat,ink,[[.382,.905],[.522,.876]])
  }else{
   sew(hat,trim,[[.313,.853],[.557,.803],[.711,.664],[.81,.412],[.846,0]])
   sew(hat,color,[[.368,.87],[.452,.849]])
  }
  for(const s of [-1,1]){
   const frame=group(hat,s*(ski?.248:.207),ski?.488:.426,.709)
   frame.rotation.order='YXZ';frame.rotation.set(-.34,s*.286,-s*.068)
   const radius=ski?.287:.184
   carve('chest',frame,ski?ink:color,0,0,0,radius,.157,.064)
   carve('chest',frame,lens,0,0,.048,radius-.024,.127,.038)
   carve('streak',frame,cream,-.039,.031,.091,.019,.084,.009).rotation.z=-.59
  }
  if(!ski)piping(hat,ink,.018,[[-.052,.423,.758],[0,.44,.77],[.052,.423,.758]])
  else for(let i=0;i<3;i++)piping(hat,trim,.019,[[i*.102-.102,.715,.46],[i*.096-.096,.896,0],[i*.102-.102,.661,-.58]])
 }else if(id==='melon'){
  sew(hat,color,[[.343,.837],[.497,.824],[.683,.665],[.798,.364],[.813,0]])
  sew(hat,cream,[[.357,.861],[.437,.855]])
  sew(hat,trim,[[.188,1.018],[.242,1.012],[.384,.875]])
  for(let j=0;j<12;j++){
   const a=j*PI/6
   carve('pin',hat,ink,.783*sin(a),.569,.708*cos(a)-.04,.037,.06,.027).rotation.y=a
  }
  button(hat,clover,0,.824,-.04,.064)
 }else if(id==='lantern'){
  const knot=group(hat,.459,.612,.129)
  knot.rotation.z=-.43;knot.rotation.y=.523
  for(const s of [-1,1]){
   carve('wing',knot,color,.236*s,.099,.194,.254,.204,.071).scale.x*=s
   carve('spark',knot,trim,.295*s,.117,.274,.068,.093,.026)
  }
  flower(knot,0,.089,.265,.181,rose,6)
  for(let i=0;i<3;i++){
   const x=.227+i*.066,y=.273+i*.041
   piping(hat,trim,.013,[[.665,.646,.414],[.745,.501,.368],[.772,y,x]])
   carve('pin',hat,i===1?gold:rose,.772,y-.052,x,.035,.074,.03)
  }
 }else if(id==='acorn'){
  sew(hat,trim,[[.297,.859],[.531,.827],[.695,.643],[.824,0]])
  sew(hat,bark,[[.529,.845,0,.018],[.554,.86],[.733,.726],[.864,.421],[.904,.113],[.89,0]])
  for(let j=0;j<20;j++){
   const a=j*PI/10
   const stud=carve('leaf',hat,color,.817*sin(a),.641,.745*cos(a)-.04,.084,.101,.034)
   stud.rotation.order='YXZ';stud.rotation.set(-.59,a,.243)
  }
  piping(hat,bark,.065,[[0,.853,-.04],[0,1.013,-.04],[-.091,1.065,-.038]])
  carve('leaf',hat,leaf,.192,.944,.02,.201,.115,.052)
 }else if(id==='witch'){
  sew(hat,color,[[.244,1.144,0,.084],[.315,1.127,0,.076],[.387,.882],[.59,.791],[.797,.529,.09],[.997,.219,.249],[1.093,.103,.518],[.972,0,.726]])
  sew(hat,trim,[[.244,1.147,0,.084],[.279,1.152,0,.082]])
  sew(hat,trim,[[.428,.878],[.578,.815]])
  const buckle=group(hat,-.243,.513,.708)
  buckle.rotation.y=-.23
  carve('shell',buckle,ink,0,0,0,.137,.122,.048)
  carve('spark',buckle,gold,0,0,.054,.082,.095,.022)
  carve('spark',hat,gold,.749,.849,.012,.091,.145,.036)
 }else if(id==='detective'){
  sew(hat,color,[[.309,.839],[.512,.894],[.681,.765],[.784,.466],[.833,0]])
  for(const s of [-1,1]){
   const brim=group(hat,0,.325,s*.695)
   brim.rotation.x=s*.182
   tailored(brim,'pouch',trim,0,0,0,1.18,.077,.658)
   carve('wing',hat,trim,s*.813,.364,0,.106,.244,.228).rotation.z=-s*.182
  }
  for(let i=0;i<8;i++){
   const gore=group(hat)
   gore.rotation.y=i*PI/4
   piping(gore,trim,.014,[[0,.397,.746],[0,.549,.773],[0,.698,.635],[0,.818,.273],[0,.839,0]])
  }
  button(hat,bark,0,.85,-.036,.063)
 }else if(id==='santa'){
  sew(hat,color,[[.305,.848],[.624,.788],[.819,.6,-.13],[.998,.328,-.363],[.983,.212,-.682],[.801,.147,-.828],[.612,0,-.881]])
  sew(hat,trim,[[.255,.865],[.302,.913],[.478,.914],[.52,.848]])
  for(let i=0;i<21;i++){
   const a=i*2*PI/21
   carve('shell',hat,trim,.89*sin(a),.382,.8*cos(a)-.04,.147,.135,.059).rotation.y=a
  }
  for(let i=0;i<6;i++)button(hat,trim,-.891+.076*sin(i*2),.613+.08*cos(i*2),.077*sin(i*5),.108)
 }else if(id==='deer'){
  sew(hat,color,[[.292,.846],[.476,.845],[.593,.759],[.763,.579],[.806,0]])
  sew(hat,trim,[[.248,.887],[.373,.882]])
  for(const s of [-1,1]){
   carve('ear',hat,color,s*.801,.499,.008,.137,.273,.103).rotation.z=-s*.882
   carve('ear',hat,0xffbd86,s*.812,.504,.084,.079,.167,.041).rotation.z=-s*.882
   piping(hat,bark,.066,[[s*.412,.593,.013],[s*.547,.827,.016],[s*.562,1.105,.034]])
   piping(hat,bark,.053,[[s*.54,.813,.014],[s*.742,.914,.009],[s*.771,1.004,.011]])
   piping(hat,bark,.046,[[s*.555,.935,.031],[s*.415,1.002,.043],[s*.403,1.104,.03]])
  }
  button(hat,trim,0,.438,.732,.114)
  button(hat,cream,-.028,.468,.831,.029)
 }
}
