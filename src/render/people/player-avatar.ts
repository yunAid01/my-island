import * as T from 'three'
import {isDrawn,validAvatar,type Avatar,type FriendAvatar} from '../../world/wardrobe/avatar.ts'
import {drawnHere,drawnLook,drawnReady} from '../avatar/arrive.ts'
import {mainLook,mainRole} from '../../world/residents/roster/neighbors.ts'
import {portraitParts} from '../residents/visual/neighbor-model.ts'
import {islandStorage,seatRole} from '../online/island-storage.ts'
import {characterSeat,ownPortrait} from '../../world/homes/house-lots.ts'
import {plushCharacter} from './idle-life.ts'
import {batch,box} from '../pets/toys.ts'
import {readLook} from '../../world/wardrobe/hair.ts'
import {hatOff,wearHair} from './hair-cut.ts'
import {tailored} from '../wardrobe/tailoring.ts'
import {softClothes} from '../parts/soft-body.ts'
import {releaseHatLayers,syncHatLayers} from '../avatar/hat-layers.ts'
import {seoyoungCrown,seoyoungDress} from '../residents/visual/seoyoung.ts'
import {fitHomeBody,fitPortrait} from '../residents/visual/home-proportions.ts'
import {portraitLimbs,portraitHands} from '../avatar/portrait-limbs.ts'

export function avatarChoices(){
 const keys:(Avatar|undefined)[]=[]
 const playable=(seat:number,key:unknown)=>validAvatar(key)&&(mainRole(key)??-2)!==characterSeat(seatRole(seat))?key:undefined
 for(const i of [0,1])try{
  const saved=islandStorage.getItem('kkuik.avatar.v1.'+i)
  keys[i]=playable(i,saved)
 }catch{}
 return {
  get:(seat:number)=>keys[seat]??ownPortrait(seatRole(seat)),
  choose(seat:number,key:string){
   keys[seat]=playable(seat,key)
   try{islandStorage.setItem('kkuik.avatar.v1.'+seat,keys[seat]??'default');return true}
   catch{return false}
  }
 }
}
function model(key:FriendAvatar){
 const spec={...mainLook(key),prop:'avatar-'+key}
 const head=new T.Group(),shirt=new T.Group()
 head.name='play-'+key
 shirt.name='play-shirt-'+key
 const {face,hair,open,blink,speech}=portraitParts(head,spec)
 if(key==='seoyoung'){
  fitPortrait(head,face);head.position.y=0
  seoyoungCrown(head).position.z=.065
  seoyoungDress(shirt,spec.top);fitHomeBody(shirt)
 }else{
 head.scale.set(1.065,1.045,1.05)
 const dress=key==='hyoseon'
 tailored(shirt,'shirt',spec.top,0,dress?.57:.61,0,.882,dress?.75:.612,.673)
 tailored(shirt,'brim',dress?0xe44519:0xffedc0,0,dress?.483:.361,0,.903,.09,.696)
 box(shirt,0xfff9d8,0,.656,.319,.244,.399,.059)
 for(const side of [-1,1])box(shirt,dress?0x86be9b:0x49322a,.13*side,.734,.363,.139,.27,.06).rotation.z=-side*.52
 softClothes(...shirt.children);batch(shirt)
 }
 return {head,shirt,key,color:spec.top,pose(t:number,wave:boolean,lag:number){
  face.material=wave?speech:t%4.15<.124?blink:open
  if(hair.morphTargetInfluences)hair.morphTargetInfluences[0]=lag+.11*Math.sin(2.6*t)
 }}
}
type Look=Omit<ReturnType<typeof model>,'key'>&{key:Avatar}
const active=new WeakMap<T.Object3D,Look>()
const originals=new Set(['portrait-knot','part','bangs','ear','face','guest-headwear'])
const closet=new WeakMap<T.Object3D,Map<Avatar,Look>>()
const waiting=new WeakMap<T.Object3D,string|undefined>()
const previousLook=new WeakMap<T.Object3D,string|undefined>()
// A look is a character, with or without a cut from the barber ('hyerin/bob-mint').
export function applyAvatar(root:T.Group,look?:string){
 if(previousLook.get(root)!==look){releaseHatLayers(root);previousLook.set(root,look)}
 const {avatar,hair}=readLook(look),key=validAvatar(avatar)?avatar:undefined
 if(key&&isDrawn(key)&&!drawnHere()){
  if(waiting.get(root)!==look){waiting.set(root,look);void drawnReady.then(()=>{if(drawnHere()&&waiting.get(root)===look)applyAvatar(root,look)})}
  wearAvatar(root);wearHair(root,undefined,undefined,undefined);return
 }
 waiting.delete(root);wearAvatar(root,key);wearHair(root,look,key,hair)
}
function wearAvatar(root:T.Group,next?:Avatar){
 const old=active.get(root)
 if(old?.key===next)return
 releaseHatLayers(root)
 old?.head.removeFromParent()
 old?.shirt.removeFromParent()
 active.delete(root)
 const head=root.getObjectByName('portrait-head')!,body=root.getObjectByName('portrait-body')!
 for(const part of head.children)if(originals.has(part.name))part.visible=!next
 if(!next)return
 let choices=closet.get(root)
 if(!choices){choices=new Map();closet.set(root,choices)}
 let look=choices.get(next)
 if(!look){
  look=isDrawn(next)?drawnLook(next):model(next);choices.set(next,look)
  // The same soft rim and shining hair as the two hosts.
  plushCharacter(look.head);plushCharacter(look.shirt)
 }
 active.set(root,look)
 head.add(look.head)
 body.add(look.shirt)
}
// Heads and clothes of those who may come by, one at a time while nothing else
// is going on, so that nobody's arrival holds up a frame.
export function expectFriends(roots:readonly T.Group[]){
 if(typeof document==='undefined')return
 const next=(slot:number)=>{
  const root=roots[slot],key=ownPortrait(slot)
  if(!root)return
  if(key&&!root.visible){wearAvatar(root,key);wearAvatar(root)}
  later(slot+1)
 }
 const later=(slot:number)=>setTimeout(()=>{if('requestIdleCallback' in window)requestIdleCallback(()=>next(slot),{timeout:3000});else next(slot)},700)
 void drawnReady.then(()=>{if(drawnHere())later(0)})
}
export function poseAvatar(root:T.Group,head:T.Group,t:number,wave:boolean,lag:number,covered:boolean){
 const current=active.get(root)
 portraitHands(root,current?.key)
 portraitLimbs(root,covered?undefined:current?.key)
 if(!current){hatOff(head);return}
 const guest=head.children.find(part=>part.name==='guest-headwear')
 if(guest)guest.visible=false
 const hats=head.children.filter(p=>(p.name==='boutique-hat'||p.name==='travel-hat')&&p.visible)
 syncHatLayers(root,current.head,hats.length>0,hats.some(p=>p.userData.coversEars))
 current.shirt.visible=!covered
 current.pose(t,wave,lag)
 return current.color
}
