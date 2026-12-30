import * as T from 'three'
import type {Toy} from '../../world/pet-commands/data.ts'
import {contactShade} from '../sky/daylight.ts'

const dye=(color:number)=>new T.MeshStandardMaterial({color,roughness:.6})
function ball(){
 const g=new T.Group(),band=new T.Mesh(new T.TorusGeometry(.163,.022,8,28),dye(0xfff6df))
 g.add(new T.Mesh(new T.SphereGeometry(.17,22,16),dye(0xf0604d)),band)
 return g
}
function disc(){
 // One turned profile: a shallow dome with a rounded, rolled rim.
 const p=[[0,.045],[.17,.043],[.25,.032],[.3,.008],[.305,-.022],[.285,-.04],[.27,-.02],[.24,.008],[0,.018]].map(([x,y])=>new T.Vector2(x,y))
 const g=new T.Group(),plate=new T.Mesh(new T.LatheGeometry(p,32),dye(0x37a9dc)),ring=new T.Mesh(new T.TorusGeometry(.15,.013,6,28),dye(0xffd75a))
 ;(plate.material as T.MeshStandardMaterial).side=T.DoubleSide
 // A dot off the centre shows that it spins.
 const dot=new T.Mesh(new T.CylinderGeometry(.034,.034,.014,14),dye(0xfff6df))
 ring.rotation.x=Math.PI/2;ring.position.y=.044;dot.position.set(.09,.046,0)
 g.add(plate,ring,dot)
 return g
}
/** The toy and its own spot of shade, which stays on the ground below. */
export function toyForm(scene:T.Object3D,kind:Toy){
 const toy=kind==='ball'?ball():disc(),below=new T.Group(),shade=contactShade(below,kind==='ball'?.42:.7)
 toy.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})
 toy.name='pet-toy-'+kind
 scene.add(toy,below)
 return {toy,show(on:boolean,ground=0){
  toy.visible=below.visible=on
  if(on){below.position.set(toy.position.x,ground,toy.position.z);shade(Math.max(0,toy.position.y-ground)*1.5)}
 }}
}
