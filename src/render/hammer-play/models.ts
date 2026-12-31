import * as T from 'three'
import {group,box,oval,batch,shape} from '../pets/toys.ts'
import {forms} from './forms.ts'
import {looks} from './heads.ts'

const cream=0xfff4ce,gold=0xffc633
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
let arc:T.BufferGeometry|undefined
const airs=new Map<number,T.Material>()
// Every character shares these; a second hammer of a kind adds no material.
function air(color:number){
 let m=airs.get(color)
 if(!m)airs.set(color,m=new T.MeshBasicMaterial({color,transparent:true,opacity:.42,depthWrite:false}))
 return m
}

/** Handle and head are separate, so the head can swell without a pole-thick grip. */
export function malletModel(parent:T.Object3D,kind=0){
 const mallet=group(parent),handle=group(mallet),head=group(mallet,0,1,0),look=looks[kind]!
 mallet.name='toy-hammer-mallet';head.name='toy-hammer-head'
 box(handle,look.pole,0,.48,0,.098,1.04,.098)
 for(const y of [.03,.13,.23])box(handle,look.band,0,y,0,.115,.045,.115)
 oval(handle,look.knob,0,-.05,0,.085)
 look.grip?.(handle);look.middle(head)
 for(const s of [-1,1])for(let i=0;i<3;i++)oval(head,look.caps[i]!,0,0,s*(.27+i*.098),.244,.244,.074)
 // An island's hammer has many one-off parts: one painted mesh each.
 batch(handle,kind>0);batch(head,kind>0)
 return {mallet,handle,head}
}
export function dizzyStars(parent:T.Object3D){
 const stars=group(parent),{star}=forms()
 stars.name='toy-hammer-dizzy-stars'
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  shape(stars,star,i%2?cream:gold,.68*Math.sin(a),i%2?.07:0,.68*Math.cos(a)).rotation.y=a
 }
 batch(stars)
 return stars
}
/** Rings of like parts: scaling one group throws the whole ring outward. */
export function pangEffects(parent:T.Object3D,kind=0){
 const {cone,ring}=forms(),look=looks[kind]!
 const puffs=group(parent),spikes=group(parent),burst=group(parent),wave=group(parent),trail=group(parent)
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9,r=.1+.03*(i%3)
  for(const [turn,out,up,k] of [[-.13,1,0,.8],[.12,.98,.01,.9],[0,1.05,.07,1]] as const)
   oval(puffs,look.puff,Math.sin(a+turn)*out,.05+up,Math.cos(a+turn)*out,r*k)
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,up=i%2?.75:.3,m=shape(spikes,cone,look.spike[i%2]!,Math.sin(a)*Math.cos(up),Math.sin(up),Math.cos(a)*Math.cos(up))
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),m.position.clone().normalize())
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+.3,turn=group(burst,Math.sin(a),i%2?.5:.2,Math.cos(a))
  turn.rotation.y=a;look.bit(turn,i)
 }
 for(const g of [puffs,spikes,burst])batch(g,kind>0)
 for(const [g,geo] of [[wave,ring],[trail,arc??=ribbon()]] as const){
  const m=new T.Mesh(geo,air(look.air));m.rotation.x=-Math.PI/2;g.add(m)
 }
 const all=[puffs,spikes,burst,wave,trail]
 return {puffs,spikes,burst,wave,trail,early:look.early,hide(){for(const g of all)g.visible=false}}
}
