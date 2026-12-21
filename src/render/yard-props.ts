import * as T from 'three'
import type {YardKind} from '../world/yard.ts'
import {box,group,oval,shape} from './toys.ts'
import {carve} from './carvings.ts'

const oak=0x8a4a32,honey=0xe29a50,birch=0xffcf83,ivory=0xfff0ce,brass=0xffb834
const sea=0x216d72,mint=0x60c8ac,coral=0xe85342,ink=0x48313a
const sides=[-1,1]
const disc=new T.CylinderGeometry(1,1,1,24)
const taper=new T.CylinderGeometry(.7,1,1,10)
const ring=new T.TorusGeometry(1,.23,6,16)
function cut(profile:T.Shape,depth:number){
 const geo=new T.ExtrudeGeometry(profile,{depth,bevelSize:.018,bevelThickness:.018,bevelSegments:2,curveSegments:10})
 return geo.translate(0,0,-depth/2)
}
const crest=cut(new T.Shape().moveTo(-.72,0).quadraticCurveTo(0,.27,.72,0)
 .lineTo(.72,.12).quadraticCurveTo(0,.41,-.72,.12).closePath(),.077)
const lid=cut(new T.Shape().moveTo(-.315,0).lineTo(.315,0).absarc(0,0,.315,0,Math.PI,false).closePath(),.763)
const star=cut(new T.Shape(Array.from({length:10},(_,i)=>{
 const r=i%2?.153:.283
 return new T.Vector2(Math.sin(i*Math.PI/5)*r,Math.cos(i*Math.PI/5)*r)
})),.139)

function bench(p:T.Group){
 for(const s of sides){
  const x=s*.709
  for(const z of [-.28,.31]){
   box(p,oak,x,.231,z,.116,.462,.115)
   box(p,honey,x,.078,z,.139,.106,.136)
  }
  box(p,oak,x,.482,.015,.121,.115,.764)
  box(p,oak,x,.705,-.306,.114,.554,.104).rotation.x=-.14
  box(p,oak,x,.593,.281,.086,.246,.086)
  box(p,honey,x,.714,.019,.166,.086,.743)
  box(p,sea,.341*s,.537,.044,.661,.127,.566)
  box(p,mint,.341*s,.572,.044,.663,.124,.571)
  box(p,ivory,.341*s,.547,.044,.672,.025,.58)
  oval(p,brass,x,.431,.405,.034,.034,.018)
 }
 for(const z of [-.251,.326])box(p,honey,0,.426,z,1.603,.127,.109)
 for(let i=-3;i<=3;i++){
  const h=.557-i*i*.014
  box(p,i%2?honey:birch,i*.183,.483+h/2,-.308,.172,h,.071).rotation.x=-.14
 }
 shape(p,crest,oak,0,.909,-.35)
 carve('spark',p,ivory,0,.933,-.23,.102,.121,.03)
}

function bloom(p:T.Group){
 for(const s of sides){
  box(p,oak,s*.547,.063,0,.164,.126,.616)
  for(let i=0;i<2;i++)box(p,i?honey:birch,0,.166+i*.117,s*.256,1.406,.11,.056)
  for(const z of [-.25,.25]){
   box(p,sea,.69*s,.229,z,.088,.289,.114)
   oval(p,brass,.69*s,.241,z*1.24,.025)
  }
  box(p,honey,.665*s,.226,0,.072,.245,.508)
  box(p,mint,0,.364,s*.254,1.49,.061,.108)
  box(p,mint,s*.697,.364,0,.099,.061,.482)
 }
 box(p,0x613a2d,0,.263,0,1.34,.137,.485)
 for(let i=-2;i<=2;i++){
  const stem=group(p,i*.243,.33,i%2?.084:-.061),h=.425+.043*Math.cos(i*2.6)
  stem.rotation.z=-i*.064
  box(stem,0x427d40,0,h/2,0,.033,h,.033)
  for(const s of sides){
   oval(stem,s===1?0x7fbf45:0x449951,s*.071,h*.455,-s*.029,.061,.18,.041).rotation.z=-s*.53
  }
  const c=[coral,brass,0xff89a0,ivory,coral][i+2]!
  oval(stem,c,0,h,.014,.111,.114,.107)
  for(let j=0;j<3;j++){
   const petal=group(stem,0,h+.038,0)
   petal.rotation.y=j*2*Math.PI/3
   oval(petal,c,0,.02,.064,.085,.126,.059).rotation.x=.31
  }
 }
}

function post(p:T.Group){
 box(p,oak,0,.434,0,.185,.868,.185)
 box(p,sea,0,.085,0,.365,.17,.376)
 for(const s of sides)box(p,honey,0,.686,s*.171,.104,.408,.094).rotation.x=s*.68
 box(p,honey,0,.838,0,.679,.084,.874)
 box(p,sea,0,1.015,0,.667,.296,.799)
 shape(p,lid,mint,0,1.143,0)
 box(p,ivory,0,1.025,.409,.591,.242,.045)
 box(p,ink,0,.99,.439,.453,.045,.024)
 for(const s of sides){
  carve('ear',p,sea,s*.203,1.383,.308,.115,.16,.052).rotation.z=-s*.314
  carve('ear',p,0xffad92,s*.206,1.386,.366,.061,.094,.012).rotation.z=-s*.314
  oval(p,ink,.128*s,1.269,.412,.033,.043,.019)
  oval(p,0xffa995,.191*s,1.2,.405,.051,.031,.018)
 }
 carve('beak',p,ink,0,1.215,.414,.045,.035,.017)
 box(p,coral,.365,1.249,-.105,.047,.434,.06)
 box(p,coral,.365,1.43,.005,.063,.149,.254)
 oval(p,brass,.388,1.048,-.105,.05,.062,.062)
}

function mill(p:T.Group){
 shape(p,disc,oak,0,.065,0,.486,.13,.486)
 shape(p,taper,ivory,0,.749,0,.428,1.254,.428)
 shape(p,disc,sea,0,.219,0,.44,.092,.44)
 shape(p,disc,honey,0,1.212,0,.359,.096,.359)
 shape(p,new T.ConeGeometry(.491,.54,10),coral,0,1.56,0)
 oval(p,brass,0,1.862,0,.082)
 for(let i=0;i<4;i++){
  const door=group(p)
  door.rotation.y=i*Math.PI/2
  box(door,oak,0,.56,.365,.224,.303,.055).rotation.x=-.102
  box(door,brass,0,.562,.394,.16,.235,.038).rotation.x=-.102
  box(door,oak,0,.56,.411,.024,.256,.025).rotation.x=-.102
 }
 box(p,oak,0,1.42,.349,.115,.115,.509)
 const rotor=group(p,0,1.42,.583)
 rotor.name='yard-rotor'
 for(let i=0;i<4;i++){
  const blade=group(rotor)
  blade.rotation.z=i*Math.PI/2
  box(blade,oak,0,.322,0,.048,.653,.049)
  box(blade,i%2?mint:coral,.092,.443,0,.175,.401,.039).rotation.y=.386
  box(blade,ivory,.092,.553,0,.182,.056,.046).rotation.y=.386
 }
 oval(rotor,honey,0,0,.036,.13,.13,.082)
 oval(rotor,brass,0,0,.102,.065)
}

function table(p:T.Group){
 shape(p,disc,sea,0,.074,0,.409,.148,.409)
 shape(p,taper,mint,0,.202,0,.196,.163,.196)
 shape(p,disc,sea,0,.391,0,.093,.441,.093)
 shape(p,disc,oak,0,.623,0,.668,.096,.668)
 shape(p,disc,birch,0,.689,0,.683,.083,.683)
 box(p,coral,0,.735,0,.483,.022,1.274)
 for(const s of sides){
  box(p,ivory,s*.195,.748,0,.031,.011,1.271)
  const cup=group(p,s*.343,.738,-s*.107)
  shape(cup,disc,ivory,0,.016,0,.169,.043,.169)
  shape(cup,taper,s===1?mint:coral,0,.143,0,.129,.215,.129).rotation.x=Math.PI
  shape(cup,ring,s===1?mint:coral,s*.129,.139,0,.073,.073,.083)
  shape(cup,disc,ivory,0,.255,0,.132,.028,.132)
  shape(cup,disc,oak,0,.27,0,.113,.009,.113)
 }
 shape(p,disc,ivory,0,.763,.319,.177,.034,.177)
 for(let i=0;i<3;i++)shape(p,disc,honey,0,.799+i*.041,.314,.122,.036,.122)
}

function light(p:T.Group){
 const x=-.316
 shape(p,disc,sea,x,.081,0,.299,.162,.299)
 shape(p,taper,mint,x,.245,0,.173,.224,.173)
 shape(p,disc,sea,x,1.156,0,.084,1.703,.084)
 for(const y of [.371,1.646,1.986])shape(p,disc,brass,x,y,0,.114,.071,.114)
 oval(p,brass,x,2.073,0,.098)
 box(p,sea,.089,1.904,0,.982,.115,.146)
 box(p,sea,-.154,1.745,0,.075,.424,.075).rotation.z=-.775
 oval(p,brass,.569,1.901,0,.101)
 const pendant=group(p,.371,1.861,0)
 pendant.name='yard-pendant'
 shape(pendant,ring,honey,0,-.091,0,.079,.097,.08)
 shape(pendant,disc,oak,0,-.238,0,.074,.135,.074)
 shape(pendant,star,brass,0,-.523,0)
 shape(pendant,star,0xffec83,0,-.523,0,.782,.782,1.195)
 for(const s of sides)carve('spark',pendant,ivory,0,-.5,s*.11,.071,.117,.015)
}

// Consolidate all paint colours per geometry, once per rigid part. A rotor
// or pendant keeps its own local pivot, independent of the placement yaw.
const paint=new T.MeshStandardMaterial({roughness:.74})
function pack(part:T.Group){
 const batches=new Map<T.BufferGeometry,T.Mesh[]>()
 part.updateWorldMatrix(true,true)
 const local=part.matrixWorld.clone().invert()
 part.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  if(!batches.has(m.geometry))batches.set(m.geometry,[])
  batches.get(m.geometry)!.push(m)
 })
 part.clear()
 for(const [geo,items] of batches){
  const mesh=new T.InstancedMesh(geo,paint,items.length)
  items.forEach((m,i)=>{
   mesh.setMatrixAt(i,m.matrixWorld.clone().premultiply(local))
   mesh.setColorAt(i,(m.material as T.MeshStandardMaterial).color)
  })
  mesh.castShadow=mesh.receiveShadow=true
  part.add(mesh)
 }
}
const models={bench,bloom,post,mill,table,light}
const templates=new Map<YardKind,T.Group>()
export function yardProp(kind:YardKind){
 let root=templates.get(kind)
 if(!root){
  root=new T.Group()
  root.name='yard-'+kind
  models[kind](root)
  const moving=root.children.find(m=>m.name.startsWith('yard-'))
  if(moving instanceof T.Group){root.remove(moving);pack(moving)}
  pack(root)
  if(moving)root.add(moving)
  templates.set(kind,root)
 }
 return root.clone()
}
export function turnYardProp(root:T.Group,t:number){
 const moving=root.children.at(-1)
 if(moving?.name==='yard-rotor')moving.rotation.z=.59-t*1.28+.075*Math.sin(t*2.21)
 if(moving?.name==='yard-pendant')moving.rotation.z=.083*Math.sin(t*2.65)
}
