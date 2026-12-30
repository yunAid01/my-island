import * as T from 'three'
import {ground} from '../../../world/travel/journey.ts'
import {span,rise} from '../../../world/harbor/harbor.ts'
import {foreman,officeSite,officeYard} from '../../../world/build/office.ts'
import {animalFigure,sculptAhead} from '../../people/animal-crew.ts'
import {contactShade} from '../../sky/daylight.ts'
import {railJoiner} from '../../island-rail/parts.ts'
import {group} from '../../pets/toys.ts'
import {helmet,jibModel,loadModel,officeModel,yardModel} from './model.ts'

const turnTo=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
// 꾸익 건설 on its street: the hall, the crane at work and the foreman outside.
export function constructionOffice(home:T.Object3D){
 const root=group(home as T.Group);root.name='build-office';root.scale.set(1/span,1/rise,1/span)
 const level=(s:{x:number,z:number,w:number,d:number})=>Math.max(...[-1,0,1].flatMap(a=>[-1,0,1].map(b=>ground('home',0,s.x+a*s.w,s.z+b*s.d)??0)))
 const jib=new T.Group(),load=new T.Group();jib.position.set(-.9,7.6,-.9);load.position.set(3.1,.9,0);jib.add(load)
 // One piece a frame, so the street never stops for it.
 const steps:(()=>unknown)[]=[
  ()=>{const o=officeModel();o.position.set(officeSite.x,level(officeSite),officeSite.z);root.add(o)},
  ()=>{const o=yardModel();o.position.set(officeYard.x,level(officeYard),officeYard.z);o.add(jib);root.add(o)},
  ()=>{jib.add(jibModel());load.add(loadModel())}
 ]
 let keeper:ReturnType<typeof animalFigure>|undefined,anchor:T.Group|undefined,last=0
 function hire(){
  if(!sculptAhead('beaver'))return
  const y=ground('home',0,foreman.x,foreman.z)??0,k=railJoiner(991)
  anchor=group(root,foreman.x,y,foreman.z);keeper=animalFigure(anchor,'beaver');contactShade(keeper.model,1.2)();keeper.model.rotation.y=foreman.yaw
  helmet(k,0,.2,-.02,.44);keeper.head.add(k.bake('foreman-hat'))
 }
 return (t:number,p:{x:number,z:number})=>{
  const next=steps.shift();if(next){next();return}
  const dt=Math.min(.1,Math.max(0,t-last)),far=Math.hypot(p.x-officeSite.x,p.z-officeSite.z);last=t
  if(far>75)return
  // The jib swings back and forth over its own yard; the load trails behind it.
  const pace=.16;jib.rotation.y=-.9+1.5*Math.sin(t*pace);load.rotation.z=.03*Math.sin(t*1.7);load.rotation.x=-.05*Math.cos(t*pace)+.02*Math.sin(t*2.1);load.rotation.y=.25*Math.sin(t*.4)
  if(anchor)anchor.visible=far<42
  if(far>=42)return
  if(!keeper){hire();return}
  const near=Math.hypot(p.x-foreman.x,p.z-foreman.z)<4.5,{model,head,arms,eyes}=keeper,face=near?Math.atan2(p.x-foreman.x,p.z-foreman.z):foreman.yaw+.35*Math.sin(t*.35)
  model.rotation.y+=turnTo(model.rotation.y,face)*(1-Math.exp(-dt*6))
  model.scale.y=1+.012*Math.sin(t*2.3);head.rotation.z=.04*Math.sin(t*1.1);head.rotation.x=near?-.12:.05*Math.sin(t*.7)
  eyes.scale.y=t%4.1<.13?.12:1
  arms[1]!.rotation.z=near?1.9+.35*Math.sin(t*7):.16+.04*Math.sin(t*2.3);arms[0]!.rotation.z=-.16-.04*Math.sin(t*2.3)
 }
}
