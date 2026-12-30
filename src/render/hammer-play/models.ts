import * as T from 'three'
import {group,box,oval,batch,shape} from '../pets/toys.ts'

const cream=0xfff4ce,berry=0xf14b57,gold=0xffc633,mint=0x23aa9b
/** Half the head's length, from its middle to either bellows cap. */
export const headHalf=.54

// Thick five-point stars remain legible at the island camera distance.
function starForm(){
 const outline=new T.Shape()
 for(let i=0;i<10;i++){
  const a=Math.PI/2+i*Math.PI/5,r=i%2?.072:.17
  if(i===0)outline.moveTo(Math.cos(a)*r,Math.sin(a)*r)
  else outline.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 outline.closePath()
 return new T.ExtrudeGeometry(outline,{depth:.035,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1,steps:1})
}
// Wind behind the whirling head: full by the hammer, thinning to a point.
export const windArc=2.1
function ribbon(){
 const g=new T.TorusGeometry(1,.085,6,28,windArc),p=g.getAttribute('position') as T.BufferAttribute
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),k=Math.atan2(y,x)/windArc,to=1+(r-1)*k
  p.setXYZ(i,x*to/r,y*to/r,p.getZ(i)*k)
 }
 g.computeVertexNormals()
 return g
}
let forms:{star:T.BufferGeometry,cone:T.BufferGeometry,ring:T.BufferGeometry,arc:T.BufferGeometry,air:T.Material}|undefined
// Every character shares these; a second hammer adds no geometry.
const shared=()=>forms??={star:starForm(),cone:new T.ConeGeometry(.13,.62,6),ring:new T.TorusGeometry(1,.07,6,36),
 arc:ribbon(),
 air:new T.MeshBasicMaterial({color:cream,transparent:true,opacity:.42,depthWrite:false})}

/** Handle and head are separate, so the head can swell without a pole-thick grip. */
export function malletModel(parent:T.Object3D){
 const mallet=group(parent),handle=group(mallet),head=group(mallet,0,1,0),{star}=shared()
 mallet.name='toy-hammer-mallet';head.name='toy-hammer-head'
 box(handle,gold,0,.48,0,.098,1.04,.098)
 for(const y of [.03,.13,.23])box(handle,mint,0,y,0,.115,.045,.115)
 oval(handle,berry,0,-.05,0,.085)
 box(head,berry,0,0,0,.39,.44,.54)
 box(head,cream,0,0,0,.405,.455,.13)
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)oval(head,i===2?gold:i?cream:berry,0,0,s*(.27+i*.098),.244,.244,.074)
  const badge=shape(head,star,gold,s*.2,-.01,0,1.05,1.05,1);badge.rotation.y=s*Math.PI/2
 }
 batch(handle);batch(head)
 return {mallet,handle,head}
}
export function dizzyStars(parent:T.Object3D){
 const stars=group(parent),{star}=shared()
 stars.name='toy-hammer-dizzy-stars'
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  shape(stars,star,i%2?cream:gold,.68*Math.sin(a),i%2?.07:0,.68*Math.cos(a)).rotation.y=a
 }
 batch(stars)
 return stars
}
/** Rings of like parts: scaling one group throws the whole ring outward. */
export function pangEffects(parent:T.Object3D){
 const {star,cone,ring,arc,air}=shared()
 const puffs=group(parent),spikes=group(parent),burst=group(parent),wave=group(parent),trail=group(parent)
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9,r=.1+.03*(i%3)
  for(const [turn,out,up,k] of [[-.13,1,0,.8],[.12,.98,.01,.9],[0,1.05,.07,1]] as const)
   oval(puffs,cream,Math.sin(a+turn)*out,.05+up,Math.cos(a+turn)*out,r*k)
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,up=i%2?.75:.3,m=shape(spikes,cone,i%2?gold:cream,Math.sin(a)*Math.cos(up),Math.sin(up),Math.cos(a)*Math.cos(up))
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),m.position.clone().normalize())
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+.3
  shape(burst,star,i%2?berry:gold,Math.sin(a),i%2?.5:.2,Math.cos(a)).rotation.y=a
 }
 for(const g of [puffs,spikes,burst])batch(g)
 for(const [g,geo] of [[wave,ring],[trail,arc]] as const){
  const m=new T.Mesh(geo,air);m.rotation.x=-Math.PI/2;g.add(m)
 }
 const all=[puffs,spikes,burst,wave,trail]
 return {puffs,spikes,burst,wave,trail,hide(){for(const g of all)g.visible=false}}
}
