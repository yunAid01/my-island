import * as T from 'three'
import type {Outfit} from '../../world/wardrobe/player-clothes.ts'
import {carve} from '../parts/carvings.ts'
import {group,shape} from '../pets/toys.ts'
import {tailored} from '../wardrobe/tailoring.ts'
import {sin,cos,PI,cream,leaf,gold,rose,ink,sew,piping,button,bow} from './geometry.ts'
import {seasonalHat} from './seasonal-hat.ts'
import {seasonalCoat} from './seasonal-coat.ts'

export function cap(hat:T.Group,o:Outfit){
 const {color,trim,id}=o
 if(id==='sailor'){
  sew(hat,trim,[[.34,.78],[.528,.877],[.67,.86,.011],[.795,.565,.053],[.828,0,.08]])
  sew(hat,ink,[[.326,.792],[.369,.821],[.458,.858]])
  sew(hat,color,[[.557,.882],[.591,.876]])
  button(hat,gold,.082,.832,-.04,.057)
  const badge=group(hat,0,.519,.764)
  carve('shell',badge,ink,0,0,0,.183,.168,.043)
  piping(badge,trim,.021,[[-.12,-.008,.055],[0,-.094,.066],[.12,-.008,.055]])
  piping(badge,trim,.02,[[0,-.087,.064],[0,.066,.064]])
  shape(badge,new T.TorusGeometry(.037,.016,6,14),trim,0,.081,.064)
  for(const s of [-1,1])carve('streak',hat,ink,.092*s,.243,-.793,.058,.29,.027).rotation.z=s*.275
 }else if(id==='berry'){
  sew(hat,color,[[.242,.88],[.447,.905],[.667,.746],[.862,.473],[.953,.227],[.946,0]])
  sew(hat,trim,[[.214,.864],[.245,.903],[.303,.927],[.338,.911]])
  for(let j=0;j<2;j++)for(let k=0;k<14;k++){
   const a=(k+j*.5)*PI/7,r=j?.699:.884
   const seed=carve('pin',hat,cream,r*sin(a),j?.72:.486,r*.9*cos(a)-.04,.026,.054,.012)
   seed.rotation.order='YXZ'
   seed.rotation.set(j?-.836:-.47,a,.12)
  }
  for(let i=0;i<7;i++){
   const branch=group(hat,0,.958,-.04)
   branch.rotation.y=2*PI*i/7
   carve('leaf',branch,i%2?leaf:0x72b34c,0,-.026,.19,.12,.236,.047).rotation.x=-1.21
  }
  piping(hat,0x396d45,.047,[[0,.92,-.04],[0,1.06,0],[.084,1.117,.017]])
 }else if(id==='apron'){
  sew(hat,trim,[[.298,1.047,0,.041],[.354,1.021,0,.036],[.433,.874],[.674,.731],[.8,.49],[.824,0]])
  sew(hat,0xc98639,[[.285,1.041,0,.041],[.306,1.059,0,.042],[.336,1.052,0,.041]])
  sew(hat,color,[[.414,.912],[.563,.818]])
  for(let j=0;j<2;j++)sew(hat,0xdfa352,[[.611+.05*j,.777-.03*j],[.623+.05*j,.771-.03*j]])
  const flower=group(hat,.53,.524,.55)
  flower.rotation.y=.66
  for(let j=0;j<6;j++){
   const a=PI*j/3
   carve('streak',flower,cream,.108*sin(a),.108*cos(a),.03,.057,.099,.029).rotation.z=-a
  }
  button(flower,gold,0,0,.074,.081)
 }else if(id==='snow'){
  sew(hat,color,[[.357,.861],[.586,.791],[.769,.562,-.044],[.926,.365,-.147],[1.051,.152,-.288],[1.068,0,-.318]])
  sew(hat,trim,[[.302,.858],[.331,.886],[.456,.891],[.518,.835]])
  for(let i=0;i<28;i++){
   const a=i*PI/14
   carve('streak',hat,trim,.884*sin(a),.404,.789*cos(a)-.04,.052,.091,.038).rotation.y=a
  }
  for(let i=0;i<7;i++)button(hat,trim,-.343+.118*sin(i*2.4),1.116+.061*cos(4.13*i),.101*cos(i*2.4),.108)
  for(const s of [-1,1]){
   carve('shell',hat,color,s*.813,.047,-.047,.161,.23,.241)
   carve('spark',hat,cream,s*.873,.053,.183,.071,.114,.04)
   piping(hat,trim,.046,[[s*.789,.417,-.041],[s*.836,.181,-.047]])
  }
 }else if(id==='star'){
  const tilt=group(hat,.159,.641,-.029)
  tilt.rotation.z=-.22
  sew(tilt,ink,[[-.097,.632],[-.042,.711],[.026,.692],[.05,.442]])
  sew(tilt,gold,[[-.058,.716],[-.024,.722]])
  sew(tilt,color,[[0,.421],[.282,.458],[.521,.51],[.574,.475],[.591,0]])
  sew(tilt,rose,[[.047,.441],[.192,.468]])
  sew(tilt,gold,[[.506,.517],[.539,.514]])
  for(let i=0;i<9;i++){
   const a=2*PI*i/9
   carve('spark',tilt,trim,.484*sin(a),.327,.437*cos(a)-.04,.064,.086,.025).rotation.y=a
  }
  carve('wing',tilt,cream,-.394,.308,.195,.15,.347,.053).rotation.z=.641
  carve('spark',tilt,gold,-.243,.139,.331,.126,.143,.052)
 }else seasonalHat(hat,o)
}

export function coat(p:T.Group,o:Outfit){
 const {color,trim,id}=o
 tailored(p,'shirt',color,0,.593,0,.891,.658,.696)
 tailored(p,'brim',trim,0,.312,0,.886,.072,.685)
 if(id==='sailor'){
  for(const s of [-1,1]){
   const flap=tailored(p,'pouch',trim,s*.173,.775,.279,.359,.17,.082)
   flap.rotation.z=s*.518
   piping(p,ink,.013,[[0,.65,.36],[s*.14,.711,.338],[s*.294,.804,.296]])
  }
  tailored(p,'pouch',ink,0,.74,-.293,.624,.253,.137)
  carve('spark',p,cream,0,.709,-.371,.06,.065,.028)
  bow(p,rose)
 }else if(id==='berry'){
  tailored(p,'brim',0xb32441,0,.812,-.037,.938,.181,.773)
  tailored(p,'pouch',trim,0,.462,.315,.484,.193,.111)
  for(const s of [-1,1]){
   piping(p,cream,.016,[[s*.094,.861,.309],[s*.111,.714,.381],[s*.099,.619,.385]])
   button(p,gold,s*.099,.605,.385,.029)
   piping(p,0xb32441,.014,[[s*.173,.54,.37],[s*.219,.431,.349]])
  }
  carve('roseHeart',p,rose,0,.465,.38,.068,.064,.014)
  carve('roseHeart',p,trim,0,.601,-.344,.186,.15,.027)
 }else if(id==='apron'){
  tailored(p,'pouch',trim,0,.521,.282,.66,.448,.156)
  for(const s of [-1,1]){
   piping(p,trim,.039,[[s*.214,.655,.322],[s*.229,.855,.246],[s*.256,.868,-.182],[-s*.172,.451,-.344]])
   button(p,0xb76b37,s*.211,.676,.363,.037)
   carve('leaf',p,leaf,.046*s,.593,.373,.043,.082,.014).rotation.z=-s*.66
  }
  tailored(p,'pouch',color,0,.434,.355,.366,.128,.059)
  for(let j=-3;j<=3;j++)piping(p,cream,.007,[[j*.045-.013,.464,.386],[j*.045+.013,.464,.386]])
 }else if(id==='snow'){
  // Scalloped in back and cut away over the knees for running.
  sew(p,color,[[.286,.544,0,.053],[.454,.528],[.791,.431],[.853,.374]],.765)
  sew(p,trim,[[.253,.547,0,.053],[.327,.552,0,.053]],.769)
  tailored(p,'brim',trim,0,.795,0,.988,.211,.774)
  for(let j=0;j<3;j++)carve('streak',p,cream,0,.524,.377,.023,.115,.039).rotation.z=j*PI/3
  carve('spark',p,0x90eceb,0,.711,.395,.084,.091,.033)
 }else if(id==='star'){
  tailored(p,'brim',rose,0,.415,0,.931,.087,.723)
  for(const s of [-1,1]){
   carve('leaf',p,cream,s*.158,.725,.311,.091,.178,.027).rotation.z=-s*.3
   for(let j=0;j<2;j++)button(p,gold,.138*s,.501+.091*j,.345,.028)
   piping(p,gold,.016,[[s*.28,.794,.294],[s*.166,.67,.362],[0,.486,.379]])
   carve('streak',p,color,.209*s,.339,-.298,.127,.242,.052).rotation.z=.344*s
  }
  bow(p,rose)
  carve('spark',p,gold,0,.611,-.349,.124,.157,.035)
 }else seasonalCoat(p,o)
}

export function boot(p:T.Group,{color,trim}:Outfit){
 tailored(p,'brim',color,0,.187,.011,.317,.108,.346)
 tailored(p,'brim',trim,0,.223,.016,.322,.043,.351)
 tailored(p,'brim',color,0,.053,.053,.329,.043,.457)
 button(p,gold,0,.189,.193,.032)
}
