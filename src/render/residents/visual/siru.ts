import * as T from 'three'
import {textured} from '../../parts/material-grain.ts'
import {shopLook,type WornLook} from '../../../world/pets/pet-looks.ts'
import {contactShade} from '../../sky/daylight.ts'
import {suiting,type PetRig} from '../../pets/pet-model.ts'
import {sculpt} from '../../parts/soft-form.ts'
import {group} from '../../pets/toys.ts'
import {siruForms} from './siru-form.ts'
import {vest} from './siru-vest.ts'

const {sin,cos}=Math,sides=[-1,1] as const
const fur=textured(new T.MeshStandardMaterial({name:'Siru fur',vertexColors:true,roughness:.93}),'fur')
const quilt=textured(new T.MeshStandardMaterial({name:'Siru quilt',vertexColors:true,side:T.DoubleSide,roughness:.87}),'cloth')
const gloss=new T.MeshStandardMaterial({name:'Siru eyes',vertexColors:true,roughness:.22})
// Every 시루 on the island and indoors shares one sculpt.
const tailor=()=>({head:sculpt(siruForms.head()),eyes:sculpt(siruForms.eyes()),body:sculpt(siruForms.body()),arms:sides.map(s=>sculpt(siruForms.arm(s))),
 foot:sculpt(siruForms.foot()),tail:sculpt(siruForms.tail()),vest:vest()})
let kit:ReturnType<typeof tailor>|undefined,tuckedHead:T.BufferGeometry|undefined

export function siruModel(parent:T.Object3D){
 const parts=kit??=tailor()
 const root=group(parent),body=group(root)
 root.name='siru-companion'
 root.userData.petName='시루'
 contactShade(root,1.5)()
 function piece(on:T.Group,form:T.BufferGeometry,material:T.Material,name:string,x=0,y=0,z=0){
  const m=new T.Mesh(form,material)
  m.name=name
  m.position.set(x,y,z)
  m.castShadow=m.receiveShadow=true
  on.add(m)
  return m
 }
 piece(body,parts.body,fur,'siru-belly')
 const own=piece(body,parts.vest,quilt,'floral-quilt')
 const face=group(body,0,1.07,.03)
 const portrait=piece(face,parts.head,fur,'siru-face')
 const eyes=piece(face,parts.eyes,gloss,'siru-eyes',0,.035,.012)
 const tail=group(body,0,.44,-.33)
 piece(tail,parts.tail,fur,'siru-plume')
 const legs=sides.map((side,i)=>{
  const arm=group(body,side*.315,.7,.05)
  piece(arm,parts.arms[i]!,fur,'siru-sleeve')
  const foot=piece(root,parts.foot,fur,'siru-'+(side<0?'left':'right'),side*.185,0,.05)
  return {arm,foot,side}
 })
 // Anything bought for the other pets fits him too; his own quilt waits meanwhile.
 const rig:PetRig={head:face,body,arms:legs.map(l=>l.arm),coverEars:covered=>{portrait.geometry=covered?(tuckedHead??=sculpt(siruForms.head(true))):parts.head}},suit=suiting(rig,'siru',()=>{own.visible=!suit.worn()})
 const dress=(look:WornLook)=>suit.ask(shopLook(look))
 function tick(t:number,speed:number,excited=false){
  const beat=sin(t*9.3),stride=beat*speed,joy=excited?1:0
  const bow=joy*.079*sin(t*4.15)
  body.position.y=.008*sin(t*2.7)+.031*Math.abs(stride)+.012*joy
  body.rotation.set(.026*speed+bow*.45,.089*stride,.052*stride)
  // He breathes with his whole tummy.
  const breath=.011*sin(t*2.7);body.scale.set(1+breath,1-breath*.6,1+breath)
  face.rotation.set(-.1+.044*sin(3.25*t)+bow,.16*sin(t*1.84),.073*sin(t*2.06)+bow)
  eyes.scale.y=1-.91*Math.max(0,cos(t*1.72+1.14))**158
  tail.children[0]!.rotation.set(.071*sin(t*4),.3*sin(t*7.01+joy),-.12-.2*sin(t*7))
  for(const {arm,foot,side} of legs){
   const phase=side*stride
   arm.rotation.set(-.23+.62*phase-joy*.42,0,side*(.25+.052*sin(t*3.86)+joy*(.463+.283*beat)))
   foot.position.z=.05+.138*phase
   foot.position.y=.097*speed*Math.max(0,side*cos(t*9.3))
   foot.rotation.x=-.29*phase
  }
  suit.tick(t)
 }
 tick(0,0)
 return {root,tick,dress,rig}
}
