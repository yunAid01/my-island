import * as T from 'three'
import type {DanceStep} from '../../../world/quests/dance.ts'
import {group} from '../toys.ts'
import {petNames} from '../../../world/pets/pet-looks.ts'
import type {Newcomer} from './shapes.ts'
import {gait} from './gait.ts'

// The shapes arrive when the first of the three is about to be seen. Until then
// a pet is a set of joints, which already walks, sits and wears clothes.
type Workshop=typeof import('./flesh.ts')
let workshop:Workshop|undefined,asked:Promise<Workshop>|undefined
export const newcomersReady=()=>asked??=import('./flesh.ts').then(m=>workshop=m).catch((e:unknown)=>{asked=undefined;throw e})
export const newcomersHere=()=>!!workshop

let paints:{fur:T.Material,gloss:T.Material}|undefined
const palette=()=>paints??={
 fur:new T.MeshStandardMaterial({name:'Newcomer plush',vertexColors:true,roughness:.95}),
 gloss:new T.MeshStandardMaterial({name:'Newcomer eyes',vertexColors:true,roughness:.25})
}

export function newcomerModel(scene:T.Object3D,id:Newcomer,changed:(root:T.Object3D)=>void){
 const root=group(scene),stage=group(root),body=group(stage,0,.355),head=group(body,0,.46,.03),tail=group(body,0,-.06,-.3)
 root.name=id;stage.name='pet-step';root.userData.petName=petNames[id];root.scale.setScalar(.93)
 const arms=[-1,1].map(s=>{const arm=group(body,s*(id==='nyang'?.31:.37),.135,.045);arm.name=s<0?'left-arm':'right-arm';return arm})
 const feet=[-1,1].map(s=>{const foot=group(stage,s*.088,.103,.05);foot.name=s<0?'left':'right';return foot})
 let face:T.Mesh|undefined,eyes:T.Mesh|undefined,covered=false,wanted=false
 function grow(){
  if(face||!workshop)return
  const parts=workshop.flesh(id),{fur,gloss}=palette()
  const piece=(on:T.Object3D,form:T.BufferGeometry,name:string,material=fur)=>{const m=new T.Mesh(form,material);m.name=name;m.castShadow=m.receiveShadow=true;on.add(m);return m}
  face=piece(head,covered?workshop.tuckedHead(id):parts.head,'portrait')
  if(parts.eyes){eyes=piece(head,parts.eyes,'newcomer-eyes',gloss);eyes.position.y=parts.eyeY}
  piece(body,parts.body,'newcomer-belly');piece(tail,parts.tail,'newcomer-tail')
  for(const arm of arms)piece(arm,parts.arm,'newcomer-arm')
  for(const foot of feet)piece(foot,parts.foot,'newcomer-foot')
  changed(root)
 }
 /** Somebody is about to look: fetch the shapes, once. */
 function want(){
  if(face)return
  if(workshop){grow();return}
  if(!wanted){wanted=true;void newcomersReady().then(grow,()=>{wanted=false})}
 }
 const walk=gait(id,{root,stage,body,head,tail,arms,feet})
 function move(t:number,distance:number,dt:number,dance?:DanceStep){
  if(root.visible)want()
  walk(t,distance,dt,dance)
  if(eyes)eyes.scale.y=(t+1)%3.6<.13?.1:1
 }
 walk(0,0,0);grow()
 return {root,move,dress:()=>{},rig:{head,body,arms,tail,coverEars(on:boolean){
  covered=on
  if(face&&workshop)face.geometry=on?workshop.tuckedHead(id):workshop.flesh(id).head
 }}}
}
