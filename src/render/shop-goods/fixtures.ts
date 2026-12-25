// Counters, shelves and small goods every shop uses.
import * as T from 'three'
import {interior,type CoreShop,type InteriorKey,type Stand} from '../../world/shop-interiors.ts'
import type {heldFish} from '../../world/fish-market.ts'
import {group} from '../toys.ts'
import {clothes} from '../../world/player-clothes.ts'
import {keeperFigure} from '../shop-crew.ts'
import {animalFigure} from '../animal-crew.ts'
import {shopRoom,priceCards,type Kit,type RoomLook} from '../shop-room.ts'
import {joiner} from '../house-kit.ts'

export type ShopScene={scene:T.Scene,light:(now:number)=>void,tick?:(t:number)=>void,aim?:(z:number)=>number,refresh?:()=>void}
export type ShopStock={fish:()=>ReturnType<typeof heldFish>}
export const cream=0xfff1d2,ink=0x5f4636,brass=0xe0b05a,steel=0xc3ccd0,oak=0xb77f4c,dark=0x7d5238,linen=0xf3e2c4
const looks:Record<CoreShop,RoomLook>={
 fishing:{floor:'board',floorColors:[0xdcb27c,0xe4bd89,0xd3a670],wall:0xf4e6c8,panel:0x3f8a84,trim:0x9a663f,rug:[0xf5e9c8,0x7fb5ab,0xa9d2c6],back:0x3f5c62},
 cafe:{floor:'tile',floorColors:[0xf3e2c4,0xc98d62],wall:0xf7e8cd,stripe:0xf0d9b4,panel:0x9b6242,trim:0x71452f,back:0x5b4339,windows:[-3.35,3.35]},
 furniture:{floor:'board',floorColors:[0xc99562,0xd3a270,0xbf8a58],wall:0xe9ecd2,panel:0xb98450,trim:0x7f5433,rug:[0xfff0cf,0x7fa06a,0xa9c48c],back:0x4d5a49,windows:[-1.9,1.9]},
 tailor:{floor:'board',floorColors:[0xe2bb95,0xe9c6a2,0xd9b08a],wall:0xfbe3dd,stripe:0xf6d2cd,panel:0xfff2e4,trim:0xb06a5c,rug:[0xfff4e2,0xdc8792,0xf2b8b6],back:0x6b4a52},
 supplies:{floor:'board',floorColors:[0xd0a673,0xdab17f,0xc79b68],wall:0xf6ecc9,panel:0x86ab72,trim:0x80583a,rug:[0xfff2d0,0xd98b5a,0xf0b97c],back:0x4d5d4c},
 garage:{floor:'slab',floorColors:[0xb9bcb8,0xc3c5c0,0xb0b4b1],wall:0xe6e3d6,panel:0x5b8d9c,trim:0x4a5a63,back:0x3e4a50,windows:[-6.2,6.4]},
 boats:{floor:'board',floorColors:[0xc6a27a,0xd0ad86,0xbb966e],wall:0xeef3ea,panel:0x4f9db0,trim:0xf7f1de,back:0x39606e},
 market:{floor:'tile',floorColors:[0xdfeaea,0xa9cbd4],wall:0xf4f2e4,panel:0x3f7ea3,trim:0x2f5f80,back:0x33505f,windows:[-3.6,3.6]}
}
export function counter(k:Kit,x:number,front:number,w:number,face:number,top:number){
 const z=front-.4
 k.box(dark,x,.07,z,w*2-.12,.14,.62);k.box(face,x,.55,z,w*2,.86,.68)
 const n=Math.round(w*2/.4)
 for(let i=0;i<n;i++)k.box(face,x-w+(i+.5)*w*2/n,.56,z+.35,w*2/n-.05,.68,.05,undefined,.05)
 k.box(top,x,1.03,z,w*2+.16,.11,.86);k.box(dark,x,.96,z,w*2+.06,.04,.78)
 return 1.085
}
export function till(k:Kit,x:number,y:number,z:number,c=0xc9665a){
 k.box(c,x,y+.11,z,.46,.2,.36);k.box(cream,x,y+.25,z-.03,.42,.13,.27,{rx:.5});k.box(0x3d5a58,x,y+.41,z-.12,.3,.16,.05)
 for(let i=0;i<6;i++)k.box(i%2?0xf2c65f:0xffffff,x-.12+i%3*.12,y+.29+(i<3?.045:-.03),z+(i<3?-.03:.07),.07,.035,.06,{rx:.5})
 k.box(brass,x,y+.09,z+.185,.12,.03,.02)
}
export function shelfOn(k:Kit,x:number,y:number,z:number,w:number,c=oak){
 k.box(c,x,y,z+.17,w,.07,.36);for(const e of [-1,1])k.box(dark,x+e*(w/2-.16),y-.12,z+.12,.06,.2,.22)
}
export const lathe=(k:Kit,c:number,x:number,y:number,z:number,s:number,rows:readonly (readonly [number,number])[],vary=.02)=>{
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r*s,h*s)),18);k.put(g,c,x,y,z,undefined,vary);g.dispose()
}
export const cup=[[0,0],[.07,0],[.1,.04],[.115,.16],[.1,.16],[.09,.05],[0,.05]] as const
export const jar=[[0,0],[.13,0],[.15,.03],[.15,.26],[.12,.3],[.12,.33],[.14,.34],[.14,.38],[0,.4]] as const
export const sack=(k:Kit,c:number,x:number,y:number,z:number,s=1)=>{
 lathe(k,c,x,y,z,s,[[0,0],[.25,0],[.31,.1],[.3,.32],[.24,.46],[.27,.54],[.22,.52],[.18,.45],[0,.44]],.05)
}
const cost=(s:Stand)=>s.cost===undefined?'직접 만들기':s.cost?s.cost.toLocaleString('ko')+'마일':'무료'
export function cards(root:T.Object3D,key:InteriorKey,skip:readonly string[]=['keeper'],y=.05){
 priceCards(root,interior(key).stands.filter(s=>s.label&&!skip.includes(s.id)).map(s=>{
  const side=Math.abs(s.x)>interior(key).x-1.5&&key==='tailor'?-Math.sign(s.x):0
  return {text:s.label!.replace(/ (보기|사기)$/,''),cost:cost(s)+(key==='tailor'&&s.cost&&clothes[Number(s.id)]?.wood?'+재료':''),x:s.x+side*(s.w+.2),y,z:s.z+(side?.1:s.d+.2),ry:side*Math.PI/5}
 }))
}
export function setting(key:CoreShop){
 const {x,z}=interior(key),{scene,light}=shopRoom(key.length*31+7,looks[key],x,z)
 return {scene,light,root:group(scene),k:joiner(key.length*17+3),x,z}
}
type Figure=ReturnType<typeof keeperFigure>
export function breathe(f:Figure,t:number){
 f.head.rotation.x=.04*Math.sin(t*1.6);f.head.rotation.z=.035*Math.sin(t);f.eyes.scale.y=t%4.6<.13?.1:1
 f.arms[0]!.rotation.x=-.5-.32*Math.max(0,Math.sin(t*2.1))
}
export function person(root:T.Object3D,key:Parameters<typeof keeperFigure>[1],x:number,z:number){
 const f=keeperFigure(root,key);f.model.position.set(x,.24,z);f.model.scale.setScalar(.98);return f
}
// The gull family keeps the harbour shops; each wears its own colour.
export function gull(root:T.Object3D,color:number,x:number,z:number){
 const f=animalFigure(root,'gull',color);f.model.position.set(x,.24,z)
 return (t:number)=>breathe(f,t)
}
