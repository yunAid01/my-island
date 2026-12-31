import * as T from 'three'
import {sculpture} from '../../residents/visual/neighbor-model.ts'
import type {Toy} from '../../../world/harbor/guide-cat/pose.ts'

// Small things the harbour cats play with; each is built the first time it is needed.
function bubble(){
 const mesh=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshStandardMaterial({color:0x9fdcff,roughness:.12,transparent:true,opacity:.62,depthWrite:false}))
 const glint=new T.Mesh(new T.SphereGeometry(.17,8,6),new T.MeshBasicMaterial({color:0xffffff}))
 glint.position.set(-.38,.5,.72);mesh.add(glint)
 return {root:mesh,play(){}}
}
function tuft(){
 const s=sculpture()
 for(const [x,y,r] of [[0,0,.15],[-.15,-.03,.1],[.16,-.02,.11],[.05,.09,.1]] as const)s.bead(0xffffff,x,y,0,r,r*.82,r*.9)
 const root=new T.Group();s.mesh(root,'guide-cat-tuft')
 return {root,play(t:number){root.rotation.z=.12*Math.sin(t*1.7)}}
}
function butterfly(){
 const root=new T.Group(),body=sculpture()
 body.bead(0x4a3a33,0,0,0,.014,.016,.06)
 body.mesh(root,'guide-cat-butterfly')
 const wings=[-1,1].map(side=>{
  const wing=sculpture()
  // Thin petals lying flat, hinged on the body.
  wing.bead(0x4fa8e8,side*.075,0,.028,.075,.006,.055);wing.bead(0x9ad4f7,side*.055,.002,-.045,.055,.006,.045)
  const hinge=new T.Group();root.add(hinge);wing.mesh(hinge,'guide-cat-wing')
  return {hinge,side}
 })
 return {root,play(t:number,speed:number){
  const beat=.75+.6*Math.sin(t*(4+20*speed))
  for(const w of wings)w.hinge.rotation.z=w.side*beat
 }}
}
function acorn(){
 const root=new T.Group(),s=sculpture()
 // Lies on its side, so it rolls across in front of the paws.
 s.rings(0xc98a45,[[-.085,.008,.008],[-.06,.045,.045],[-.01,.07,.07],[.03,.072,.072]],14)
 s.rings(0x7a4f2c,[[.022,.08,.08],[.05,.075,.075],[.078,.045,.045],[.09,.012,.012]],14)
 s.rings(0x5f3d22,[[.085,.012,.012],[.12,.01,.01]],8)
 const nut=new T.Group();nut.rotation.x=Math.PI/2;s.mesh(nut,'guide-cat-acorn')
 root.add(nut)
 return {root,play(){root.rotation.z=-root.position.x/.08}}
}
const makers={bubble,tuft,butterfly,acorn} as const satisfies Record<Toy,()=>{root:T.Object3D,play:(t:number,speed:number)=>void}>
export function toyBox(parent:T.Object3D){
 const made=new Map<Toy,ReturnType<typeof makers[Toy]>>(),was=new T.Vector3()
 return (toy:{kind:Toy|undefined,x:number,y:number,z:number,size:number},t:number)=>{
  for(const [kind,m] of made)m.root.visible=kind===toy.kind&&toy.size>.01
  if(!toy.kind||toy.size<=.01)return
  let m=made.get(toy.kind)
  if(!m){m=makers[toy.kind]();m.root.name='guide-cat-toy-'+toy.kind;made.set(toy.kind,m);parent.add(m.root)}
  was.copy(m.root.position)
  m.root.position.set(toy.x,toy.y,toy.z);m.root.scale.setScalar(toy.size)
  m.play(t,Math.min(1,was.distanceTo(m.root.position)*80))
 }
}
