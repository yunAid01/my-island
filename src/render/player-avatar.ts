import * as T from 'three'
import {type Avatar,validAvatar} from '../world/avatar.ts'
import {type Neighbor,residents} from '../world/neighbors.ts'
import {portraitParts} from './neighbor-model.ts'
import {puppy} from './neighbor-props.ts'
import {islandStorage} from './island-storage.ts'
import {group,batch,box,oval} from './toys.ts'
import {tailored} from './tailoring.ts'

const specs:Record<Avatar,Neighbor>={
 subin:{...residents[1]![0]!,id:'hyoseon',hair:'braid',hairColor:0x734f35,top:0xc1ec94,prop:'avatar-subin'},
 kyungmin:{...residents[0]![0]!,id:'hyerin',hair:'bangs',hairColor:0x201b1b,top:0x9cf892,prop:'avatar-kyungmin'},
 seoyoung:{...residents[2]![0]!,id:'park-pup',hair:'long',hairColor:0x332415,top:0x221f25,prop:'avatar-seoyoung'},
 hyoseon:{...residents[3]![2]!,hairColor:0x3d291d,prop:'avatar-hyoseon'},
 hyerin:{...residents[4]![1]!,prop:'avatar-hyerin'}
}
export function avatarChoices(){
 const keys:(Avatar|undefined)[]=[]
 for(const i of [0,1])try{
  const saved=islandStorage.getItem('kkuik.avatar.v1.'+i)
  if(validAvatar(saved))keys[i]=saved
 }catch{}
 return {
  get:(seat:number)=>keys[seat],
  choose(seat:number,key:string){
   keys[seat]=validAvatar(key)?key:undefined
   try{islandStorage.setItem('kkuik.avatar.v1.'+seat,keys[seat]??'default');return true}
   catch{return false}
  }
 }
}
function model(key:Avatar){
 const spec=specs[key]
 const head=new T.Group(),shirt=new T.Group()
 head.name='play-'+key
 shirt.name='play-shirt-'+key
 const {face,hair,open,blink,speech}=portraitParts(head,spec)
 head.scale.set(1.065,1.045,1.05)
 const sleep=group(head)
 if(key==='seoyoung'){
  sleep.name='accessory-puppy'
  puppy(sleep)
  for(const x of [-.124,.123])oval(sleep,0xfffcf3,x+.062,.607,.097,.056,.061,.092)
  oval(sleep,0xfffcf3,.275,.71,-.03,.108,.026,.036).rotation.z=.57
  batch(sleep)
 }
 const dress=key==='hyoseon'
 tailored(shirt,'shirt',spec.top,0,dress?.57:.61,0,.882,dress?.75:.612,.673)
 tailored(shirt,'brim',dress?0xe44519:key==='seoyoung'?0x7f88e5:0xffedc0,0,dress?.483:.361,0,.903,.09,.696)
 if(key==='subin'){
  for(const side of [-1,1])box(shirt,0xffcf61,.18*side,.69,.3,.064,.347,.058).rotation.z=-side*.21
  box(shirt,0xffcf61,0,.492,.343,.495,.277,.07)
  oval(shirt,0xfffaee,0,.524,.391,.128,.098,.041)
  for(const side of [-1,1])oval(shirt,0x37251a,.052*side,.532,.431,.013,.019,.01)
 }else if(dress||key==='hyerin'){
  box(shirt,0xfff9d8,0,.656,.319,.244,.399,.059)
  for(const side of [-1,1])box(shirt,dress?0x86be9b:0x49322a,.13*side,.734,.363,.139,.27,.06).rotation.z=-side*.52
 }else if(key==='kyungmin'){
  tailored(shirt,'brim',0xfffbe4,0,.87,0,.562,.115,.52)
  for(let i=0;i<3;i++)oval(shirt,0x356e4f,0,.75-.115*i,.343,.025,.025,.013)
 }else{
  for(const s of [-1,1])box(shirt,0x909be2,.058*s,.317,.36,.106,.147,.047).rotation.z=.5*s
 }
 batch(shirt)
 return {head,shirt,key,color:spec.top,pose(t:number,wave:boolean,lag:number,covered:boolean){
  face.material=wave?speech:t%4.15<.124?blink:open
  if(hair.morphTargetInfluences)hair.morphTargetInfluences[0]=lag+.11*Math.sin(2.6*t)
  sleep.visible=!covered
  sleep.rotation.z=.033*Math.sin(2.1*t)
 }}
}
type Look=ReturnType<typeof model>
const active=new WeakMap<T.Object3D,Look>()
const originals=new Set(['portrait-knot','part','bangs','ear','face','guest-headwear'])
const closet=new WeakMap<T.Object3D,Map<Avatar,Look>>()
export function applyAvatar(root:T.Group,key?:string){
 const next=validAvatar(key)?key:undefined,old=active.get(root)
 if(old?.key===next)return
 old?.head.removeFromParent()
 old?.shirt.removeFromParent()
 active.delete(root)
 const head=root.getObjectByName('portrait-head')!,body=root.getObjectByName('portrait-body')!
 for(const part of head.children)if(originals.has(part.name))part.visible=!next
 if(!next)return
 let choices=closet.get(root)
 if(!choices){choices=new Map();closet.set(root,choices)}
 let look=choices.get(next)
 if(!look){look=model(next);choices.set(next,look)}
 active.set(root,look)
 head.add(look.head)
 body.add(look.shirt)
}
export function poseAvatar(root:T.Group,head:T.Group,t:number,wave:boolean,lag:number,covered:boolean){
 const current=active.get(root)
 if(!current)return
 const guest=head.children.find(part=>part.name==='guest-headwear')
 if(guest)guest.visible=false
 current.shirt.visible=!covered
 current.pose(t,wave,lag,covered)
 return current.color
}
