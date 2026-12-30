import {clubHobby} from '../club/hobby.ts'
import * as T from 'three'
import {box,group,oval,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'

const ivory=0xfff2ce,gold=0xffbf43,oak=0x925034,dark=0x3a2a32,honey=0xe69b4b
const red=0xeb5648,green=0x23825c,mint=0x9ae6bd,sky=0x9ee6ef,navy=0x194660
const rose=0xc02b63,pink=0xff9bb9,peach=0xffab70,sides=[-1,1]
const shade=new T.CylinderGeometry(.55,1,1,24),ring=new T.TorusGeometry(.57,.18,12,48)
const stripe=new T.TorusGeometry(.57,.19,12,8,.4)
function named(parent:T.Group,name:string,x=0,y=0,z=0){
 const node=group(parent,x,y,z)
 node.name=name
 return node
}
function beam(parent:T.Group,c:number,x:number,y:number,u:number,v:number,z:number,w:number){
 box(parent,c,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.03,w,w).rotation.z=Math.atan2(v-y,u-x)
}
function feet(p:T.Group,c:number,x:number,z:number,y:number,h:number,w:number){
 for(const a of sides)for(const b of sides)box(p,c,a*x,h/2,y+b*z,w,h,w)
}
function landscape(p:T.Group,x:number,y:number,angle:number){
 const photo=group(p,x,y,-.66)
 photo.rotation.z=angle
 box(photo,ivory,0,0,0,.59,.7,.057)
 box(photo,sky,0,.047,.034,.48,.47,.027)
 oval(photo,gold,.107,.147,.055,.08,.08,.018)
 carve('cap',photo,green,-.034,-.057,.067,.21,.12,.021)
 box(photo,honey,0,.326,.056,.22,.083,.036).rotation.z=-.11
}

function drive(p:T.Group){
 const map=named(p,'road-map',0,2.64,-.78)
 box(map,green,0,0,0,2.76,1.82,.12)
 box(map,ivory,0,0,.067,2.63,1.68,.055)
 for(const [x,y,w] of [[-.7,.36,.39],[.37,-.33,.42],[.86,.63,.25]] as const)
  carve('leaf',map,mint,x,y,.111,w,.18,.02)
 const route=[[-.91,-.46],[-.48,-.19],[-.58,.19],[-.14,.36],[.26,.16],[.76,.48]] as const
 route.forEach(([x,y],i)=>{
  if(i){const [a,b]=route[i-1]!;beam(map,green,a,b,x,y,.146,.073)}
  oval(map,red,x,y,.182,i&&i<5?.064:.103,undefined,.037)
 })
 landscape(p,-1,2.94,.15);landscape(p,1,2.19,-.14)
 // Enamelled model car on a walnut plinth, with a raised leather seat.
 const car=named(p,'roadster',-.35,0,.035)
 box(car,oak,0,.145,0,2.19,.29,1.24)
 box(car,honey,0,.322,0,2.22,.085,1.27)
 box(car,gold,0,.166,.631,.69,.138,.047)
 for(const s of sides){
  oval(car,green,s*.62,.808,0,.466,.252,.459)
  for(const d of sides){
   oval(car,dark,s*.655,.614,d*.458,.254,.254,.113)
   oval(car,ivory,s*.655,.614,d*.553,.169,.169,.04)
   oval(car,gold,s*.655,.614,d*.59,.075,.075,.024)
  }
  box(car,ivory,s*1.031,.645,0,.123,.113,.853)
  oval(car,ivory,.922,.929,s*.276,.122,.095,.097)
  box(car,honey,-.29,1.092,s*.205,.158,.382,.336).rotation.z=.22
 }
 box(car,green,0,.81,0,1.986,.461,.883)
 box(car,mint,.54,1.013,0,.71,.084,.099)
 box(car,sky,.185,1.205,0,.074,.403,.811).rotation.z=.34
 box(car,ivory,.113,1.398,0,.067,.06,.847)
 oval(car,ivory,0,.804,.452,.199,.163,.033)
 box(car,green,0,.806,.488,.037,.194,.017).rotation.z=-.28
 // A folding tripod and instant camera face the photographer.
 const camera=group(p,1.045,0,-.128)
 for(const s of sides)beam(camera,oak,0,1.259,s*.349,.045,.191,.089)
 box(camera,oak,0,.653,-.123,.094,1.35,.106).rotation.x=.36
 box(camera,dark,0,1.45,0,.762,.529,.423)
 box(camera,green,0,1.429,.225,.752,.247,.05)
 box(camera,dark,.06,1.754,0,.304,.139,.284)
 box(camera,ivory,.068,1.759,.155,.193,.084,.036)
 for(const [z,r,c] of [[.279,.216,ivory],[.336,.177,dark],[.381,.117,navy]] as const)oval(camera,c,0,1.44,z,r,r,.064)
 oval(camera,sky,-.045,1.484,.441,.038,.032,.012)
}

function study(p:T.Group){
 const shelves=named(p,'library',0,0,-.565)
 for(const s of sides)box(shelves,oak,1.302*s,1.806,0,.123,3.612,.55)
 box(shelves,oak,0,2.423,-.241,2.604,2.305,.06)
 for(const y of [1.412,2.127,2.852,3.594])box(shelves,honey,0,y,0,2.756,.114,.549)
 const colors=[gold,red,green,sky,ivory,honey]
 for(let row=0;row<3;row++)for(let i=0;i<10;i++){
  const h=.429+((i*5+row*3)%7)*.025
  const x=-1.084+i*.24,y=1.47+row*.723
  box(shelves,colors[(i+row*2)%colors.length]!,x,y+h/2,.015,.217,h,.396)
  for(const dy of [.093,h-.082])box(shelves,oak,x,y+dy,.22,.195,.031,.018)
 }
 feet(p,oak,1.16,.369,.151,1.04,.163)
 box(p,honey,0,1.097,.102,2.764,.15,1.226)
 box(p,oak,0,.921,.146,2.316,.228,.831)
 for(const s of sides){
  box(p,honey,s*.56,.921,.572,1.069,.185,.053)
  oval(p,gold,s*.56,.918,.623,.064,.053,.049)
  const page=group(p,.291+s*.335,1.235,.29)
  page.rotation.z=s*.144
  box(page,red,0,0,0,.695,.078,.83)
  box(page,ivory,0,.065,0,.668,.103,.774)
  for(let j=0;j<5;j++)box(page,honey,-.022,.12,j*.121-.241,j===4?.305:.475,.012,.019)
 }
 const lamp=named(p,'study-lamp',-.948,1.173,.289)
 oval(lamp,green,0,.042,0,.279,.064,.239)
 beam(lamp,gold,0,.087,-.174,.639,0,.079)
 beam(lamp,gold,-.174,.639,.317,1.019,0,.079)
 oval(lamp,oak,-.174,.639,0,.098)
 const head=group(lamp,.37,.878,0)
 head.rotation.z=.34
 oval(head,ivory,0,-.15,0,.176,.149,.176)
 shape(head,shade,green,0,0,0,.32,.309,.32)
 oval(head,gold,0,.152,0,.1,.065,.1)
 box(p,green,1.13,1.311,.207,.271,.28,.25)
 for(const s of sides)box(p,s>0?red:gold,1.13+s*.073,1.51,.217,.054,.53,.054).rotation.z=-s*.158
}

function royal(p:T.Group){
 const mirror=named(p,'vanity-mirror',0,2.411,-.741)
 oval(mirror,rose,0,0,0,1.185,1.139,.104)
 oval(mirror,gold,0,0,.053,1.074,1.032,.097)
 oval(mirror,sky,0,0,.11,.96,.928,.073)
 for(const s of sides){
  for(let i=0;i<5;i++){
   const a=(i-2)*.44
   oval(mirror,ivory,s*1.118*Math.cos(a),1.06*Math.sin(a),.109,.082)
  }
  carve('streak',mirror,ivory,s*.535,s*.251,.185,.227,.039,.012).rotation.z=.733
 }
 carve('roseHeart',mirror,rose,0,1.115,.111,.29,.238,.079)
 carve('roseHeart',mirror,gold,0,1.115,.191,.158,.134,.04)
 feet(p,rose,1.126,.404,.013,.928,.187)
 for(const s of sides){
  oval(p,gold,s*1.126,.094,.417,.143,.094,.146)
  box(p,pink,s*.778,1.013,.525,.893,.313,.093)
  carve('roseHeart',p,gold,s*.778,1.015,.596,.084,.075,.036)
 }
 box(p,rose,0,1.011,-.04,2.631,.42,1.136)
 box(p,gold,0,1.223,0,2.787,.094,1.303)
 box(p,ivory,0,1.294,0,2.776,.113,1.293)
 const crown=named(p,'tiara',-.166,1.36,.086)
 oval(crown,rose,0,.125,0,.707,.17,.514)
 oval(crown,gold,0,.299,0,.53,.139,.401)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  const point=group(crown,.445*Math.sin(a),.339,.331*Math.cos(a))
  point.rotation.y=a
  const h=i%2?.276:.396
  carve('ear',point,gold,0,h/2,0,.198,h*.64,.077)
  oval(point,gold,0,h+.038,0,.069)
  carve('spark',point,i%2?sky:rose,0,.038,.079,.077,.115,.044)
 }
 for(const [x,y,c] of [[-.995,.211,pink],[.76,.223,rose],[1.111,.155,sky]] as const){
  oval(p,c,x,1.35+y,.083,y*.915,y,y*.787)
  box(p,gold,x,1.35+2*y,.083,.137,.104,.16)
  carve('roseHeart',p,c,x,1.47+2*y,.083,.129,.112,.061)
 }
}

function seaside(p:T.Group){
 const float=named(p,'swim-ring',-.589,2.916,-.657)
 shape(float,ring,ivory,0,0,0)
 for(let i=0;i<6;i++)shape(float,stripe,i%2?red:navy,0,0,0).rotation.z=i*Math.PI/3+.083
 for(const [x,y,w] of [[.628,3.133,.308],[1.092,2.66,.169]] as const)
  carve('shell',p,peach,x,y,-.754,w,w,.088)
 const tank=named(p,'reef')
 feet(tank,navy,1.156,.384,-.105,.523,.166)
 box(tank,navy,0,.539,-.109,2.829,.285,1.258)
 box(tank,0x2c9fba,0,1.383,-.634,2.609,1.435,.153)
 for(const s of sides){
  box(tank,sky,s*1.313,1.368,-.11,.077,1.434,1.136)
  box(tank,navy,s*1.306,1.368,.449,.102,1.455,.094)
  for(let i=0;i<4;i++)carve('leaf',tank,i%2?green:mint,s*(1.009-i*.071),.972,.174-i*.106,.13,.256+i*.073,.068).rotation.z=s*(.341+i*.318)
 }
 box(tank,navy,0,2.117,-.119,2.827,.159,1.241)
 box(tank,sky,0,2.031,.466,2.601,.059,.058)
 box(tank,ivory,0,.69,-.093,2.632,.119,1.079)
 for(let i=0;i<9;i++)oval(tank,i%2?honey:peach,(i-4)*.239,.735,.312,.122,.061+i%3*.026,.126)
 for(const [x,y,s,c] of [[-.389,1.568,1,red],[.432,1.151,-1,gold]] as const){
  const fish=group(tank,x,y,.048)
  oval(fish,c,0,0,0,.363,.219,.129)
  carve('beak',fish,c,-s*.361,0,0,.206,.168,.091).rotation.z=s*Math.PI/2
  oval(fish,ivory,-.072*s,0,.026,.081,.215,.117)
  oval(fish,dark,.183*s,.044,.108,.039)
  oval(fish,ivory,.191*s,.053,.141,.012)
  for(let i=0;i<3;i++)oval(fish,sky,s*(.393+i*.086),.07+.124*i,0,.029+i*.013)
 }
 carve('shell',tank,pink,-.263,.88,.291,.167,.161,.074)
}

// The entry is cut through the actual front gable so the cushion is visible.
function kennelFront(){
 const face=new T.Shape()
 face.moveTo(-.864,0);face.lineTo(-.864,1.393);face.lineTo(0,1.933);face.lineTo(.864,1.393)
 face.lineTo(.864,0);face.lineTo(.517,0);face.lineTo(.517,.63)
 face.bezierCurveTo(.517,1.32,-.517,1.32,-.517,.63)
 face.lineTo(-.517,0);face.closePath()
 return new T.ExtrudeGeometry(face,{depth:.103,bevelThickness:.023,bevelSize:.024,bevelSegments:2})
}
const doorway=kennelFront()
const ballPatch=new T.SphereGeometry(.146,6,12,0,Math.PI/2)
function paws(p:T.Group){
 const gallery=named(p,'paw-gallery',0,2.831,-.785)
 box(gallery,honey,0,.381,0,2.686,.115,.113)
 for(const s of [-1,0,1]){
  const h=s===0?.279:0
  box(gallery,oak,s*.842,.264-h*.5,0,.057,.285+h,.06)
  oval(gallery,s?peach:rose,s*.842,-.19-h,.044,.399,.404,.067)
  oval(gallery,ivory,s*.842,-.297-h,.11,.194,.138,.037)
  for(const j of [-1,0,1])oval(gallery,ivory,s*.842+j*.163,-.044-h-.061*Math.abs(j),.11,.074,.093,.047)
 }
 const house=named(p,'kennel',-.451,0,-.048)
 box(house,honey,0,.091,0,1.823,.182,1.404)
 box(house,oak,0,.853,-.587,1.681,1.403,.098)
 for(const s of sides){
  box(house,honey,s*.788,.846,0,.14,1.356,1.21)
  for(let i=0;i<6;i++)box(house,i%2?red:rose,s*.491,1.797,(i-2.5)*.236,1.158,.161,.228).rotation.z=-s*.555
 }
 shape(house,doorway,peach,0,.146,.551)
 oval(house,ivory,0,.287,.185,.622,.151,.511)
 carve('roseHeart',house,rose,0,1.628,.698,.23,.196,.046)
 // The kennel stays open while Siru plays on the rug.
 const ball=group(house,0,.572,.423)
 for(let i=0;i<4;i++)shape(ball,ballPatch,[red,ivory,gold,mint][i]!,0,0,0).rotation.y=i*Math.PI/2
 const bear=group(p,.967,0,.18)
 oval(bear,honey,0,.453,0,.294,.376,.245)
 oval(bear,ivory,0,.436,.139,.202,.231,.151)
 for(const s of sides){
  oval(bear,honey,s*.286,.53,.026,.118,.244,.122).rotation.z=s*.541
  oval(bear,oak,s*.192,.146,.211,.158,.146,.186)
  oval(bear,honey,s*.245,1.166,0,.149,.145,.104)
  oval(bear,peach,s*.245,1.166,.067,.09,.087,.059)
  oval(bear,dark,s*.129,.98,.259,.037)
 }
 oval(bear,honey,0,.951,0,.36,.319,.284)
 oval(bear,ivory,0,.871,.255,.155,.108,.059)
 oval(bear,dark,0,.916,.31,.052,.034,.019)
 carve('roseHeart',bear,rose,0,.65,.228,.117,.094,.04)
}

export function cottageHobby(root:T.Group,id:string):void{
 switch(id){
  case 'kang':drive(root);break
  case 'park-pup':study(root);break
  case 'min':royal(root);break
  case 'hyoseon':seaside(root);break
  case 'hyerin':paws(root);break;case 'jinju':case 'taeyoung':case 'beomjin':case 'seoyeon':case 'jiwon':case 'yejin':clubHobby(root,id)
 }
}
