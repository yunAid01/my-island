import * as T from 'three'
// A fictional game capsule, not a functional real-world trap blueprint.
const enamel=new T.MeshStandardMaterial({color:0x62b5bf,roughness:.64})
const cream=new T.MeshStandardMaterial({color:0xffefd4,roughness:.82})
const gold=new T.MeshStandardMaterial({color:0xe7b64c,roughness:.56})
const glass=new T.MeshStandardMaterial({color:0x93e8dc,transparent:true,opacity:.35,depthWrite:false,roughness:.18,side:T.DoubleSide})
const token=new T.MeshStandardMaterial({color:0xffa66b,roughness:.72})
const ripple=new T.MeshBasicMaterial({color:0xb4f3ea,transparent:true,opacity:.36,side:T.DoubleSide})
export function pondTrapModel(parent:T.Object3D){
 const root=new T.Group();root.name='fantasy-pond-collector';parent.add(root)
 function add(geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number){
  const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;root.add(mesh);return mesh
 }
 add(new T.CylinderGeometry(.66,.60,.30,24),enamel,0,.16,0)
 add(new T.CylinderGeometry(.64,.64,.075,24),cream,0,.32,0)
 add(new T.SphereGeometry(.58,24,14,0,Math.PI*2,0,Math.PI/2),glass,0,.36,0)
 add(new T.CylinderGeometry(.11,.15,.12,16),gold,0,.96,0)
 const rings=Array.from({length:2},(_,i)=>{const m=add(new T.TorusGeometry(.89+i*.25,.016,8,40),ripple,0,.02,0);m.rotation.x=-Math.PI/2;return m})
 // Magical fish-shaped tokens are UI feedback, never realistic captured bodies.
 const contents=Array.from({length:3},(_,i)=>{
  const g=new T.Group(),body=new T.Mesh(new T.SphereGeometry(.13,12,8),token),tail=new T.Mesh(new T.ConeGeometry(.11,.16,3),token)
  body.scale.set(1.3,.82,.72);tail.rotation.z=Math.PI/2;tail.position.x=-.24;g.add(body,tail)
  g.position.set((i-1)*.26,.54+(i%2)*.16,.08);root.add(g);g.visible=false;return g
 })
 const badge=add(new T.SphereGeometry(.11,12,8),gold,0,.23,.65)
 return {root,update(t:number,count:number){
  root.position.y=.035*Math.sin(t*1.8);badge.material= count>=3?gold:cream
  for(const [i,r] of rings.entries())r.scale.setScalar(1+.08*Math.sin(t*2-i))
  for(const [i,g] of contents.entries()){g.visible=i<count;g.rotation.y=.22*Math.sin(t*2+i);g.position.y=.54+(i%2)*.16+.025*Math.sin(t*3+i)}
 }}
}