import * as T from 'three'
import {clothes,validOutfit,type Outfit} from '../world/player-clothes.ts'
import {carve} from './carvings.ts'
import {group,shape} from './toys.ts'
import {syncOutfit} from './outfit.ts'
import {tailored} from './tailoring.ts'

const {sin,cos,PI}=Math
const cream=0xfff2cf,leaf=0x4b9850,gold=0xffba3d,rose=0xd73b51,ink=0x243d5c
const yarn=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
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
function cap(hat:T.Group,{color,trim,id}:Outfit){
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
 }else{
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
 }
}

function coat(p:T.Group,{color,trim,id}:Outfit){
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
 }else{
  tailored(p,'brim',rose,0,.415,0,.931,.087,.723)
  for(const s of [-1,1]){
   carve('leaf',p,cream,s*.158,.725,.311,.091,.178,.027).rotation.z=-s*.3
   for(let j=0;j<2;j++)button(p,gold,.138*s,.501+.091*j,.345,.028)
   piping(p,gold,.016,[[s*.28,.794,.294],[s*.166,.67,.362],[0,.486,.379]])
   carve('streak',p,color,.209*s,.339,-.298,.127,.242,.052).rotation.z=.344*s
  }
  bow(p,rose)
  carve('spark',p,gold,0,.611,-.349,.124,.157,.035)
 }
}

function boot(p:T.Group,{color,trim}:Outfit){
 tailored(p,'brim',color,0,.187,.011,.317,.108,.346)
 tailored(p,'brim',trim,0,.223,.016,.322,.043,.351)
 tailored(p,'brim',color,0,.053,.053,.329,.043,.457)
 button(p,gold,0,.189,.193,.032)
}

// Combine a cut into one vertex-coloured draw, reused by each player and the mirror.
function cut(build:(p:T.Group,o:Outfit)=>void,o:Outfit){
 const rig=new T.Group(),pos:number[]=[],colors:number[]=[],normals:number[]=[],indices:number[]=[]
 build(rig,o)
 rig.updateMatrixWorld(true)
 const v=new T.Vector3(),n=new T.Matrix3()
 rig.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g:T.BufferGeometry=m.geometry,c:T.Color=m.material.color
  const p=g.getAttribute('position'),normal=g.getAttribute('normal'),tint=g.getAttribute('color')
  const offset=pos.length/3
  n.getNormalMatrix(m.matrixWorld)
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).toArray(pos,pos.length)
   v.fromBufferAttribute(normal,j).applyNormalMatrix(n).toArray(normals,normals.length)
   if(tint)colors.push(c.r*tint.getX(j),c.g*tint.getY(j),c.b*tint.getZ(j))
   else colors.push(c.r,c.g,c.b)
  }
  for(let j=0;j<(g.index?.count??p.count);j++)indices.push(offset+(g.index?g.index.getX(j):j))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 return geo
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
 return {head,original,pieces,index:0}
}
const actors=new WeakMap<T.Object3D,ReturnType<typeof prepare>>()

export function syncPlayerClothes(root:T.Object3D,travelling:boolean){
 const actor=actors.get(root)
 if(!actor)return undefined
 const show=actor.index>0&&!travelling
 for(const piece of actor.pieces)piece.visible=show
 return show?clothes[actor.index]!.color:undefined
}

export function dressPlayer(root:T.Object3D,wearing?:number){
 const index=validOutfit(wearing)?wearing:0
 let actor=actors.get(root)
 if(!actor){
  if(!index)return
  actor=prepare(root)
  actors.set(root,actor)
 }
 if(index===actor.index)return
 actor.index=index
 if(index){
  let parts=patterns.get(index)
  if(!parts){
   const o=clothes[index]!
   parts=[cut(cap,o),cut(coat,o),cut(boot,o)]
   patterns.set(index,parts)
  }
  for(const [i,piece] of actor.pieces.entries())piece.geometry=parts[Math.min(i,2)]!
 }
 const travelling=syncOutfit(actor.head)
 syncPlayerClothes(root,travelling)
 actor.original.visible=!travelling&&!index
}
