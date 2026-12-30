import {islandNow} from '../../island-time.ts'
import {roomStaff} from '../staff/work-motions.ts'
import * as T from 'three'
import {interior} from '../../world/shops/shop-interiors.ts'
import {petClothes} from '../../world/pets/pet-clothes.ts'
import {clothingSeason} from '../../world/wardrobe/season-clothes.ts'
import {group} from './toys.ts'
import {joiner} from '../parts/house-kit.ts'
import {shopRoom,priceCards,wallSign,type RoomLook} from '../shops/shop-room.ts'
import {counter,shelfOn,till,type ShopScene} from '../shops/shop-goods.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {petModel} from './pet-model.ts'

const rose=0xd9628a,blush=0xf7c9d4,cream=0xfff6e6,gold=0xe8b14a,wood=0xa9714f,mint=0x9fd0bf
const look:RoomLook={floor:'tile',floorColors:[0xfdeee2,0xf8d9d9],wall:0xfff1e6,stripe:0xfbe0dd,panel:0xe59aae,trim:0xfff8ec,rug:[cream,rose,blush],back:0x8c4a60,windows:[-3.9,3.9]}
export const petFare=(n:number)=>{const o=petClothes[n]!;return o.ruby?'루비 '+o.ruby+'개':[o.miles?o.miles.toLocaleString('ko')+'마일':'',o.stock.some(Boolean)?'재료':''].filter(Boolean).join(' + ')}
// Five of the season's sets, plain to fine, change with the calendar.
export const windowSets=(now:number)=>{
 const first=clothingSeason(now)*10
 return [1,3,5,8,9].map(n=>first+n)
}
const models=['boksul','tiger','curl','wawa','dragon'] as const
export function petShopRoom(now=islandNow()):ShopScene{
 const {x,z,stands}=interior('pets'),{scene,light}=shopRoom(311,look,x,z),root=group(scene),k=joiner(177)
 const bar=stands.find(s=>s.id==='keeper')!,front=-2.05,top=counter(k,bar.x,front,1.1,rose,cream)
 till(k,.68,top,front-.42,0x7fb8a8)
 // Ribbon reels and a tape measure on the counter.
 for(const [i,c] of [rose,gold,mint].entries()){const cx=-.78+i*.24;k.pole(c,cx,top+.09,front-.32,.085,.1,{rx:Math.PI/2});for(const e of [-1,1])k.pole(cream,cx,top+.09,front-.32+e*.06,.105,.016,{rx:Math.PI/2})}
 k.tube(gold,.014,[[-.1,top+.02,front-.2],[.06,top+.03,front-.12],[.2,top+.02,front-.22],[.34,top+.03,front-.16]],6)
 // Shelves behind: yarn, folded knits, hat boxes with bows.
 for(const [j,y] of [1.45,2.1].entries()){
  shelfOn(k,0,y,-z,3.2,wood)
  for(let i=0;i<7;i++){
   const px=-1.35+i*.45,c=[rose,mint,gold,0x9fb6e0,0xf2a07a,0xc7a6e0,blush][(i+j*3)%7]!
   if((i+j)%3===0){k.pole(c,px,y+.15,-z+.2,.15,.24);k.pole(cream,px,y+.28,-z+.2,.165,.05);for(const e of [-1,1])k.ball(rose,px+e*.05,y+.33,-z+.2,.055,.035,.04,{rz:e*.4})}
   else if((i+j)%3===1){for(let n=0;n<3;n++)k.box([c,cream,c][n]!,px,y+.07+n*.075,-z+.2,.32-.02*n,.07,.24)}
   else{k.ball(c,px,y+.14,-z+.2,.13,.12,.13);for(let n=0;n<3;n++)k.tube(cream,.008,[[px-.11,y+.1+n*.04,-z+.29],[px,y+.13+n*.045,-z+.335],[px+.11,y+.1+n*.05,-z+.28]],5)}
  }
 }
 // Paw print stands: a padded round step for each friend who models.
 for(const s of stands.filter(s=>s.id.startsWith('look'))){
  k.pole(wood,s.x,.1,s.z,.56,.2);k.pole(cream,s.x,.225,s.z,.53,.06);k.pole([rose,mint,gold,0x9fb6e0,0xc7a6e0][Number(s.id.slice(4))]!,s.x,.262,s.z,.46,.03)
 }
 // The ruby cabinet: white and gold, on lion paws, with cut stones around.
 const g=stands.find(s=>s.id==='gem')!
 k.pole(cream,g.x,.34,g.z,.52,.5);k.pole(gold,g.x,.07,g.z,.58,.1);k.pole(gold,g.x,.62,g.z,.6,.07);k.pole(0x8f2740,g.x,.665,g.z,.52,.03)
 for(let i=0;i<8;i++){const a=i*Math.PI/4;k.ball(gold,g.x+.53*Math.sin(a),.36,g.z+.53*Math.cos(a),.085,.1,.04,{ry:a});k.ball(0xe0244f,g.x+.56*Math.sin(a),.36,g.z+.56*Math.cos(a),.055,.068,.035,{ry:a})}
 // A basket of toys, a cushion for tired customers and a jar of biscuits.
 k.pole(0xc99a66,-3.9,.2,-3.35,.42,.38);k.pole(0xe0b987,-3.9,.4,-3.35,.46,.06);for(const [i,c] of [rose,mint,gold,0x9fb6e0,cream].entries())k.ball(c,-3.9+.2*Math.cos(i*1.3),.48,-3.35+.2*Math.sin(i*1.3),.14)
 const puff=new T.SphereGeometry(1,40,14);puff.scale(1,.24,.78);for(const px of [-2.5,2.6]){k.put(puff,blush,px,.13,2.6,{},.7);k.put(puff,cream,px,.2,2.6,{},.5);for(let i=0;i<9;i++){const a=i*Math.PI*2/9;k.ball(rose,px+.66*Math.sin(a),.16,2.6+.52*Math.cos(a),.04)}}puff.dispose()
 k.pot(cream,0x5f9f63,0xff9ab2,3.9,-3.4,1.5)
 root.add(k.bake('pet-shop-fittings'));wallSign(root,'몽실 펫 숍',2.2,.42,0,2.8,-z+.1,['#fff5e6','#d9628a','#8c3a5a'])
 const sets=windowSets(now),gem=petClothes.findIndex(o=>o.ruby)
 const actors=models.map((id,i)=>{const s=stands.find(s=>s.id==='look'+i)!,m=petModel(scene,id);m.root.position.set(s.x,.275,s.z);m.root.rotation.y=-Math.sign(s.x)*.75;m.root.scale.setScalar(.86);m.dress(`shop-${sets[i]!}`);return m})
 const star=petModel(scene,'boksul');star.root.position.set(g.x,.68,g.z);star.root.scale.setScalar(.82)
 priceCards(root,stands.filter(s=>s.id!=='keeper').map(s=>{const n=s.id==='gem'?undefined:sets[Number(s.id.slice(4))]!;return {text:n===undefined?'루비 진열장':petClothes[n]!.name,cost:n===undefined?'루비로만 살 수 있어':petFare(n),x:s.x-Math.sign(s.x)*.95,y:.42,z:s.z+.35,ry:-Math.sign(s.x)*Math.PI/5}}))
 const keeper=animalFigure(root,'rabbit');keeper.model.position.set(0,.24,-3.1)
 let before=0,shown=-1
 return {scene,light,tick(t,visitor){
  roomStaff(keeper,'pets',t,visitor);const dt=Math.min(.1,Math.max(0,t-before));before=t
  actors.forEach((m,i)=>m.move(t+i*1.7,0,dt))
  const at=gem+Math.floor(t/7)%6;if(at!==shown){shown=at;star.dress(`shop-${at}`)}
  star.root.rotation.y=-.75+.55*Math.sin(t*.5);star.move(t,0,dt)
 }}
}
