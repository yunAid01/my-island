import * as T from 'three'
import {interior} from '../world/shop-interiors.ts'
import {ores,picks,helmet,ruby,veinCount} from '../world/mine.ts'
import {group} from './toys.ts'
import {joiner} from './house-kit.ts'
import {shopRoom,priceCards,type RoomLook} from './shop-room.ts'
import {breathe,counter,shelfOn,sack,till,type ShopScene} from './shop-goods.ts'
import {animalFigure} from './animal-crew.ts'
import {gem,oreCart} from './town-fronts.ts'
import {ball,block,carveOut,melt,sculpt,type Field} from './soft-form.ts'
import {mix} from './animal-crew.ts'
import {lampHelmet,orePiece,pickaxe} from './mine-gear.ts'

const wood=0x7b4a33,oak=0xa9703f,steel=0x59616b
const look:RoomLook={floor:'board',floorColors:[0xb98a5c,0xc49668,0xad7f52],wall:0xe9d6b4,panel:0x9a6a43,trim:0x5e3d2b,back:0x3d3a42,windows:[-3.7,3.7]}
export function mineShopRoom():ShopScene{
 const {x,z,stands}=interior('mineshop'),{scene,light}=shopRoom(223,look,x,z),root=group(scene),k=joiner(163)
 const front=-1.6,top=counter(k,0,front,1.25,oak,0xdcb27c)
 till(k,.78,top,front-.42,0x5b8d9c)
 // Scales for the ore, with a lump of coal waiting on the pan.
 k.box(steel,-.62,top+.05,front-.42,.5,.09,.34);k.pole(steel,-.62,top+.17,front-.46,.04,.2);k.pole(0xd6dde0,-.62,top+.28,front-.46,.23,.03);orePiece(k,1,-.62,top+.29,front-.46,.8)
 // Shelf of sorted ore jars behind the keeper, crossed picks over it.
 for(const [j,y] of [1.35,2.0].entries()){shelfOn(k,0,y,-z,3.1,oak);for(let i=0;i<6;i++)orePiece(k,(i+j*3)%5,-1.25+i*.5,y+.04,-z+.19,1.15)}
 for(const s of [-1,1])k.box(wood,s*1.62,1.7,-z+.1,.1,1.2,.14)
 k.tube(0xd9c08a,.03,[[-2.5,2.75,-z+.12],[-2.75,2.35,-z+.16],[-2.55,1.95,-z+.17],[-2.3,2.3,-z+.16],[-2.5,2.7,-z+.14]],6)
 sack(k,0xcaa878,-2.55,0,-3.35,1.2);sack(k,0xb8935f,2.6,0,-3.35,1.1);for(let i=0;i<5;i++)orePiece(k,i===3?3:1,2.6+.14*Math.cos(i*2.4),.44,-3.35+.14*Math.sin(i*2.4),.7)
 // Each pickaxe lies in a cradle on its own stump-legged stand.
 for(const s of stands.filter(s=>s.id.startsWith('pick')||s.id==='lamp')){
  const n=Number(s.id.slice(4)),pay=[0x8a8791,0x67717d,0x4a86b5,0x4a3f73][n-1]??0xd8932b
  k.box(wood,s.x,.38,s.z,.84,.74,.68);k.box(pay,s.x,.4,s.z+.345,.66,.5,.02);k.box(0xdcb27c,s.x,.79,s.z,1,.09,.84);k.box(0xf0e2c0,s.x,.845,s.z,.84,.02,.66)
  if(s.id!=='lamp')for(const e of [-1,1]){k.box(wood,s.x+e*.27,1.0,s.z-.08,.06,.32,.1);k.box(wood,s.x+e*.27,1.17,s.z-.0,.06,.06,.22)}
  else{k.pole(wood,s.x,.93,s.z,.13,.16);k.pole(wood,s.x,.87,s.z,.24,.04)}
 }
 // The ore bin: a slatted crate heaped with today's finds.
 const o=stands.find(s=>s.id==='ore')!
 k.crate(0xb57f4b,o.x,0,o.z,1.0);for(let i=0;i<16;i++){const a=i*2.4,r=.1*Math.sqrt(i);orePiece(k,[0,1,2,0,1,3][i%6]!,o.x+Math.cos(a)*r,.96+.07*(1-i/16),o.z+Math.sin(a)*r,1.15)}
 for(const s of [-1,1]){k.pole(0x4a3b36,s*1.95,2.85,-z+1.0,.016,.8);k.cone(0x4a3b36,s*1.95,2.42,-z+1.0,.17,.15);k.pole(0xffd98a,s*1.95,2.26,-z+1.0,.09,.18);k.pole(0x4a3b36,s*1.95,2.15,-z+1.0,.11,.04)}
 root.add(k.bake('mine-shop-fittings'))
 for(const s of stands.filter(s=>s.id.startsWith('pick'))){const p=pickaxe(Number(s.id.slice(4)));p.rotation.set(-.35,0,Math.PI/2-.06);p.position.set(s.x+.22,1.24,s.z+.02);p.scale.setScalar(.92);root.add(p)}
 {const s=stands.find(s=>s.id==='lamp')!,h=lampHelmet();h.position.set(s.x,.9,s.z);h.scale.setScalar(.4);h.rotation.y=-.45;root.add(h)}
 for(const s of [-1,1]){const p=pickaxe(2);p.position.set(s*.32,2.62,-z+.2);p.rotation.z=-s*-.85;p.scale.setScalar(.7);root.add(p)}
 priceCards(root,stands.filter(s=>s.id!=='keeper'&&s.id!=='ore').map(s=>{const p=s.id==='lamp'?helmet:picks[Number(s.id.slice(4))]!;return {text:p.name,cost:p.miles.toLocaleString('ko')+'마일'+('needs' in p&&p.needs.some(Boolean)?'+광물':''),x:s.x,y:.05,z:s.z+s.d+.12}}))
 const keeper=animalFigure(root,'badger');keeper.model.position.set(0,.24,-2.75)
 return {scene,light,tick(t){breathe(keeper,t)}}
}

// ---- The cave -----------------------------------------------------------
