import * as T from 'three'
import type {Outfit} from '../../world/wardrobe/player-clothes.ts'
import {carve} from '../parts/carvings.ts'
import {group} from '../pets/toys.ts'
import {tailored} from '../wardrobe/tailoring.ts'
import {sin,cos,PI,cream,leaf,gold,rose,ink,sew,piping,button,bow,flower,bark} from './geometry.ts'

export function seasonalCoat(p:T.Group,{color,trim,id}:Outfit){
 if(id==='blossom'||id==='melon'){
  const pink=id==='blossom'
  const wave=pink?.043:.014
  sew(p,color,[[.244,.54,0,wave],[.376,.506],[.595,.426]],.804)
  sew(p,trim,[[.227,.545,0,wave],[.288,.542,0,wave]],.811)
  tailored(p,'brim',trim,0,.585,0,.918,.091,.751)
  if(pink){
   for(const s of [-1,1])carve('roseHeart',p,trim,s*.118,.755,.326,.142,.102,.033)
   bow(p,rose)
   for(let j=0;j<10;j++){
    const a=j*PI/5
    flower(p,.524*sin(a),.374,.426*cos(a)-.04,.067,cream).rotation.y=a
   }
  }else{
   for(const s of [-1,1]){
    piping(p,trim,.032,[[.197*s,.568,.344],[.241*s,.752,.309],[.24*s,.856,0],[.174*s,.597,-.346]])
    button(p,cream,s*.194,.638,.366,.039)
   }
   carve('shell',p,trim,0,.461,.382,.177,.088,.046).rotation.z=PI
   carve('shell',p,cream,0,.483,.418,.146,.073,.03).rotation.z=PI
   carve('shell',p,rose,0,.493,.441,.121,.057,.016).rotation.z=PI
   for(let j=-1;j<=1;j++)button(p,ink,j*.052,.491,.461,.01)
  }
 }else if(id==='honey'){
  for(let i=0;i<2;i++)tailored(p,'brim',trim,0,.446+.172*i,0,.936,.09,.71)
  for(const s of [-1,1]){
   piping(p,trim,.035,[[s*.166,.603,.365],[s*.228,.827,.254],[s*.223,.816,-.213],[s*.198,.599,-.322]])
   button(p,gold,s*.185,.658,.372,.035)
   carve('wing',p,cream,s*.244,.722,-.354,.179,.254,.079).rotation.z=-s*.457
   carve('streak',p,0xffd578,s*.215,.683,-.429,.023,.147,.017).rotation.z=-s*.457
  }
  flower(p,0,.536,.383,.092,cream,6)
 }else if(id==='rain'){
  sew(p,color,[[.238,.526],[.439,.504],[.708,.442],[.832,.453]],.836)
  sew(p,trim,[[.213,.531],[.279,.53]],.839)
  piping(p,trim,.019,[[0,.241,.407],[0,.397,.389],[0,.65,.357],[0,.816,.335]])
  tailored(p,'brim',trim,0,.828,0,.989,.149,.793)
  for(const s of [-1,1]){
   const pocket=group(p,.249*s,.433,.342)
   pocket.rotation.y=s*.512
   tailored(pocket,'pouch',trim,0,0,0,.179,.159,.056)
   tailored(pocket,'pouch',leaf,0,.052,.025,.192,.067,.051)
  }
  for(let i=0;i<3;i++)button(p,cream,.048,.369+i*.15,.407-i*.02,.022)
 }else if(id==='surf'){
  for(const s of [-1,1]){
   const wave=group(p,0,.491,0)
   if(s<0)wave.rotation.y=PI
   for(let j=0;j<3;j++)piping(wave,[ink,trim,cream][j]!,.032,[
    [-.356,j*.063,.212],[-.171,-.05+j*.063,.328],[.158,.065+j*.063,.333],[.355,j*.063,.216]])
  }
  tailored(p,'brim',ink,0,.811,0,.769,.125,.683)
  carve('spark',p,cream,.142,.748,.331,.047,.062,.017)
 }else if(id==='lantern'){
  for(const s of [-1,1]){
   piping(p,cream,.042,[[s*.304,.833,.242],[s*.172,.729,.348],[-s*.139,.511,.349]])
   carve('roseHeart',p,trim,s*.192,.53,-.388,.147,.206,.082).rotation.z=s*1.327
   carve('streak',p,trim,s*.081,.401,-.398,.056,.125,.037).rotation.z=s*.371
  }
  tailored(p,'brim',trim,0,.509,0,.962,.174,.789)
  tailored(p,'brim',rose,0,.511,0,.979,.035,.811)
  button(p,gold,0,.509,-.419,.093)
  flower(p,.186,.539,.389,.091,cream)
  for(let j=-2;j<=2;j++)carve('spark',p,j%2?rose:cream,j*.137,.378,.367-.022*j*j,.047,.065,.018)
 }else if(id==='acorn'){
  tailored(p,'pouch',cream,0,.633,.297,.395,.428,.102)
  for(const s of [-1,1]){
   const panel=group(p,s*.223,.579,.263)
   panel.rotation.y=s*.463
   tailored(panel,'pouch',color,0,0,0,.306,.497,.153)
   piping(panel,trim,.013,[[-s*.103,-.202,.074],[-s*.105,.074,.082],[s*.071,.203,.075]])
   carve('leaf',panel,trim,s*.021,-.079,.096,.054,.089,.019)
  }
  for(let i=0;i<3;i++)button(p,bark,0,.453+i*.104,.362,.026)
 }else if(id==='witch'){
  sew(p,color,[[.222,.557,0,.062],[.412,.511],[.748,.456],[.8,.417]],.837)
  sew(p,trim,[[.201,.562,0,.062],[.251,.562,0,.062]],.842)
  tailored(p,'brim',ink,0,.613,0,.972,.096,.75)
  for(let i=-1;i<=1;i++)carve('shell',p,i?trim:0xffab2d,i*.073,.622,.39-.021*Math.abs(i),.074,.089,.035)
  carve('leaf',p,leaf,.031,.719,.393,.049,.037,.018)
  for(let i=0;i<9;i++){
   const a=2*PI*i/9
   carve('spark',p,gold,.534*sin(a),.387,.446*cos(a)-.04,.046,.068,.012).rotation.y=a
  }
 }else if(id==='detective'){
  sew(p,color,[[.246,.484],[.61,.47],[.806,.438]],.847)
  for(let j=0;j<4;j++)sew(p,trim,[[.31+j*.109,.489-j*.004],[.334+j*.109,.489-j*.004]],.86)
  for(let j=0;j<16;j++){
   const a=j*PI/8
   piping(p,trim,.012,[[.492*sin(a),.239,.424*cos(a)-.04],[.463*sin(a),.741,.398*cos(a)-.04]])
  }
  for(const s of [-1,1]){
   carve('leaf',p,trim,s*.171,.721,.328,.099,.179,.037).rotation.z=-s*.386
   for(let i=0;i<2;i++)button(p,gold,s*.081,.383+.147*i,.39,.032)
  }
  tailored(p,'brim',bark,0,.464,0,.995,.059,.803)
 }else if(id==='ski'){
  for(let j=0;j<4;j++){
   const y=.312+.14*j,r=.474-j*.008
   sew(p,j===2?trim:color,[[y,r-.036],[y+.025,r],[y+.087,r+.015],[y+.123,r],[y+.14,r-.038]],.888)
  }
  piping(p,ink,.026,[[0,.31,.411],[0,.52,.404],[0,.825,.391]])
  tailored(p,'pouch',gold,0,.708,.421,.072,.107,.036)
  for(const s of [-1,1])piping(p,ink,.019,[[s*.218,.37,.35],[s*.312,.481,.283]])
 }else if(id==='santa'){
  tailored(p,'brim',trim,0,.331,0,.996,.153,.757)
  tailored(p,'brim',trim,0,.806,0,.956,.166,.769)
  tailored(p,'pouch',trim,0,.59,.334,.126,.464,.061)
  tailored(p,'brim',bark,0,.49,0,.956,.105,.786)
  tailored(p,'pouch',gold,0,.491,.394,.207,.136,.041)
  tailored(p,'pouch',bark,0,.491,.418,.127,.072,.019)
  for(let i=0;i<2;i++)button(p,bark,0,.621+.095*i,.383,.028)
 }else if(id==='deer'){
  for(let j=0;j<12;j++){
   const a=j*PI/6
   const knit=group(p,.452*sin(a),.51,.367*cos(a))
   knit.rotation.y=a
   carve('spark',knit,cream,0,0,0,.089,.116,.027)
   button(knit,cream,.103,.098,0,.016)
  }
  tailored(p,'brim',trim,0,.772,0,.991,.167,.817)
  carve('streak',p,trim,-.209,.588,.354,.099,.272,.034).rotation.z=-.352
  for(let i=0;i<4;i++)carve('streak',p,cream,-.369+i*.04,.34,.366,.012,.061,.017).rotation.z=-.356
  button(p,gold,0,.674,.406,.079)
  button(p,bark,0,.641,.474,.018)
 }
}
