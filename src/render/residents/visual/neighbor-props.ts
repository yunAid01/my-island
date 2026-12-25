import * as T from 'three'
import type {Gesture} from '../../../world/residents/life/porch.ts'
import type {neighborModel} from './neighbor-model.ts'
import {group,shape,oval,box,batch} from '../../toys.ts'
import {carve} from '../../carvings.ts'

type Sway=(time:number,lag:number,act:Gesture)=>void
const following=new WeakMap<T.Group,Sway>()
export function followProps(root:T.Group,t:number,lag:number,act:Gesture){
 following.get(root)?.(t,lag,act)
}

const ink=0x241a26,white=0xfffcf3,blush=0xffa5b3,pink=0xf5539c,red=0xf44339
const gold=0xffc329,amber=0xc97727,mint=0x77e1df
const ring=new T.TorusGeometry(1,.075,6,32)
const tube=new T.CylinderGeometry(1,1,1,20)
const cone=new T.ConeGeometry(1,1,18)
const dome=new T.SphereGeometry(1,24,12,0,2*Math.PI,0,Math.PI/2)

// Each ornament uses its own local frame. Static details are batched inside
// that frame so the hand can swing independently of the head and shoulders.
function glasses(p:T.Group){
 for(const s of [-1,1]){
  shape(p,ring,ink,s*.26,-.045,.58,.212,.214,.21).rotation.y=s*.15
  box(p,ink,s*.585,-.008,.337,.027,.031,.48).rotation.y=-s*.49
  oval(p,ink,s*.474,-.018,.548,.027)
 }
 oval(p,ink,0,-.023,.603,.07,.014,.015)
}
function cake(p:T.Group){
 // The handle reaches the mitten while the cake sits in front of the curls.
 box(p,0x796884,-.079,.026,-.293,.097,.047,.268).rotation.y=.264
 shape(p,tube,0x796884,0,.058,0,.267,.046,.212)
 shape(p,tube,0xd68d61,0,.128,0,.182,.117,.165)
 shape(p,tube,white,0,.172,0,.188,.053,.17)
 for(let j=0;j<9;j++){
  const a=j*2*Math.PI/9
  oval(p,white,.15*Math.sin(a),.19,.138*Math.cos(a),.044,.035,.044)
 }
 for(const x of [-.075,.075])oval(p,red,x,.225,.03,.051,.063,.052)
 box(p,pink,0,.252,-.018,.032,.13,.032)
}
function camera(p:T.Group){
 const purple=0x804594
 box(p,purple,.04,-.002,-.136,.106,.095,.174)
 box(p,purple,0,.064,0,.419,.32,.171)
 box(p,0xd087ec,0,.063,.02,.399,.298,.172)
 box(p,purple,-.085,.233,0,.147,.06,.102)
 oval(p,white,.127,.162,.106,.037,.02,.009)
 for(const [z,r,c] of [[.103,.118,purple],[.139,.099,0xeed8fe],[.16,.075,ink]] as const)
  shape(p,tube,c,-.019,.043,z,r,.05,r).rotation.x=Math.PI/2
 oval(p,mint,-.043,.067,.187,.025,.021,.006)
}
function peach(p:T.Group){
 oval(p,0xef6db0,0,.076,.028,.235,.231,.219)
 oval(p,0x844224,.017,.311,.021,.017,.066,.016).rotation.z=-.4
 carve('leaf',p,0x39a54a,.111,.343,.02,.111,.049,.031).rotation.z=-.3
 for(const s of [-1,1]){
  oval(p,ink,.089*s,.1,.23,.055,.031,.011).rotation.z=s*.39
  oval(p,white,.084*s,.106,.241,.017,.011,.005)
  oval(p,ink,.099*s,.169,.21,.048,.012,.008).rotation.z=s*.33
  oval(p,blush,.146*s,.041,.192,.033,.017,.013)
  oval(p,ink,s*.018,.028,.244,.023,.007,.006).rotation.z=s*.27
 }
 oval(p,0xffb9dc,.15,.194,.157,.021,.038,.016).rotation.z=.58
}
export function puppy(p:T.Group){
 oval(p,white,.041,.682,-.012,.23,.124,.136)
 oval(p,ink,-.14,.701,-.092,.057,.095,.039)
 oval(p,white,-.16,.729,.058,.137,.127,.14)
 oval(p,white,-.22,.689,.166,.108,.076,.082)
 oval(p,ink,-.06,.716,.149,.061,.104,.041).rotation.z=.47
 oval(p,ink,-.272,.713,.23,.032,.022,.021)
 oval(p,ink,-.172,.758,.194,.03,.009,.006).rotation.z=-.14
}
function snow(p:T.Group){
 glasses(p)
 oval(p,white,0,.618,0,.272,.046,.217)
 oval(p,white,0,.721,0,.127,.122,.11)
 oval(p,white,0,.877,0,.093,.094,.086)
 for(const s of [-1,1]){
  oval(p,ink,.034*s,.885,.079,.01,.014,.009)
  oval(p,ink,.137*s,.767,0,.012,.08,.012).rotation.z=-s*.9
 }
 oval(p,amber,0,.858,.091,.015,.013,.031)
 shape(p,tube,0x51a3de,0,.974,0,.066,.074,.062)
 shape(p,tube,0x51a3de,0,.94,0,.088,.013,.085)
}
function crown(p:T.Group){
 shape(p,tube,gold,0,.624,.095,.23,.087,.195)
 shape(p,tube,amber,0,.591,.095,.238,.025,.202)
 for(let j=0;j<6;j++){
  const x=.188*Math.sin(j*Math.PI/3),z=.095+.161*Math.cos(j*Math.PI/3)
  shape(p,cone,gold,x,.721,z,.108,.187,.083)
  oval(p,gold,x,.814,z,.025)
 }
 oval(p,ink,0,.664,.298,.051,.059,.024)
 oval(p,pink,0,.665,.312,.038,.044,.021)
 oval(p,white,-.009,.681,.331,.012)
}
function keys(p:T.Group){
 shape(p,ring,amber,0,-.045,0,.087,.087,.087)
 for(const s of [-1,1]){
  const key=group(p,.042*s,-.112,0)
  key.rotation.z=s*.37
  shape(key,ring,gold,0,0,0,.059,.059,.067)
  box(key,gold,0,-.113,0,.037,.156,.038)
  for(const y of [-.135,-.174])box(key,gold,s*.029,y,0,.068,.025,.035)
 }
}
function bunny(p:T.Group){
 oval(p,0xffdae8,0,.411,-.044,.606,.255,.489)
}
function rabbitEar(anchor:T.Group,s:number){
 const lean=-s*(s>0?.61:.21)
 const ear=group(anchor,s*.283+.269*Math.sin(lean),.837-.269*Math.cos(lean),-.063)
 ear.name=s>0?'ear-l':'ear-r'
 ear.rotation.z=lean
 oval(ear,0xffdae8,0,.269,0,.153,.366,.099)
 oval(ear,blush,0,.293,.075,.083,.256,.033)
 batch(ear)
 return (t:number,lag:number,perk:number)=>{
  ear.rotation.z=lean-.19*lag+.049*Math.sin(t*2.55+s)+s*perk
  ear.rotation.x=.071*Math.sin(t*5+s)
 }
}
function swim(p:T.Group){
 shape(p,dome,0xf8f9ff,0,.152,0,.745,.548,.652)
 shape(p,ring,mint,0,.208,0,.748,.641,.423).rotation.x=Math.PI/2
 box(p,ink,0,.258,.653,.192,.044,.039)
 for(const s of [-1,1]){
  const g=group(p,s*.315,.258,.603)
  g.rotation.y=s*.347
  oval(g,ink,0,0,0,.247,.16,.06)
  oval(g,mint,0,0,.029,.226,.141,.059)
  oval(g,0x297388,0,0,.062,.175,.107,.044)
  oval(g,0xc5fbff,0,0,.081,.153,.09,.034)
  oval(g,white,-.06,.022,.112,.024,.054,.01).rotation.z=-.52
 }
}
function shades(p:T.Group){
 box(p,ink,0,.334,.593,.215,.04,.033)
 for(const s of [-1,1]){
  const lens=group(p,s*.232,.345,.562)
  lens.rotation.y=s*.273
  oval(lens,ink,0,0,0,.218,.133,.047)
  oval(lens,0x575268,-.098,.014,.043,.021,.066,.008).rotation.z=-.361
  box(lens,ink,.25*s,.013,-.194,.027,.04,.437).rotation.y=-s*.49
 }
}
function flower(p:T.Group){
 const pin=group(p,.481,.366,.471)
 pin.rotation.y=.59
 for(let j=0;j<5;j++){
  const a=2*Math.PI*j/5
  oval(pin,gold,.121*Math.sin(a),.121*Math.cos(a),0,.064,.099,.048).rotation.z=-a
 }
 oval(pin,amber,0,0,.047,.074,.073,.045)
}
function teddy(p:T.Group){
 const brown=0xb76c32
 oval(p,brown,0,-.049,0,.111,.146,.086)
 oval(p,brown,0,.112,0,.136,.109,.096)
 for(const s of [-1,1]){
  oval(p,brown,s*.115,.194,0,.054)
  oval(p,ink,s*.049,.12,.091,.013)
  oval(p,brown,s*.107,.002,0,.043,.086,.042).rotation.z=s*.77
  oval(p,brown,s*.066,-.169,.039,.049,.061,.068)
 }
 oval(p,0xffdd95,0,.077,.082,.056,.043,.029)
 oval(p,ink,0,.089,.111,.022,.015,.011)
}
export function neighborProps(rig:ReturnType<typeof neighborModel>,prop:string):void{
 const {head,body,leftHand,rightHand}=rig
 following.delete(rig.root)
 for(const anchor of [head,body,leftHand,rightHand]){
  for(const child of [...anchor.children]){
   if(!child.name.startsWith('accessory-'))continue
   child.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
   anchor.remove(child)
  }
 }
 function attach(parent:T.Object3D,make:(p:T.Group)=>void,x=0,y=0,z=0){
  const anchor=group(parent,x,y,z)
  anchor.name='accessory-'+prop
  make(anchor)
  batch(anchor)
  return anchor
 }
 switch(prop){
  case 'party':{
   attach(head,p=>{
    shape(p,cone,gold,0,.834,0,.273,.535,.273)
    oval(p,amber,0,1.1,0,.032)
    carve('beak',p,amber,.079,1.091,0,.09,.043,.023).rotation.z=Math.PI/2
   })
   const plate=attach(leftHand,cake,.101,.012,.367)
   const flame=group(plate,0,.313,-.018)
   flame.name='candle-flame'
   carve('flame',flame,gold,0,.041,0,.048,.092,.043)
   carve('flame',flame,0xfff6dc,0,.028,.013,.026,.055,.028)
   batch(flame)
   following.set(rig.root,(t,lag,act)=>{
    flame.rotation.z=.1*Math.sin(t*13)-.12*lag+.95*act.blow
    // Keep scales positive even when the flame is out, for glTF interpolation.
    const k=1-.999*act.blow
    flame.scale.set(k,k*(1+.12*Math.sin(t*17)),k)
   })
   break
  }
  case 'camera':attach(leftHand,camera,-.038,-.031,.219);break
  case 'phone':
   attach(leftHand,p=>{
    box(p,ink,0,.043,0,.175,.288,.043)
    box(p,0xe3dac8,0,.043,.022,.161,.273,.012)
    box(p,0xa2eac3,0,.043,-.022,.154,.262,.008)
    for(const y of [.115,.162])oval(p,ink,.05,y,.032,.019,.019,.007)
    oval(p,white,-.047,.158,.032,.009,.009,.006)
   },.01,.008,.099)
   break
  case 'peach':attach(leftHand,peach,.027,-.059,.182);break
  case 'puppy':{
   const pup=attach(head,puppy)
   const paws=group(pup,.062,.65,.046)
   paws.name='dream-paws'
   for(const x of [-.124,.123])oval(paws,white,x,-.043,.051,.056,.061,.092)
   batch(paws)
   const tail=group(pup,.209,.669,-.03)
   oval(tail,white,.079,0,0,.084,.028,.033)
   batch(tail)
   following.set(rig.root,(t,lag,act)=>{
    paws.rotation.x=act.kick
    tail.rotation.z=.52+act.wag+.24*Math.sin(8*t)*Math.max(0,Math.sin(1.37*t))-.11*lag
    pup.scale.y=1+.024*Math.sin(3*t)
    pup.position.y=.58*(1-pup.scale.y)
   })
   break
  }
  case 'snow':attach(head,snow);break
  case 'crown':
   attach(head,crown,0,0,.11)
   attach(leftHand,teddy,.026,-.053,.097)
   break
  case 'keys':
   attach(head,glasses)
   attach(leftHand,keys,.042,0,.082)
   break
  case 'bunny':{
   const cap=attach(head,bunny)
   const left=rabbitEar(cap,1),right=rabbitEar(cap,-1)
   following.set(rig.root,(t,lag,act)=>{left(t,lag,act.leftEar);right(t,lag,act.rightEar)})
   break
  }
  case 'swim':attach(head,swim);break
  case 'shades':
   attach(head,shades)
   attach(body,p=>{
    box(p,0x9d402b,-.021,.734,.201,.042,.701,.038).rotation.z=.819
    box(p,0x9d402b,.225,.489,.182,.28,.225,.144).rotation.z=.103
    box(p,0xde6041,.228,.528,.244,.265,.111,.04).rotation.z=.103
    oval(p,gold,.228,.49,.268,.022)
   })
   break
  case 'bow':attach(head,flower);break
  case 'heart':
   attach(leftHand,teddy,.026,-.053,.097)
   attach(rightHand,p=>{
    for(const s of [-1,1]){
     oval(p,red,s*.059,.047,0,.089,.163,.067).rotation.z=s>0?-.59:.59
     oval(p,red,s*.074,.101,0,.085,.088,.068)
    }
    oval(p,white,-.092,.132,.059,.02,.027,.007).rotation.z=-.411
   },0,.056,.103)
 }
}
