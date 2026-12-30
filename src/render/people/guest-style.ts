import {softClothes} from '../parts/soft-body.ts'
import * as T from 'three'
import {characterSeat,memberWorld} from '../../world/homes/house-lots.ts'
import {carve} from '../parts/carvings.ts'
import {guestFace} from './expression.ts'
import {finishMesh} from '../parts/finishes.ts'
import {shell,tailored} from '../wardrobe/tailoring.ts'
import {patterns} from '../parts/patterns.ts'; import {roundPosterior} from './posterior-head.ts'
import {batch,box,group,shape} from '../pets/toys.ts'

const cream=0xfff3ce,mint=0x89bba2,ribbon=0xe65332,cocoa=0x694c40
const hyoseon={sleeves:mint,hair:0x38251c,pants:0x543c30,boots:0x241f22}
const hyerin={sleeves:cocoa,hair:0x15141b,pants:0x29262e,boots:0xf3ae90}

// Cut the fringe into the continuous crown. The part is raised off-centre
// for Hyoseon, while Hyerin's straight bangs have a slim break at the temple.
function fringe(flipped:boolean){
 const geo=shell('part').clone(),pos=geo.getAttribute('position')
 const n=patterns.part[0]
 const edge=flipped?
  [.227,.203,.205,.214,.302,.24,.219,.231,.218,.157,.173,.284,.232,.202,.18,.179,.183,.186,.189,.177,.154]:
  [.134,.139,.141,.143,.146,.149,.151,.148,.145,.145,.146,.148,.15,.15,.151,.259,.148,.144,.144,.142,.131]
 const weights=[1,1,.955,.86,.69,.42,.16,.04]
 edge.forEach((height,i)=>{
  const j=(n+i-10)%n
  const delta=height-pos.getY(j+n)
  weights.forEach((weight,row)=>{
   const k=row*n+j
   pos.setY(k,pos.getY(k)+weight*delta)
  })
 })
 geo.computeVertexNormals()
 return geo
}

type Ring=[y:number,halfWidth:number,depth:number,x:number,z:number]
// Make the back panel and side locks a single draw.
// Start at the tips and work up into the hairline, leaving the ear sockets clear.
function locks(flipped:boolean){
 const p:number[]=[],ix:number[]=[],uv:number[]=[],n=20
 function panel(rows:Ring[],side=1){
  const offset=p.length/3
  for(const [i,[y,w,d,x,z]] of rows.entries()){
   for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n
    p.push(side*x+w*Math.sin(a),y,z+d*Math.cos(a))
    uv.push(j/n,i/(rows.length-1))
    const k=offset+i*n+j,l=offset+i*n+(j+1)%n
    if(i)ix.push(k-n,l-n,k,l-n,l,k)
   }
  }
  const end=offset+(rows.length-1)*n
  for(let i=1;i<n-1;i++)ix.push(offset,offset+i+1,offset+i,end,end+i,end+i+1)
 }
 const tip=flipped?-.88:-1.07
 panel([[tip,.55,.098,0,-.411],[tip+.06,.717,.189,0,-.414],
  [-.45,.75,.244,0,-.428],[-.11,.733,.311,0,-.39],[.258,.643,.297,0,-.362]])
 for(const side of [-1,1]){
  panel(flipped?
   [[tip,.035,.036,.889,-.32],[tip+.035,.149,.145,.74,-.32],[-.719,.173,.224,.641,-.278],
    [-.481,.178,.233,.603,-.263],[-.22,.164,.238,.606,-.19],[.141,.143,.211,.62,-.139]]:
   [[tip,.084,.082,.683,-.296],[tip+.043,.158,.206,.629,-.27],[-.61,.167,.259,.628,-.266],
    [-.219,.154,.238,.624,-.217],[.12,.116,.196,.642,-.146]],side)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);roundPosterior(geo)
 return geo
}
const cuts=[true,false].map(flip=>({front:fringe(flip),back:locks(flip)}))
function hairstyle(head:T.Object3D,knot:T.Object3D,role:2|3,color:number){
 const style=group(head),cut=cuts[role-2]!
 // syncOutfit tucks the long locks inside a travel helmet.
 style.name='guest-headwear'
 knot.clear()
 knot.position.set(0,0,0)
 style.add(knot)
 const crown=head.getObjectByName('part')??head.getObjectByName('bangs')
 if(crown instanceof T.Mesh){
  crown.geometry=cut.front
  finishMesh(crown,'hair')
 }
 finishMesh(shape(knot,cut.back,color,0,0,0),'hair')
}

function homeOutfit(shirt:T.Object3D,role:2|3){
 shirt.clear()
 const dress=role===2
 softClothes(tailored(shirt,'shirt',dress?cream:cocoa,0,dress?.563:.623,0,dress?.896:.852,dress?.709:.608,.68))
 const details=group(shirt)
 if(dress){
  details.name='persimmon-sash'
  tailored(details,'brim',ribbon,0,.481,0,.917,.094,.708)
  tailored(details,'brim',0xfef7e6,0,.244,0,.904,.051,.692)
  for(const s of [-1,1]){
   box(details,mint,.114*s,.797,.279,.209,.126,.055).rotation.z=.49*s
   for(const j of [-1,0,1]){
    box(details,cream,s*(.114+.054*j),.797+.028*j,.31,.012,.118,.012).rotation.z=.49*s
   }
   box(details,cream,.114*s,.797,.315,.20,.016,.012).rotation.z=.49*s
   carve('leaf',details,0x52766c,s*.049,.72,.328,.038,.061,.025).rotation.z=-s*.91
   carve('streak',details,ribbon,.261+s*.038,.406,.293,.033,.103,.027).rotation.z=s*.47
  }
  carve('pin',details,0xff7344,.248,.479,.312,.06,.046,.047)
 }else{
  details.name='notched-lapels'
  tailored(details,'brim',cream,0,.851,0,.482,.088,.49)
  box(details,cream,0,.605,.313,.245,.487,.068)
  for(const s of [-1,1]){
   box(details,0x47332e,s*.147,.77,.317,.124,.176,.047).rotation.z=-.77*s
   box(details,0x513a32,s*.143,.634,.336,.098,.237,.049).rotation.z=-.462*s
   carve('pin',details,0x301d21,s*.168,.462,.338,.023,.023,.021)
  }
 }
 softClothes(...details.children);batch(details)
}

export function guestStyle(root:T.Group,role:2|3):void{
 // These two seats belong to someone else in most of the four worlds.
 if(memberWorld()&&characterSeat(role)!==role)return
 const head=root.getObjectByName('portrait-head'),shirt=root.getObjectByName('home-outfit')
 const knot=head?.getObjectByName('portrait-knot')
 if(!head||!shirt||!knot||head.getObjectByName('guest-headwear'))return
 const dye=role===2?hyoseon:hyerin
 head.userData.guestColor=dye.sleeves
 guestFace(head,role)
 homeOutfit(shirt,role)
 hairstyle(head,knot,role,dye.hair)
 // Never tint a shared owner material. Walking and riding suits share dyes.
 const palette=new Map<number,number>([
  [0x241f29,dye.hair],[0x3b302c,dye.hair],[0x344666,dye.pants],[0x30405e,dye.pants],
  [0x435063,dye.pants],[0xc44839,dye.boots],[0x73432d,dye.boots],[0xb93b36,dye.boots],[0x684238,dye.boots]
 ])
 const replacements=new Map<T.MeshStandardMaterial,T.MeshStandardMaterial>()
 root.traverse(o=>{
  if(!(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial))return
  const base=o.material
  if(base.userData.animatedSleeve){base.color.setHex(dye.sleeves);return}
  const tint=palette.get(base.color.getHex())
  if(tint===undefined)return
  if(!replacements.has(base)){
   const cloth=base.clone()
   cloth.color.setHex(tint)
   replacements.set(base,cloth)
  }
  o.material=replacements.get(base)!
 })
}
