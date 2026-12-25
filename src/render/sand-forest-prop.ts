import * as T from 'three'
import type {FolkFace} from './island-folk-faces.ts'
const bark=0x7a5538
const wood=new T.MeshStandardMaterial({color:bark,roughness:.8})
// Things they never put down: a butterfly net, a leaf-tipped staff, a book.
export function sandForestProp(face:FolkFace,body:T.Group,hand:T.Group){
 const prop=new T.Group()
 const add=(geometry:T.BufferGeometry,material:T.Material,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;prop.add(m);return m
 }
 if(face==='wistful'){
  prop.name='folk-net'
  add(new T.CylinderGeometry(.021,.024,1.35,8),wood,0,.12,0)
  const hoop=add(new T.TorusGeometry(.2,.018,7,22),wood,0,.99,0);hoop.rotation.y=.3
  const web=new T.MeshStandardMaterial({color:0xf5f1e2,roughness:.95,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false})
  const bag=add(new T.ConeGeometry(.195,.42,16,4,true),web,0,.99,-.2);bag.rotation.x=-Math.PI/2
  bag.castShadow=false
  prop.position.set(-.05,-.08,.08);prop.rotation.set(.1,.25,1.02);prop.scale.setScalar(.82);hand.add(prop)
 }else if(face==='warden'){
  prop.name='folk-staff'
  add(new T.CylinderGeometry(.024,.03,2.1,9),wood,0,.35,0)
  const green=new T.MeshStandardMaterial({color:0x57b566,roughness:.55})
  add(new T.OctahedronGeometry(.13),green,0,1.55,0).scale.set(.9,1.55,.55)
  for(const s of [-1,1]){const l=add(new T.SphereGeometry(.09,10,8),green,s*.09,1.33,0);l.scale.set(1,.45,.3);l.rotation.z=s*.6}
  prop.position.set(-.05,0,.07);hand.add(prop)
 }else if(face==='reader'){
  prop.name='folk-book'
  const cover=new T.MeshStandardMaterial({color:0x8a4b3c,roughness:.7}),paper=new T.MeshStandardMaterial({color:0xfff6df,roughness:.9})
  for(const s of [-1,1]){
   const c=add(new T.BoxGeometry(.25,.32,.025),cover,s*.12,0,0),p=add(new T.BoxGeometry(.225,.285,.03),paper,s*.115,.004,-.02)
   c.rotation.y=p.rotation.y=s*.32
  }
  // The cloak hides the arms, so the hands hold on to the covers.
  const palm=new T.MeshStandardMaterial({color:0xffe6c7,roughness:.9})
  for(const s of [-1,1]){const h=add(new T.SphereGeometry(.085,14,10),palm,s*.25,-.05,.05);h.scale.set(1,1.05,.95);add(new T.SphereGeometry(.04,10,8),palm,s*.205,.0,.0)}
  prop.position.set(0,.6,.49);prop.rotation.x=.42;body.add(prop)
 }else return undefined
 return prop
}
