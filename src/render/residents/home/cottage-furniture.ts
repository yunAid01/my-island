import {clubDyes} from '../club/room-colors.ts'
import * as T from 'three'
import {group,box,oval,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'

const oak=0x975334,maple=0xd99b61,cream=0xfff0cd,gold=0xffc64f,ink=0x32374b,leaf=0x46875e
const palette=new Map<string,[number,number]>([
 ['kang',[0x2a886f,0xa3db9e]],['park-pup',[0xdb812c,0xffd775]],['min',[0xc53464,0xffacc5]],
 ['hyoseon',[0xdc518e,0xffadcc]],['hyerin',[0x78ab3e,0xc4eb81]],...clubDyes
])
const sizes={bed:[2.35,3.1],sofa:[2.85,1.3],tea:[1.6,1.1],plant:[1.05,1.05],shelf:[1.65,.85]} as const
const clay=new T.CylinderGeometry(1,.78,1,20),handle=new T.TorusGeometry(1,.22,7,18)
const floor=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
function softEdge(){
 const pixels=new Uint8Array(32*32*4)
 for(let j=0;j<32;j++)for(let i=0;i<32;i++){
  const r=Math.pow(Math.abs((i-15.5)/15.5)**4+Math.abs((j-15.5)/15.5)**4,.25)
  pixels.set([255,255,255,Math.round(255*(1-T.MathUtils.smoothstep(r,.35,1)))],4*(i+32*j))
 }
 const map=new T.DataTexture(pixels,32,32)
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return new T.MeshBasicMaterial({map,color:0x54281d,opacity:.32,transparent:true,depthWrite:false})
}
const shade=softEdge()
const sides=[-1,1]
function feet(p:T.Group,x:number,z:number,h:number){
 for(const a of sides)for(const b of sides){
  box(p,oak,x*a,h/2,z*b,.128,h,.128)
  box(p,maple,x*a,.044,z*b,.144,.069,.144)
 }
}
function bed(p:T.Group,dye:number,trim:number){
 feet(p,1.021,1.383,.36)
 box(p,oak,0,.402,0,2.28,.26,3.034)
 box(p,maple,0,.433,0,2.317,.198,3.068)
 for(const a of sides){
  box(p,oak,1.053*a,.821,-1.417,.16,1.018,.186)
  oval(p,gold,1.053*a,1.355,-1.417,.108)
  for(let j=0;j<3;j++)oval(p,oak,1.16*a,.406+j*.033,.3-j*.24,.007,.008,.368+j*.08)
 }
 box(p,maple,0,.987,-1.43,2.048,.75,.142)
 box(p,trim,0,1.042,-1.347,1.946,.453,.109)
 for(let j=-3;j<=3;j++)oval(p,dye,j*.244,1.096,-1.287,.032)
 box(p,cream,0,.649,0,2.22,.308,2.792)
 for(const a of sides){
  const pillow=group(p,a*.526,.89,-.934)
  pillow.rotation.set(.211,-.087*a,.028*a)
  box(pillow,trim,0,0,0,.983,.124,.664)
  box(pillow,cream,0,0,0,.957,.245,.637)
  oval(pillow,cream,0,.075,0,.416,.125,.265)
 }
 // Broad stuffed channels, a folded cuff and two lines of running stitches.
 box(p,dye,0,.804,.455,2.294,.207,2.074)
 for(let j=-3;j<=3;j++)oval(p,dye,j*.319,.871,.46,.19,.09,1.011)
 box(p,trim,0,.943,-.446,2.305,.128,.323)
 box(p,trim,0,.951,1.201,2.236,.034,.186)
 for(let j=-8;j<=8;j++)for(const z of [-.388,1.201])
  box(p,cream,j*.126,z<0?1.009:.971,z,.078,.011,.023)
 for(const a of sides)for(let j=-1;j<=1;j++)
  carve('spark',p,trim,j*.638+(a>0?.161:-.161),.956,.438+.353*a,.094,.136,.01).rotation.x=-Math.PI/2
}

function sofa(p:T.Group,dye:number,trim:number){
 feet(p,1.194,.443,.238)
 box(p,oak,0,.242,0,2.684,.169,1.102)
 box(p,dye,0,.411,.004,2.808,.287,1.204)
 box(p,dye,0,.867,-.417,2.696,.947,.359).rotation.x=-.084
 for(const a of sides){
  box(p,trim,a*.532,.989,-.292,1.044,.756,.357).rotation.x=-.13
  for(const b of sides)oval(p,dye,.532*a+.224*b,1.068,-.108,.045,.045,.031)
  box(p,trim,.529*a,.591,.187,1.042,.306,.886)
  box(p,dye,1.225*a,.665,0,.358,.597,1.242)
  oval(p,dye,1.225*a,.925,0,.177,.128,.615)
  const cushion=group(p,.789*a,.999,.131)
  cushion.rotation.set(-.233,.241*a,-.144*a)
  box(cushion,cream,0,0,0,.522,.503,.231)
  carve(a<0?'roseHeart':'spark',cushion,dye,0,0,.121,.141,.14,.028)
 }
}

function tea(p:T.Group,dye:number,trim:number,cups=p){
 feet(p,.598,.364,.463)
 box(p,oak,0,.456,0,1.543,.102,1.05)
 box(p,maple,0,.517,0,1.591,.105,1.093)
 for(let j=-2;j<=2;j++)oval(p,oak,.196*Math.cos(j*3),.571,j*.175,.432,.003,.008)
 box(p,trim,0,.578,0,.651,.018,1.084)
 for(const a of sides){
  const cup=group(cups,.465*a,.574,.059*a)
  oval(p,cream,.465*a,.593,.059*a,.193,.024,.193)
  shape(cup,clay,dye,0,.149,0,.116,.218,.116)
  shape(cup,handle,dye,.127*a,.153,0,.062,.069,.062)
  oval(cup,oak,0,.258,0,.103,.006,.103)
 }
 oval(p,cream,0,.605,.035,.258,.034,.245)
 for(let j=0;j<3;j++){
  const x=.095*Math.sin(j*2.094),z=.035+.094*Math.cos(j*2.094)
  oval(p,gold,x,.658,z,.099,.046,.097)
  for(const a of sides)oval(p,oak,x+.038*a,.697,z-.019*a,.014)
 }
}

function plant(p:T.Group,dye:number,trim:number){
 shape(p,clay,dye,0,.248,0,.307,.496,.307)
 shape(p,clay,trim,0,.453,0,.329,.093,.329)
 oval(p,oak,0,.499,0,.304,.032,.304)
 for(let j=0;j<7;j++){
  const stem=group(p,0,.502,0)
  stem.rotation.y=j*2.4
  const h=j===0?.885:.363+j*.061
  box(stem,leaf,.084,h*.5,0,.033,h,.033).rotation.z=-Math.atan2(.168,h)
  carve('leaf',stem,j%2?leaf:0x94bd54,.251,h+.068,0,.163,.235,.062).rotation.z=-.224-j%3*.23
  if(j%3===0)carve('crest',stem,j?trim:gold,.174,h+.163,.038,.095,.125,.074)
 }
}

function books(p:T.Group,x:number,y:number,dye:number){
 for(let j=0;j<4;j++){
  const u=x+j*.149,h=.422+.107*Math.cos(j*1.472)
  box(p,j%2?dye:ink,u,y+h/2,.078,.143,h,.414)
  for(const v of [.057,h-.065])box(p,cream,u,y+v,.29,.107,.028,.018)
 }
}
function keepsake(p:T.Group,id:string,dye:number,trim:number){
 if(id==='kang'){
  p.name='road-trip'
  // Framed sunset, travel camera and a little two-door coupe.
  box(p,oak,-.313,.341,-.174,.806,.682,.086)
  box(p,cream,-.313,.341,-.117,.71,.581,.039)
  box(p,trim,-.313,.349,-.087,.625,.481,.024)
  oval(p,gold,-.414,.441,-.061,.092,.092,.018)
  box(p,leaf,-.313,.216,-.062,.603,.17,.029)
  box(p,ink,-.321,.138,.167,.395,.276,.195)
  oval(p,cream,-.321,.138,.264,.105,.105,.042)
  oval(p,ink,-.321,.138,.301,.078,.078,.029)
  box(p,dye,.389,.168,0,.695,.184,.31)
  box(p,trim,.357,.29,0,.375,.166,.296)
  for(const a of sides)for(const b of sides)oval(p,ink,.389+a*.215,.091,b*.146,.09,.09,.05)
 }else if(id==='park-pup'){
  p.name='study'
  books(p,-.614,0,dye)
  for(let j=0;j<3;j++){
   const stack=group(p,.389,.05+j*.103,.053)
   stack.rotation.y=.173*Math.cos(j*3)
   box(stack,ink,0,0,0,.578,.096,.383)
   box(stack,cream,0,0,.012,.546,.064,.382)
  }
  oval(p,oak,.401,.348,0,.181,.044,.175)
  box(p,gold,.401,.558,0,.045,.42,.045)
  shape(p,clay,trim,.401,.781,0,.25,.261,.25).rotation.z=Math.PI
  oval(p,cream,.401,.654,0,.242,.038,.242)
 }else if(id==='min'){
  p.name='vanity'
  box(p,gold,0,.535,-.17,.088,1.07,.076)
  oval(p,gold,0,.59,-.154,.428,.521,.078)
  oval(p,0xb5e3e5,0,.59,-.113,.381,.468,.077)
  box(p,cream,-.14,.709,-.036,.038,.367,.018).rotation.z=-.54
  carve('crest',p,gold,0,1.113,-.141,.183,.134,.047)
  carve('roseHeart',p,dye,0,1.089,-.092,.065,.06,.036)
  for(const a of sides){
   oval(p,a<0?dye:trim,.536*a,.151,.098,.148,.165,.122)
   box(p,gold,.536*a,.313,.098,.101,.108,.104)
   oval(p,cream,.536*a,.392,.098,.074)
  }
 }else if(id==='hyoseon'){
  p.name='ocean'
  carve('beak',p,dye,-.266,.142,0,.449,.145,.172)
  box(p,oak,-.255,.559,0,.033,.739,.033)
  for(const a of sides)carve('pin',p,a<0?cream:trim,-.26+.138*a,.545,0,.128,.275,.048).rotation.z=.183*a
  const buoy=group(p,.454,.265,.074)
  shape(buoy,handle,cream,0,0,0,.214,.214,.214)
  for(const a of sides)for(const b of sides)
   box(buoy,0xf06442,a*.147,b*.147,0,.125,.1,.1).rotation.z=-a*b*.79
 }else{
  p.name='siru'
  oval(p,trim,0,.278,.031,.315,.286,.235)
  for(const a of sides){
   oval(p,cream,.247*a,.122,.151,.158,.12,.163)
   oval(p,oak,.316*a,.598,.043,.115,.218,.146).rotation.z=.24*a
  }
  oval(p,cream,0,.629,.039,.334,.3,.243)
  for(const a of sides)oval(p,ink,.137*a,.663,.257,.034,.043,.031)
  oval(p,trim,0,.553,.271,.135,.086,.069)
  oval(p,ink,0,.576,.337,.061,.038,.032)
  carve('roseHeart',p,dye,0,.327,.264,.101,.099,.036)
 }
}

function shelf(p:T.Group,id:string,dye:number,trim:number){
 feet(p,.67,.302,.202)
 box(p,oak,0,.851,-.348,1.548,1.449,.083)
 for(const a of sides){
  box(p,maple,.738*a,.858,0,.104,1.467,.736)
  box(p,dye,.355*a,.436,0,.685,.452,.72)
  box(p,trim,.355*a,.438,.364,.587,.362,.034)
  oval(p,gold,.355*a,.448,.39,.053,.053,.029)
 }
 for(const y of [.17,.708,1.453])box(p,maple,0,y,0,1.633,.108,.814)
 books(p,-.526,.762,dye)
 box(p,trim,.349,.944,.026,.462,.35,.501)
 box(p,cream,.349,.95,.282,.243,.102,.017)
 const top=group(p,0,1.507,0)
 keepsake(top,id,dye,trim)
}

export function cottageFurniture(root:T.Group,id:string,kind:keyof typeof sizes,cups?:T.Group):void{
 const [w,d]=sizes[kind],[dye,trim]=palette.get(id)??[0x2a886f,0xa3db9e]
 const shadow=new T.Mesh(floor,shade)
 shadow.name='contact-shadow'
 shadow.scale.set(w,1,d)
 shadow.position.y=.004
 root.add(shadow)
 if(kind==='shelf')shelf(root,id,dye,trim)
 else if(kind==='tea')tea(root,dye,trim,cups)
 else ({bed,sofa,plant})[kind](root,dye,trim)
}
