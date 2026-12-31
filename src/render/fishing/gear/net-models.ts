import * as T from 'three'
import {tackle} from '../../../world/fishing/gear/fishing-kit.js'
import {atelierMesh} from '../../atelier/atelier.ts'
import {joiner} from '../../parts/house-kit.ts'
import {rimGeometry} from './fishing-gear-look.ts'

// Two nets that never pass for one another. Both lie along +Z with the hand at
// the origin; `length` is where the hoop's centre sits, `radius` its half width.
export type NetKind='scoop'|'bug'
export type NetSize={length:number,radius:number,near:number}
export const netSizes:Record<NetKind,NetSize>={
 // Hands slide along the pole towards near targets, never closer than `near`.
 scoop:{length:2.06,radius:.6,near:1.6},
 bug:{length:1.58,radius:.36,near:1.24}
}
const paint=new T.MeshStandardMaterial({name:'net-finish',vertexColors:true,roughness:.62})
const cloth=new T.MeshStandardMaterial({name:'net-cloth',vertexColors:true,roughness:.92,side:T.DoubleSide})
const made=new Map<string,T.BufferGeometry>()
function baked(key:string,draw:(k:ReturnType<typeof joiner>)=>void){
 let g=made.get(key)
 if(!g){const k=joiner(907+made.size);draw(k);g=k.bake(key).geometry;made.set(key,g)}
 return g
}
const along={rx:Math.PI/2}

// A stout ash pole with a rope wrap for each hand and a fork that carries the wide hoop.
function scoopPole(){
 const {length,radius}=netSizes.scoop,neck=length-radius
 return new T.Mesh(baked('scoop-pole',k=>{
  k.pole(0xb9793f,0,0,(neck-.62)/2,.042,neck+.42,along);k.ball(0x8a5230,0,0,-.52,.06,.06,.05)
  for(const from of [-.1,.42])for(let i=0;i<7;i++)k.pole(i%6?0xf1dfb4:0x2f8f86,0,0,from+i*.034,.053+.003*(i%2),.036,along)
  k.pole(0xe8b14a,0,0,neck-.2,.058,.1,along)
  for(const s of [-1,1])k.tube(0x8a5230,.032,[[0,0,neck-.24],[s*.12,0,neck-.08],[s*.3,0,neck+.09]],7)
 }),paint)
}
// A slim pale cane with a small ribbon: light enough for one hand.
function bugPole(tone:number){
 const {length,radius}=netSizes.bug,neck=length-radius
 return baked('bug-pole-'+tone,k=>{
  k.pole(0xe9c98a,0,0,(neck-.3)/2,.024,neck+.3,along);k.ball(tone,0,0,-.31,.036)
  for(const z of [.28,.62,.95])k.pole(0xc79a55,0,0,z,.028,.022,along)
  for(let i=0;i<4;i++)k.pole(0xfff3d6,0,0,-.06+i*.04,.031,.034,along)
  k.pole(tone,0,0,neck-.05,.036,.09,along)
  for(const s of [-1,1])k.tube(tone,.014,[[0,.03,neck-.08],[s*.07,.075,neck-.1],[s*.09,.02,neck-.13]],5)
 })
}
function bugHoop(tone:number){
 return baked('bug-hoop-'+tone,k=>{const g=new T.TorusGeometry(netSizes.bug.radius,.022,8,40);k.put(g,tone,0,0,0,along,0);g.dispose()})
}
// White gauze: a long sock that narrows and curls over at its toe.
function bugBag(){
 return baked('bug-bag',k=>{
  const rows=14,ring=28,g=new T.CylinderGeometry(1,1,1,ring,rows,true),p=g.getAttribute('position')
  for(let i=0;i<p.count;i++){
   const v=.5-p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),r=netSizes.bug.radius*Math.sqrt(Math.max(0,1-v**2.6))*(1-.24*v)*(1+.03*v*Math.sin(a*7))
   p.setXYZ(i,r*Math.cos(a),-.78*v+.05*v**4,r*Math.sin(a)-.2*v**3)
  }
  g.computeVertexNormals()
  k.put(g,0xfffaf0,0,0,0,undefined,0,q=>.93+.07*Math.cos(q.y*46)*Math.cos(Math.atan2(q.z,q.x)*14));g.dispose()
 })
}
/** Loose parts of one net: the pole, and the hoop and bag centred on the hoop. */
export function netParts(kind:NetKind){
 if(kind==='scoop'){
  // The enamelled hoop and knotted cord of old, blown up to landing size.
  const pole=scoopPole(),rim=atelierMesh('rim'),bag=atelierMesh('lace'),size=netSizes.scoop.radius/.438
  return {pole,rim,bag,size,tint(i:number){rim.geometry=rimGeometry(i)}}
 }
 const tone=(i:number)=>i?tackle.net[i]!.color:0xf4b83f
 const pole=new T.Mesh(bugPole(tone(0)),paint),rim=new T.Mesh(bugHoop(tone(0)),paint),bag=new T.Mesh(bugBag(),cloth)
 return {pole,rim,bag,size:1,tint(i:number){pole.geometry=bugPole(tone(i));rim.geometry=bugHoop(tone(i))}}
}
/** A whole net at rest, for the hand, the shop and the pictures. */
export function netModel(kind:NetKind){
 const net=new T.Group(),hoop=new T.Group(),{pole,rim,bag,size,tint}=netParts(kind)
 net.name=kind+'-model'
 hoop.position.z=netSizes[kind].length;hoop.scale.setScalar(size)
 hoop.add(rim,bag);net.add(pole,hoop)
 for(const m of [pole,rim,bag])m.castShadow=true
 return {net,tint}
}
