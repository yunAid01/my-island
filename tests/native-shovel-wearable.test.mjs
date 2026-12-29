import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {nativeToolEffects} from '../src/world/gear-dungeon/native-tools.ts'
import {nativeEquippedSpecialty} from '../src/app/local-specialty.ts'
import {specialty} from '../src/world/gear-dungeon/specialty-craft.ts'
import {friend} from '../src/render/friends.ts'
import {dressPlayer} from '../src/render/player-clothes.ts'
import {outfit} from '../src/render/outfit.ts'
import {fitWearable,wearableBadge,syncNativeWearable} from '../src/render/gear-dungeon/native-wearable.ts'
const c=(island,kind,tier=10)=>({island,kind,tier}),x=(region,weather='clear',hour=12)=>({region,weather,hour})
test('bounded native shovel speed applies only when equipped and no movement multiplier is produced',()=>{
 const base=nativeToolEffects(undefined,x('home')),p=nativeToolEffects(c('squirrel','shovel'),x('squirrel')),abroad=nativeToolEffects(c('squirrel','shovel'),x('home'))
 assert.equal(base.shovelTime,1);assert(p.shovelTime>.85&&p.shovelTime<abroad.shovelTime&&abroad.shovelTime<1)
 assert.equal(nativeToolEffects(c('squirrel','axe'),x('squirrel')).shovelTime,1)
 assert.equal(base.walkGlow,0);assert(nativeToolEffects(c('squirrel','clothes'),x('squirrel')).walkGlow>0)
 assert(!Object.hasOwn(p,'walkSpeed'))
})
test('native actual garment meshes fit the themed badge flush without moving or replacing the character',()=>{
 const scene=new T.Scene(),a=friend(scene,false),body=a.root.getObjectByName('portrait-body')
 a.root.position.set(7,2,-4);a.root.rotation.y=.8;a.animate(1,0,false,0)
 const before=a.root.position.clone(),rotation=a.root.quaternion.clone()
 const badge=wearableBadge(body,c('ice','clothes',10)),first=fitWearable(body,badge.root)
 assert(Number.isFinite(first));assert(badge.root.visible);assert(badge.root.position.z-.026<=first&&badge.root.position.z-.026>=first-.009)
 assert(new T.Box3().setFromObject(badge.root).getSize(new T.Vector3()).length()>.1)
 dressPlayer(a.root,1);a.animate(2,0,false,0);const tailored=fitWearable(body,badge.root);assert(Number.isFinite(tailored))
 outfit(a.root,'ice',0);a.animate(3,0,false,0);const travel=fitWearable(body,badge.root);assert(Number.isFinite(travel))
 assert(a.root.position.equals(before));assert(a.root.quaternion.equals(rotation));badge.dispose();assert(!a.root.getObjectByName('island-specialty-wearable'))
 const ungrounded=new T.Group(),dummy=wearableBadge(ungrounded,c('moon','clothes'));assert.equal(dummy.root.visible,false);dummy.dispose()
})
test('only equipped owned native clothes are visible and un-equipping removes the badge',()=>{
 const locationOld=Object.getOwnPropertyDescriptor(globalThis,'location'),storageOld=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),gear=specialty(c('sky','clothes',7)),records=new Map([['kkuik.local-specialty.single-world.v1.a',JSON.stringify({revision:1,owned:[gear.id],equipped:{clothes:gear.id}})]])
 Object.defineProperty(globalThis,'location',{value:{hostname:'localhost',search:'?localContent=1'},configurable:true});Object.defineProperty(globalThis,'localStorage',{value:{getItem:key=>records.get(key)??null},configurable:true})
 try{const scene=new T.Scene(),a=friend(scene,false),b=friend(scene,true);a.animate(1,0,false,0);b.animate(1,0,false,0);syncNativeWearable(a.root,0,1,true,'sky','wind',12);syncNativeWearable(b.root,1,1,true,'sky','wind',12)
  const badge=a.root.getObjectByName('island-specialty-wearable');assert(badge?.visible);assert(!b.root.getObjectByName('island-specialty-wearable'));const p=a.root.position.clone();a.root.position.x+=.05;syncNativeWearable(a.root,0,1.1,true,'sky','wind',12);assert.equal(a.root.position.x,p.x+.05)
  records.set('kkuik.local-specialty.single-world.v1.a',JSON.stringify({revision:2,owned:[gear.id],equipped:{}}));syncNativeWearable(a.root,0,2,true,'sky','wind',12);assert(!a.root.getObjectByName('island-specialty-wearable'))
  syncNativeWearable(a.root,0,3,false,'sky','wind',12);assert(!a.root.getObjectByName('island-specialty-wearable'))
 }finally{if(locationOld)Object.defineProperty(globalThis,'location',locationOld);else delete globalThis.location;if(storageOld)Object.defineProperty(globalThis,'localStorage',storageOld);else delete globalThis.localStorage}
})
