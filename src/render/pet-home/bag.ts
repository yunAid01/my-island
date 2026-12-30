import * as T from 'three'
import {textured} from '../parts/material-grain.ts'
import {ball,block,both,hoop,limb,melt,sculpt,type Paint} from '../parts/soft-form.ts'
import type {PetRig} from '../pets/pet-model.ts'

// The kindergarten satchel: a yellow puppy with floppy ears, worn on the back.
// Its own origin is the middle of the side that lies against the pet.
const yellow=0xffc83d,deep=0xf0a92e,cream=0xfff4d9,ear=0xd98a4e,ink=0x4a3530,berry=0xe8606a,blush=0xffa6a0
const cloth=textured(new T.MeshStandardMaterial({name:'Nursery satchel',vertexColors:true,roughness:.8}),'cloth')
const sack=melt(.05,block(0,0,-.095,.215,.2,.085,.08),ball(0,-.06,-.12,.2,.14,.1))
const seam:Paint=(_,y)=>Math.abs(y-.075)<.012?deep:yellow
let form:T.BufferGeometry|undefined
export const satchelForm=()=>form??=sculpt([
 {form:sack,paint:seam,cell:.03},
 // The face on the flap.
 {form:ball(0,-.055,-.2,.105,.075,.05),paint:cream,cell:.022},
 {form:both(ball(.085,.018,-.186,.021,.026,.014)),paint:ink,cell:.013},
 {form:both(ball(.079,.027,-.199,.007,.007,.005)),paint:0xffffff,cell:.006},
 {form:ball(0,-.03,-.249,.03,.021,.017),paint:ink,cell:.012},
 {form:both(limb([[0,-.062,-.25],[.018,-.075,-.248],[.036,-.066,-.243]],[.006,.006,.005])),paint:0x8a5344,cell:.008},
 {form:both(ball(.142,-.045,-.178,.03,.02,.012)),paint:blush,cell:.014},
 {form:both(melt(.03,ball(.205,.12,-.1,.055,.05,.045),ball(.25,.02,-.11,.05,.095,.04,.18))),paint:ear,cell:.024},
 // A loop to hang it by, and a bell on the zip.
 {form:hoop(0,.205,-.075,.05,.014,.5,Math.PI/2),paint:berry,cell:.014},
 {form:ball(.115,.075,-.193,.024),paint:0xffe38a,cell:.013}
])
const sides=[-1,1] as const
const from=new T.Vector3(),way=new T.Vector3(),eye=new T.Raycaster()
type Point=readonly [x:number,y:number,z:number]
export type Satchel={remove:()=>void}
/** Straps are cut to the pet and to whatever it is wearing just now. */
export function wearSatchel(rig:PetRig,size=1,middle=.02):Satchel{
 const {body}=rig,arms=new Set<T.Object3D>(rig.arms),skin=body.children.filter(o=>!arms.has(o)&&o!==rig.head&&o!==rig.tail&&o.visible)
 body.updateWorldMatrix(true,true)
 // Where the coat, or the fur, lies when somebody reaches in from outside.
 function skinAt([x,y,z]:Point,[u,v,w]:Point,spare:number){
  eye.set(body.localToWorld(from.set(x+u*2.4,y+v*2.4,z+w*2.4)),way.set(-u,-v,-w).transformDirection(body.matrixWorld))
  const hit=eye.intersectObjects(skin,true).find(h=>h.object.name!=='pet-charm')
  const reach=hit?body.worldToLocal(from.copy(hit.point)).sub(way.set(x,y,z)).length():spare
  return new T.Vector3(x+u*(reach+.012),y+v*(reach+.012),z+w*(reach+.012))
 }
 const pack=new T.Group(),x=.15*size,low=middle-.1*size,spare=.3*size;pack.name='nursery-satchel'
 const straps=sides.map(s=>{
  // Over the shoulder, then back beneath the arm.
  const over=Array.from({length:9},(_,i)=>{const a=-.25+i/8*(Math.PI+.5);return skinAt([s*x,middle,0],[0,Math.sin(a),Math.cos(a)],spare)})
  const under=[2.55,2,1.57,1.1,.62].map(a=>skinAt([0,low,0],[s*Math.sin(a),0,Math.cos(a)],spare))
  const g=new T.TubeGeometry(new T.CatmullRomCurve3([...over,...under],true),44,.027*size,6,true),n=g.getAttribute('position').count,c=new T.Color(berry)
  g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n},()=>[c.r,c.g,c.b]).flat(),3))
  const m=new T.Mesh(g,cloth);m.castShadow=true;pack.add(m);return g
 })
 const bag=new T.Mesh(satchelForm(),cloth);bag.scale.setScalar(size);bag.castShadow=bag.receiveShadow=true
 // Against the flanks of the back, so a dragon's crest or a tail tucks in behind it.
 const back=Math.max(...sides.map(s=>skinAt([s*.1*size,middle+.04*size,0],[0,0,-1],spare).z))
 bag.position.set(0,middle+.04*size,back+.02*size)
 pack.add(bag);body.add(pack)
 // A short tail has no room behind the satchel.
 if(rig.tail)rig.tail.visible=false
 return {remove(){if(rig.tail)rig.tail.visible=true;pack.removeFromParent();for(const g of straps)g.dispose()}}
}
/** The same bag waiting on its hook. */
export function hungSatchel(){const m=new T.Mesh(satchelForm(),cloth);m.name='hung-satchel';m.castShadow=m.receiveShadow=true;return m}
