import * as T from 'three'
import type {DrawnAvatar} from '../../world/avatar.ts'
import type {Region} from '../../world/terrain.ts'
import {sister} from '../../world/residents/sister/day.ts'
import {folkFor,islandFolk} from '../island-folk.ts'
import {faceMaterial} from '../folk-materials.ts'
import {familyModel,people} from '../residents/family/people.ts'
import {clubFace,clubModel,members} from '../residents/club/model.ts'
import {familyFace} from '../residents/family/ink.ts'
import {sisterFace} from '../residents/sister/ink.ts'
import {sisterModel} from '../residents/sister/model.ts'
import {hairPart} from '../neighbor-model.ts'

// Everyone 예진 drew, as a face and clothes the player can put on. The person is
// modelled exactly as they stand in their village; then only the head and what
// they wear move over, so walking, tools and seats stay the player's own.
type Faces={open:T.Material,shut:T.Material,talk:T.Material}
type Person={head:T.Object3D,body:T.Object3D,face:T.Mesh,faces:Faces,color:number,hair?:T.Mesh}
const clerks={park:'produce',seo:'orchard',jjun:'fish'} as const
const mesh=(o:T.Object3D|undefined)=>o as T.Mesh
function person(key:DrawnAvatar):Person{
 const stage=new T.Group()
 if(key==='jinju'){
  const m=sisterModel(stage,sister)
  return {head:m.head,body:m.body,face:mesh(m.head.getObjectByName('sister-face')),hair:mesh(m.head.getObjectByName('sister-hair')),
   faces:{open:sisterFace('calm'),shut:sisterFace('blink'),talk:sisterFace('speech')},color:m.sleeve}
 }
 if(key==='taeyoung'||key==='beomjin'||key==='seoyeon'){
  const m=clubModel(stage,key)
  return {head:m.head,body:m.body,face:mesh(m.head.getObjectByName('club-face')),faces:clubFace(key),color:members[key].build.sleeve??members[key].build.top}
 }
 let faces:Faces,color:number
 if(key==='park'||key==='seo'||key==='jjun'){
  const id=clerks[key]
  familyModel(stage,id,false);faces=familyFace(id);color=people[id].build.top
 }else{
  const [id,n]=key.split('-') as [Region,string],spec=folkFor(id,Number(n))!
  islandFolk(stage,id,Number(n))
  const at=(shut:boolean,talk:boolean)=>faceMaterial(spec.face,shut,talk)
  faces={open:at(false,false),shut:at(true,false),talk:at(false,true)};color=spec.sleeve??spec.top
 }
 const face=mesh(stage.getObjectByName('folk-face')),head=face.parent!
 return {head,body:head.parent!,face,faces,color}
}
export function drawnLook(key:DrawnAvatar){
 const {head:skull,body,face,faces,color,hair}=person(key),head=new T.Group(),shirt=new T.Group()
 head.name='play-'+key;shirt.name='play-shirt-'+key
 // The clothes are everything pressed straight onto the body; arms, legs and
 // whatever the hands were holding are groups and stay behind.
 for(const part of [...body.children])if(part instanceof T.Mesh&&part.name!=='sister-twinkle')shirt.add(part)
 if(!['jinju','taeyoung','beomjin','seoyeon','park','seo','jjun'].includes(key))shirt.scale.set(1.42,1,1.36)
 skull.position.y-=1.45
 skull.rotation.set(0,0,0)
 head.add(skull);head.scale.setScalar(1.05)
 // The snow resident has a removable fur hood. A short underlay with ears
 // appears only under a purchased/travel hat; the authored hood is restored.
 if(key==='ice-2'){
  const underlay=new T.Group();underlay.name='avatar-hood-underlay';underlay.visible=false;skull.add(underlay)
  hairPart(underlay,{hair:'short',hairColor:0x5d4937,prop:'avatar-ice-2',top:color})
 }
 return {head,shirt,key,color,pose(t:number,wave:boolean,lag:number){
  face.material=wave?faces.talk:t%4.15<.124?faces.shut:faces.open
  if(hair?.morphTargetInfluences)hair.morphTargetInfluences[0]=lag+.11*Math.sin(2.6*t)
 }}
}
