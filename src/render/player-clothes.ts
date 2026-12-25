import * as T from 'three'
import {clothes,validOutfit,type Outfit} from '../world/player-clothes.ts'
import {carve} from './carvings.ts'
import {group,shape} from './toys.ts'
import {syncOutfit} from './outfit.ts'
import {petal as rosePetal} from './season-motifs.ts'
import {seasonBoot,seasonCoat,seasonHat} from './season-cuts.ts'
import type {SeasonOutfit} from '../world/season-clothes.ts'
import {tailored} from './tailoring.ts'

const {sin,cos,PI}=Math
const cream=0xfff2cf,leaf=0x4b9850,gold=0xffba3d,rose=0xd73b51,ink=0x243d5c
export const yarn=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
const bead=new T.DodecahedronGeometry(1)
type Point=[number,number,number]
type Ring=[height:number,radius:number,offset?:number,wave?:number]

// Sew a profile around the head. A signed offset tips the crown, while a
// rippled hem or fluted cap can have a different fullness in each row.
function sew(p:T.Group,c:number,rows:Ring[],depth=.9){
 const pos:number[]=[],indices:number[]=[],n=48
 rows.forEach(([y,r,offset=0,wave=0],i)=>{
  for(let j=0;j<n;j++){
   const a=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n
   pos.push(r*sin(a)+offset,y+wave*sin(6*a+.3),r*depth*cos(a)-.04)
   if(i)indices.push(k-n,l-n,k,k,l-n,l)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 shape(p,g,c,0,0,0)
}
function piping(p:T.Group,c:number,r:number,path:Point[]){
 const line=new T.CatmullRomCurve3(path.map(u=>new T.Vector3(...u)))
 shape(p,new T.TubeGeometry(line,path.length*3,r,5),c,0,0,0)
}
function button(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 shape(p,bead,c,x,y,z,r,r,r)
}
function bow(p:T.Group,c:number){
 for(const s of [-1,1]){
  carve('roseHeart',p,c,s*.111,.682,.348,.083,.103,.042).rotation.z=-s*1.43
  carve('streak',p,c,s*.062,.578,.366,.037,.114,.018).rotation.z=s*.46
 }
 button(p,gold,0,.677,.407,.043)
}
// A flat embroidered petal at skirt scale. The headpiece uses folded, bevelled petals.
const stitch=new T.Shape()
stitch.moveTo(0,-1)
stitch.bezierCurveTo(-1.65,.32,-.84,1.56,0,.69)
stitch.bezierCurveTo(.84,1.56,1.65,.32,0,-1)
const petal=new T.ShapeGeometry(stitch,4)
function flower(p:T.Group,x:number,y:number,z:number,r:number,c:number,count=5){
 const pin=group(p,x,y,z)
 pin.scale.setScalar(r)
 for(let i=0;i<count;i++){
  const a=i*2*PI/count
  const x=.57*sin(a),y=.57*cos(a)
  if(r<.1)shape(pin,petal,c,x,y,0,.363,.555,1).rotation.z=-a
  else carve('roseHeart',pin,c,x,y,0,.363,.555,.116).rotation.z=-a
 }
 button(pin,gold,0,0,.156,.288)
 return pin
}

const bark=0x57301e,clover=0x3b8547
function seasonalHat(hat:T.Group,{color,trim,id}:Outfit){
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

function seasonalCoat(p:T.Group,{color,trim,id}:Outfit){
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

function cap(hat:T.Group,o:Outfit){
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

function coat(p:T.Group,o:Outfit){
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

function boot(p:T.Group,{color,trim}:Outfit){
 tailored(p,'brim',color,0,.187,.011,.317,.108,.346)
 tailored(p,'brim',trim,0,.223,.016,.322,.043,.351)
 tailored(p,'brim',color,0,.053,.053,.329,.043,.457)
 button(p,gold,0,.189,.193,.032)
}

// Combine a cut into one vertex-coloured draw, reused by each player and the mirror.
const cut=(build:(p:T.Group,o:Outfit)=>void,o:Outfit)=>sewn(p=>build(p,o))
export function sewn(build:(p:T.Group)=>void){
 const rig=new T.Group(),pos:number[]=[],colors:number[]=[],normals:number[]=[],indices:number[]=[]
 build(rig)
 rig.updateMatrixWorld(true)
 const v=new T.Vector3(),n=new T.Matrix3()
 rig.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g:T.BufferGeometry=m.geometry,c:T.Color=m.material.color
  const p=g.getAttribute('position'),normal=g.getAttribute('normal'),tint=g.getAttribute('color')
  const offset=pos.length/3
  // A piece mirrored by a negative scale is wound the other way round.
  const flip=m.matrixWorld.determinant()<0,count=g.index?.count??p.count
  n.getNormalMatrix(m.matrixWorld)
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).toArray(pos,pos.length)
   v.fromBufferAttribute(normal,j).applyNormalMatrix(n).toArray(normals,normals.length)
   if(tint)colors.push(c.r*tint.getX(j),c.g*tint.getY(j),c.b*tint.getZ(j))
   else colors.push(c.r,c.g,c.b)
  }
  for(let j=0;j<count;j++){const k=flip?j-j%3+2-j%3:j;indices.push(offset+(g.index?g.index.getX(k):k))}
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 return geo
}
// The ruby dress moves by itself: a skirt of rose petals that swings, ribbons
// that flutter and cut rubies circling. Each works out its own turn as it is
// drawn, so every room, mirror and visitor shows it without another clock.
const gemCloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.1,emissive:0xb0142f,emissiveIntensity:.4,side:T.DoubleSide})
type Charm={y:number,z:number,glossy?:boolean,build:(p:T.Group,o:Outfit)=>void,turn:(e:T.Euler,t:number)=>number}
const rubyCharms:readonly Charm[]=[
 {y:.62,z:0,build(p,o){
  p.scale.z=.86
  for(const [n,r,y,len,c] of [[9,.46,-.1,.35,o.color],[9,.43,-.03,.27,0xf98aa3]] as const)for(let i=0;i<n;i++){
   const g=new T.Group();g.rotation.y=(i+(r>.45?0:.5))/n*Math.PI*2;p.add(g)
   shape(g,rosePetal(),c,0,y,r,.2,len,.08).rotation.x=Math.PI-.6
  }
 },turn(e,t){e.set(.055*Math.sin(t*2.1),.12*Math.sin(t*.9),.06*Math.sin(t*2.1+1.4));return .015*Math.sin(t*4.2)}},
 ...[-1,1].map((s):Charm=>({y:.6,z:-.36,build(p,o){
  shape(p,rosePetal(),o.color,s*.1,0,-.02,.1,.2,.07).rotation.z=-s*1.1
  piping(p,0xffe3e6,.03,[[0,0,0],[s*.13,-.16,-.07],[s*.1,-.33,-.03],[s*.2,-.47,-.1]])
 },turn(e,t){e.set(.2+.16*Math.sin(t*2.7+s),0,s*(.08+.1*Math.sin(t*3.3+s)));return 0}})),
 {y:.62,z:0,glossy:true,build(p){
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=.62+.05*(i%3),y=.34*Math.sin(a*2+.6)
   if(i%2){const g=shape(p,new T.OctahedronGeometry(1,0),0xef2f55,r*Math.sin(a),y,r*Math.cos(a),.045,.062,.045);g.rotation.y=a}
   else carve('spark',p,0xffd76b,r*Math.sin(a),y,r*Math.cos(a),.05,.062,.02).rotation.y=a}
 },turn(e,t){e.set(0,t*.85,0);return .05*Math.sin(t*1.6)}}
]
const euler=new T.Euler(),spin=new T.Quaternion(),place=new T.Vector3(),whole=new T.Vector3(1,1,1),local=new T.Matrix4()
let charmCuts:T.BufferGeometry[]|undefined
function charmsFor(o:Outfit){
 if(!o.ruby)return []
 charmCuts??=rubyCharms.map(c=>sewn(g=>c.build(g,o)))
 return rubyCharms.map((c,i)=>{
  const m=new T.Mesh(charmCuts![i],c.glossy?gemCloth:yarn);m.name='boutique-charm';m.position.set(0,c.y,c.z)
  m.onBeforeRender=()=>{
   if(!m.parent)return
   const t=performance.now()/1000,lift=c.turn(euler,t);place.set(0,c.y+lift,c.z)
   m.matrixWorld.multiplyMatrices(m.parent.matrixWorld,local.compose(place,spin.setFromEuler(euler),whole))
   if(c.glossy)gemCloth.emissiveIntensity=.42+.2*Math.sin(t*3.1)
  }
  return m
 })
}
const patterns=new Map<number,T.BufferGeometry[]>()
function prepare(root:T.Object3D){
 const head=root.getObjectByName('portrait-head')!,body=root.getObjectByName('portrait-body')!
 const original=root.getObjectByName('home-outfit')!
 const mounts=[head,body,...root.getObjectsByProperty('name','stride-boot')]
 const pieces=mounts.map((node,i)=>{
  const m=new T.Mesh(undefined,yarn)
  m.name=i===0?'boutique-hat':i===1?'boutique-coat':'boutique-boot'
  m.castShadow=m.receiveShadow=true
  node.add(m)
  return m
 })
 return {head,original,pieces,index:0,hat:0}
}
const actors=new WeakMap<T.Object3D,ReturnType<typeof prepare>>()

export function syncPlayerClothes(root:T.Object3D,travelling:boolean){
 const actor=actors.get(root)
 if(!actor)return undefined
 const show=actor.index>0&&!travelling
 for(const piece of actor.pieces)piece.visible=piece===actor.pieces[0]?actor.hat>0&&!travelling:show
 return show?clothes[actor.index]!.color:undefined
}

const tailorSet=(o:Outfit)=>{
 if(!Object.hasOwn(o,'season'))return [cut(cap,o),cut(coat,o),cut(boot,o)]
 const s=o as SeasonOutfit
 // A tiara is a narrow band that rests in the hair, not around it.
 return [cut(p=>{if(s.hat.startsWith('tiara')){p.scale.set(.87,1,.87);p.position.set(0,.015,.01)}seasonHat(p,s)},o),cut(p=>seasonCoat(p,s),o),cut(p=>seasonBoot(p,s),o)]
}
// Every piece in play stays; beyond a full rail the longest unused are let go.
const spare=30
function pattern(index:number){
 let parts=patterns.get(index)
 if(!parts)parts=tailorSet(clothes[index]!)
 patterns.delete(index);patterns.set(index,parts)
 if(patterns.size>spare)patterns.delete(patterns.keys().next().value!)
 return parts
}
// A sample for one picture: the caller throws the cloth away again.
export function outfitSample(index:number){
 const parts=tailorSet(clothes[index]!)
 return {pieces:parts.slice(0,2).map((g,i)=>{const m=new T.Mesh(g,yarn);m.position.y=i?0:1.39;if(i)m.add(...charmsFor(clothes[index]!));return m}),dispose:()=>{for(const g of parts)g.dispose()}}
}
// The very hat and coat you would wear, for a stand in the shop.
export function outfitOnStand(index:number){
 return pattern(index).slice(0,2).map((g,i)=>{
  const m=new T.Mesh(g,yarn);m.castShadow=m.receiveShadow=true;m.position.y=i?0:1.39
  return m
 })
}
export function dressPlayer(root:T.Object3D,wearing?:number,accessory?:number){
 const index=validOutfit(wearing)?wearing:0,hat=validOutfit(accessory)?accessory:index
 let actor=actors.get(root)
 if(!actor){
  if(!index&&!hat)return
  actor=prepare(root)
  actors.set(root,actor)
 }
 if(index===actor.index&&hat===actor.hat)return
 actor.index=index
 actor.hat=hat
 if(hat)actor.pieces[0]!.geometry=pattern(hat)[0]!
 if(index){
  const parts=pattern(index)
  for(let i=1;i<actor.pieces.length;i++)actor.pieces[i]!.geometry=parts[Math.min(i,2)]!
 }
 actor.pieces[1]!.clear();for(const m of index?charmsFor(clothes[index]!):[])actor.pieces[1]!.add(m)
 const travelling=syncOutfit(actor.head)
 syncPlayerClothes(root,travelling)
 actor.original.visible=!travelling&&!index
}
