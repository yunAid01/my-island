import * as T from 'three';import {isRug} from '../../world/furniture/furniture-sets.ts'
import {furnishings,pieceKey,type RoomPiece} from '../../world/furniture/furniture.ts'
import {applianceModel} from '../homes/appliances.ts'
import {carve} from '../parts/carvings.ts'
import {batch,box,group,oval,shape} from '../pets/toys.ts'
import {contactShade} from '../room/room-light.ts'

const walnut=0x76432e,birch=0xd6975f,cream=0xffefcd,gold=0xffbf47,sea=0x358e86,night=0x303752
const cylinder=new T.CylinderGeometry(1,1,1,28)
const pot=new T.CylinderGeometry(.46,.33,.64,24)
const horn=new T.CylinderGeometry(.49,.082,.74,12,1,true)
const brass=new T.MeshStandardMaterial({color:0xda8d31,roughness:.48,metalness:.35,side:T.DoubleSide})
const rim=new T.TorusGeometry(.49,.027,7,32)
const sides=[-1,1]
function legs(p:T.Group,x:number,z:number,h:number){
 for(const a of sides)for(const b of sides){
  box(p,walnut,a*x,h/2,b*z,.109,h,.109)
  box(p,gold,a*x,.074,b*z,.117,.085,.117)
 }
}
function sofa(p:T.Group,color:number){
 legs(p,1.05,.46,.32)
 box(p,0xc65468,0,.39,0,2.43,.29,1.18)
 box(p,color,0,.96,-.463,2.33,1.05,.345).rotation.x=-.108
 for(const side of sides){
  box(p,0xfbafac,.48*side,.598,.11,.942,.264,.953)
  box(p,color,1.103*side,.704,.045,.321,.714,1.147)
  for(let j=0;j<2;j++)oval(p,cream,(.23+.49*j)*side,1.23,-.299,.049,.049,.031)
  const pillow=group(p,side*.644,.983,-.006)
  pillow.rotation.set(-.18,0,-side*.206)
  box(pillow,cream,0,0,0,.514,.513,.205)
  carve('roseHeart',pillow,side>0?color:sea,0,0,.107,.164,.151,.025)
 }
}
function plant(p:T.Group,color:number){
 shape(p,pot,sea,0,.32,0)
 shape(p,cylinder,cream,0,.582,0,.479,.102,.479)
 shape(p,cylinder,walnut,0,.64,0,.421,.019,.421)
 for(let i=0;i<7;i++){
  const stem=group(p,0,.629,0),h=.41+i*.126
  stem.rotation.y=i*2.4
  box(stem,0x367347,.076,h/2,0,.03,h,.029).rotation.z=-.151/h
  carve('leaf',stem,i%2?color:0x538e46,.226,h,0,.282,.169,.037).rotation.z=.37
  box(stem,0xc4e26d,.229,h,.034,.338,.021,.017).rotation.z=.777
 }
}
function bunny(p:T.Group,color:number){
 shape(p,cylinder,walnut,0,.082,0,.425,.164,.425)
 shape(p,cylinder,gold,0,.18,0,.371,.073,.371)
 box(p,gold,0,.65,0,.076,.904,.076)
 oval(p,color,0,1.328,0,.489,.467,.429)
 for(const s of sides){
  const ear=group(p,.219*s,1.867,0)
  ear.rotation.z=-s*.184
  oval(ear,cream,0,0,0,.127,.361,.119)
  oval(ear,0xffa591,0,.033,.072,.067,.226,.046)
  oval(p,walnut,.165*s,1.32,.402,.041)
  oval(p,0xef946e,.242*s,1.23,.365,.076,.042,.034)
 }
 carve('roseHeart',p,walnut,0,1.24,.429,.048,.032,.021)
 carve('spark',p,cream,.252,1.534,.312,.098,.109,.046)
}
function stool(p:T.Group,color:number){
 legs(p,.318,.318,.487)
 shape(p,cylinder,walnut,0,.432,0,.5,.106,.5)
 oval(p,color,0,.615,0,.582,.278,.582)
 for(let i=0;i<15;i++){
  const a=i*Math.PI*2/15
  oval(p,cream,.568*Math.sin(a),.645,.568*Math.cos(a),.031,.048,.031)
  if(i%3===0){
   const clover=group(p,0,.882,0)
   clover.rotation.y=a
   carve('leaf',clover,0x73aa54,.116,0,0,.136,.029,.087)
  }
 }
}
function aquarium(p:T.Group,color:number){
 legs(p,.796,.347,.569)
 box(p,walnut,0,.537,0,1.888,.146,.926)
 box(p,color,0,1.141,0,1.771,1.08,.817)
 for(const s of sides){
  box(p,night,s*.902,1.119,0,.065,1.079,.901)
  for(const i of [-1,0,1]){
   oval(p,i?0x99d761:sea,.637*s+.054*i,.883,.428,.052,.214,.036).rotation.z=-i*.462
   oval(p,0xc9f6ec,.397*s+.028*i,1.324+i*.101,.432,.031)
  }
 }
 box(p,cream,0,.651,.425,1.774,.126,.085)
 for(const side of sides){
  const fish=group(p,side*.279,1.125-.146*side,.441)
  oval(fish,side>0?gold:0xfd815a,0,0,0,.196,.111,.044)
  carve('crest',fish,cream,-.201*side,0,0,.092,.09,.032).rotation.z=-side*1.57
  oval(fish,night,.104*side,.024,.042,.022)
 }
 box(p,night,0,1.707,0,1.918,.122,.997)
 box(p,gold,0,1.696,.502,.244,.045,.024)
}
function gramophone(p:T.Group){
 legs(p,.486,.347,.326)
 box(p,walnut,0,.489,0,1.213,.46,.936)
 for(const y of [.272,.73])box(p,birch,0,y,0,1.294,.091,1.022)
 box(p,gold,0,.504,.478,.343,.119,.046)
 shape(p,cylinder,night,-.14,.803,.04,.401,.044,.401)
 shape(p,cylinder,0xe35d4c,-.14,.834,.04,.127,.024,.127)
 box(p,walnut,.411,1.035,-.314,.115,.631,.117)
 box(p,gold,.26,1.29,-.308,.418,.097,.097)
 const bell=group(p,-.052,1.535,-.066)
 bell.rotation.set(.91,0,.452)
 shape(bell,horn,gold,0,0,0).material=brass
 shape(bell,rim,gold,0,.37,0).rotation.x=Math.PI/2
 shape(bell,cylinder,walnut,0,-.245,0,.147,.018,.147)
}
function desk(p:T.Group,color:number){
 legs(p,.897,.424,.901)
 box(p,birch,0,.91,0,2.111,.122,1.136)
 box(p,color,.574,.691,.031,.799,.322,.958)
 oval(p,gold,.573,.677,.53,.079,.042,.044)
 for(const row of [0,1,2])box(p,[color,cream,0xd97640][row]!,.684,1.023+.096*row,-.16,.517,.102,.439).rotation.y=.06*row
 shape(p,cylinder,sea,-.756,1.099,-.269,.144,.266,.144)
 for(const i of [-1,0,1])box(p,i?gold:walnut,-.756+i*.066,1.247,-.263,.034,.399,.031).rotation.z=-i*.233
}
function piano(p:T.Group,color:number){
 legs(p,1.073,.445,.924)
 box(p,night,0,.979,-.234,2.403,1.712,.558)
 box(p,color,0,1.489,.091,2.39,.614,.183)
 for(const y of [.856,1.827])box(p,color,0,y,0,2.486,.131,1.151)
 for(let k=0;k<18;k++){
  box(p,cream,(k-8.5)*.123,.986,.334,.116,.121,.492)
  if(k%7!==2&&k%7!==6&&k<17)box(p,night,(k-8)*.123,1.088,.242,.072,.092,.271)
 }
 for(const i of [-1,0,1]){
  carve('spark',p,gold,.319*i,1.498,.188,i?.082:.149,i?.082:.149,.027)
  box(p,gold,i*.159,.141,.158,.1,.066,.298)
 }
}

const desks=new WeakMap<T.Group,T.Group[]>()
function accessories(node:T.Group){
 const paper=group(node),pc=group(node),flowers=group(node)
 box(paper,cream,-.278,.991,.148,.589,.02,.387).rotation.y=.094
 carve('roseHeart',paper,0xe85a55,-.286,1.005,.165,.059,.014,.057)
 box(pc,night,-.076,1.39,-.235,.943,.62,.09)
 box(pc,night,-.076,1.069,-.235,.1,.18,.08)
 box(pc,night,-.076,.986,-.235,.4,.05,.27)
 box(pc,night,-.076,.996,.27,.758,.045,.306)
 for(let i=0;i<9;i++)for(let j=0;j<3;j++)box(pc,cream,-.39+i*.079,1.029,.175+j*.091,.065,.025,.075)
 const display=group(pc,-.076,1.39,-.176)
 display.name='desk-display'
 display.visible=false
 box(display,0x7ad8d1,0,0,0,.868,.548,.013)
 carve('roseHeart',display,0xff5675,-.164,.028,.015,.127,.123,.016)
 for(let i=0;i<3;i++)box(display,cream,.163,.104-i*.108,.017,.227,.038,.013)
 for(let i=-1;i<=1;i++){
  box(flowers,sea,-.1+i*.106,1.35,0,.018,.49,.018).rotation.z=-i*.337
  for(let j=0;j<5;j++)oval(flowers,i?0xf899a2:gold,-.1+i*.184+.072*Math.sin(j*1.257),1.599-.06*i*i+.072*Math.cos(j*1.257),0,.058)
 }
 oval(flowers,cream,-.1,1.137,0,.213,.189,.213)
 desks.set(node,[paper,pc,flowers])
 paper.visible=flowers.visible=false
}
const models=[sofa,plant,bunny,stool,aquarium,gramophone,desk,piano]
export function furnitureModel(parent:T.Object3D,index:number){
 if(index>=8)return applianceModel(parent,index)
 const node=group(parent)
 node.name='furniture-'+index
 models[index]!(node,furnishings[index]!.color)
 if(index===6||index===7){
  const bench=group(node,0,0,1.002)
  legs(bench,.297,.186,.484)
  box(bench,walnut,0,.474,0,.85,.103,.606)
  box(bench,index===6?sea:0x9c4050,0,.583,0,.838,.164,.611)
 }
 batch(node)
 if(index===6)accessories(node)
 return node
}

// A rounded square under the chosen piece, its corners the same at any size.
function markerShape(w:number,d:number){
 const outline=(p:T.Shape|T.Path,x:number,z:number,r:number)=>{p.moveTo(-x+r,-z);p.lineTo(x-r,-z);p.quadraticCurveTo(x,-z,x,-z+r);p.lineTo(x,z-r);p.quadraticCurveTo(x,z,x-r,z);p.lineTo(-x+r,z);p.quadraticCurveTo(-x,z,-x,z-r);p.lineTo(-x,-z+r);p.quadraticCurveTo(-x,-z,-x+r,-z);return p}
 const shape=outline(new T.Shape(),w/2+.17,d/2+.17,.36) as T.Shape
 shape.holes.push(outline(new T.Path(),w/2+.06,d/2+.06,.27))
 return new T.ShapeGeometry(shape,8).rotateX(-Math.PI/2)
}
const markers=new Map<string,T.BufferGeometry>()
const highlight=new T.MeshBasicMaterial({color:0xfff6d8,side:T.DoubleSide})
export function indoorPieces(parent:T.Object3D){
 const models=new Map<number,T.Group>()
 const ring=new T.Mesh<T.BufferGeometry,T.Material>(new T.BufferGeometry(),highlight),refused=new T.MeshBasicMaterial({color:0xe2503f,side:T.DoubleSide})
 ring.visible=false
 parent.add(ring)
 const slides=new Map<T.Group,{start:T.Vector3,end:T.Vector3,angle:number,spin:number,age:number}>()
 function draw(pieces:RoomPiece[],selected=-1,desk=1,hold?:'yes'|'no'){ // hold: still in the hand, red where it cannot stay
  const kept=new Set(pieces.map(p=>pieceKey(pieces,p)))
  for(const [id,model] of models)if(!kept.has(id)){model.visible=false;slides.delete(model)}
  ring.visible=false
  for(const piece of pieces){
   const {index,x,z,turn}=piece,key=pieceKey(pieces,piece)
   let model=models.get(key)
   const moving=!hold&&!!model?.visible&&key===selected
   if(!model){
    model=furnitureModel(parent,index);models.set(key,model)
    // Flat rugs need no contact. Everything else settles on the floor or the rug.
    if(!isRug(index)){
     const {w,d}=furnishings[index]!,mat=contactShade(w+.7,d+.7)
     mat.position.y=.051
     model.add(mat)
    }
   }
   model.visible=true
   const y=isRug(index)?.052:0,angle=turn*Math.PI/2
   if(moving&&(x!==model.position.x||z!==model.position.z||angle!==model.rotation.y)){
    const spin=angle-model.rotation.y
    slides.set(model,{start:model.position.clone(),end:new T.Vector3(x,y,z),angle:model.rotation.y,spin:Math.atan2(Math.sin(spin),Math.cos(spin)),age:0})
   }else{
    slides.delete(model)
    model.position.set(x,y,z)
    model.rotation.y=angle
   }
   desks.get(model)?.forEach((g,i)=>g.visible=desk===i)
   if(key===selected){
    const {w,d}=furnishings[index]!
    const size=w+'x'+d
    if(!markers.has(size))markers.set(size,markerShape(w,d))
    ring.geometry=markers.get(size)!
    ring.position.set(x,.106,z)
    ring.rotation.y=angle
    ring.visible=true;ring.material=hold==='no'?refused:highlight
   }
  }
 }
 function tick(dt:number){
  for(const [model,s] of slides){
   s.age+=dt
   const u=T.MathUtils.smoothstep(s.age,0,.29)
   model.position.lerpVectors(s.start,s.end,u)
   model.rotation.y=s.angle+s.spin*u
   if(u===1)slides.delete(model)
   else model.position.y+=.117*Math.sin(Math.PI*u)
  }
 }
 return Object.assign(draw,{models,tick})
}
