import * as T from 'three'
import {interior,type CoreShop,type InteriorKey,type Stand} from '../world/shop-interiors.ts'
import {duty,price} from '../world/high-street.ts'
import type {heldFish} from '../world/fish-market.ts'
import {group,batch} from './toys.ts'
import {tailored} from './tailoring.ts'
import {furnitureModel} from './furniture.ts'
import {outfitOnStand} from './player-clothes.ts'
import {clothes} from '../world/player-clothes.ts'
import {landVehicle} from './land-vehicles.ts'
import {kingDragon} from './king-dragon.ts'
import {watercraftModel} from './watercraft-model.ts'
import {grillFishModel} from './fish-grill.ts'
import {walkingHosts} from './botta.ts'
import {keeperFigure} from './shop-crew.ts'
import {animalFigure} from './animal-crew.ts'
import {fishingGoods,rodSample} from './fishing-store.ts'
import {shopRoom,priceCards,wallSign,type Kit,type RoomLook} from './shop-room.ts'
import {joiner} from './house-kit.ts'

export type ShopScene={scene:T.Scene,light:(now:number)=>void,tick?:(t:number)=>void,aim?:(z:number)=>number,refresh?:()=>void}
export type ShopStock={fish:()=>ReturnType<typeof heldFish>}
const cream=0xfff1d2,ink=0x5f4636,brass=0xe0b05a,steel=0xc3ccd0,oak=0xb77f4c,dark=0x7d5238,linen=0xf3e2c4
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
function cards(root:T.Object3D,key:InteriorKey,skip:readonly string[]=['keeper'],y=.05){
 priceCards(root,interior(key).stands.filter(s=>s.label&&!skip.includes(s.id)).map(s=>{
  const side=Math.abs(s.x)>interior(key).x-1.5&&key==='tailor'?-Math.sign(s.x):0
  return {text:s.label!.replace(/ (보기|사기)$/,''),cost:cost(s)+(key==='tailor'&&s.cost&&clothes[Number(s.id)]?.wood?'+재료':''),x:s.x+side*(s.w+.2),y,z:s.z+(side?.1:s.d+.2),ry:side*Math.PI/5}
 }))
}
function setting(key:CoreShop){
 const {x,z}=interior(key),{scene,light}=shopRoom(key.length*31+7,looks[key],x,z)
 return {scene,light,root:group(scene),k:joiner(key.length*17+3),x,z}
}
type Figure=ReturnType<typeof keeperFigure>
export function breathe(f:Figure,t:number){
 f.head.rotation.x=.04*Math.sin(t*1.6);f.head.rotation.z=.035*Math.sin(t);f.eyes.scale.y=t%4.6<.13?.1:1
 f.arms[0]!.rotation.x=-.5-.32*Math.max(0,Math.sin(t*2.1))
}
function person(root:T.Object3D,key:Parameters<typeof keeperFigure>[1],x:number,z:number){
 const f=keeperFigure(root,key);f.model.position.set(x,.24,z);f.model.scale.setScalar(.98);return f
}
// The gull family keeps the harbour shops; each wears its own colour.
function gull(root:T.Object3D,color:number,x:number,z:number){
 const f=animalFigure(root,'gull',color);f.model.position.set(x,.24,z)
 return (t:number)=>breathe(f,t)
}

function fishing():ShopScene{
 const {scene,light,root}=setting('fishing')
 fishingGoods(root);const tick=gull(root,0x307b78,0,-2.75)
 wallSign(root,'파도 낚시용품점',2.5,.44,0,2.72,-3.6)
 return {scene,light,tick}
}
function cafe():ShopScene{
 const {scene,light,root,k,z}=setting('cafe'),front=-1.58,top=counter(k,0,front,2.25,0x8d5a3e,0xeed0a2)
 // Espresso machine with its two groups, cups warming on top.
 k.box(0xd8604f,-1.55,top+.31,front-.5,.92,.5,.44);k.box(steel,-1.55,top+.05,front-.4,.98,.09,.6);k.box(steel,-1.55,top+.585,front-.5,.98,.05,.5)
 for(const e of [-1,1]){k.pole(steel,-1.55+e*.22,top+.3,front-.24,.075,.1);k.box(ink,-1.55+e*.22,top+.25,front-.13,.045,.04,.26);lathe(k,cream,-1.55+e*.22,top+.095,front-.24,.85,cup);k.ball(brass,-1.55+e*.38,top+.45,front-.27,.035)}
 for(let i=0;i<4;i++)lathe(k,[cream,0x79b6a7,cream,0xf0b96b][i]!,-1.88+i*.22,top+.61,front-.5,.8,cup)
 till(k,.66,top,front-.42,0x4f8f82)
 // Cookies on two trays, stars pressed on top, under a glass hood.
 k.box(oak,1.55,top+.04,front-.4,1.02,.07,.62);k.box(oak,1.55,top+.33,front-.52,.98,.035,.34)
 const biscuit=new T.CylinderGeometry(.1,.11,.045,12)
 for(let i=0;i<10;i++){const low=i<6,cx=1.18+(low?i%3*.37:(i-6)*.25),cy=top+(low?.1:.37),cz=low?front-.24-Math.floor(i/3)*.27:front-.5;k.put(biscuit,0xd89a55,cx,cy,cz,{rx:.12},.1);for(let j=0;j<4;j++)k.ball(0x6f4229,cx+.05*Math.cos(j*1.7),cy+.026,cz+.05*Math.sin(j*1.7),.018,.012,.018)}
 biscuit.dispose()
 for(const e of [-1,1])for(const f of [-1,1])k.pole(brass,1.55+e*.52,top+.34,front-.4+f*.31,.016,.62)
 k.box(brass,1.55,top+.655,front-.4,1.08,.03,.66)
 const glass=new T.Mesh(new T.BoxGeometry(1.04,.6,.62),new T.MeshStandardMaterial({color:0xe4fbff,transparent:true,opacity:.16,roughness:.1,depthWrite:false}));glass.position.set(1.55,top+.34,front-.4);root.add(glass)
 // Two shelves of cups, tins and beans under the menu board.
 for(const [j,y] of [1.42,2.02].entries()){
  shelfOn(k,-1.35,y,-z,1.7);shelfOn(k,1.35,y,-z,1.7)
  for(const e of [-1,1])for(let i=0;i<5;i++){const px=e*1.35-.62+i*.31,py=y+.035,pz=-z+.19;if((i+j)%2)lathe(k,[0x7fb4a2,0xe08b6a,0xe9c274][(i+j)%3]!,px,py,pz,.8,jar);else for(let n=0;n<2;n++)lathe(k,n?0xf8dfae:cream,px,py+n*.12,pz,.9,cup)}
 }
 // Sacks of beans and a brass scoop.
 sack(k,0xcda674,-4.3,0,-3.2);sack(k,0xbf9360,-3.85,0,-2.75,.95);sack(k,0xd8b685,-4.35,0,-2.3,.9)
 for(const [px,pz,s] of [[-4.3,-3.2,1],[-3.85,-2.75,.95],[-4.35,-2.3,.9]] as const)for(let i=0;i<26;i++){const a=i*2.4,r=.035*Math.sqrt(i)*s;k.ball(0x5b3626,px+Math.cos(a)*r,.45*s,pz+Math.sin(a)*r,.036,.026,.026,{ry:a})}
 k.pot(0xd8795c,0x6f9f5c,0xfff0c9,4.2,-3.1,1.9)
 for(const e of [-1,1]){
  const tx=e*3.3,tz=.7
  lathe(k,dark,tx,0,tz,1,[[0,0],[.3,0],[.28,.05],[.07,.1],[.055,.66],[.12,.7],[0,.7]]);lathe(k,0xe2b97f,tx,.68,tz,1,[[0,0],[.47,0],[.5,.03],[.48,.07],[0,.07]])
  for(const f of [-1,1]){const sx=tx+f*.72;for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;k.pole(dark,sx+Math.cos(a)*.14,.22,tz+Math.sin(a)*.14,.028,.44,{rz:Math.cos(a)*.14,rx:-Math.sin(a)*.14})}lathe(k,0xc9665a,sx,.42,tz,1,[[0,0],[.2,0],[.24,.05],[.21,.11],[0,.125]])}
  lathe(k,cream,tx-.14,.755,tz+.1,1,cup);lathe(k,0xe9896f,tx+.18,.755,tz-.12,.7,[[0,0],[.1,0],[.14,.12],[.08,.22],[.06,.3],[.09,.34],[0,.33]])
  k.ball(0x7aa65d,tx+.2,1.08,tz-.12,.05,.1,.03,{rz:.3});k.ball(0xf6d56f,tx+.15,1.16,tz-.12,.055)
 }
 root.add(k.bake('cafe-fittings'));cards(root,'cafe',['keeper'],.62)
 wallSign(root,'오늘의 메뉴\n라테 '+price.tea+' · 쿠키 '+price.cookie+'마일',2.1,.66,0,2.78,-z+.06,['#4a3a30','#c99a62','#fff1d2'])
 const keeper=person(root,'cafe',0,-2.75),hosts=walkingHosts(scene)
 for(const h of hosts){h.root.position.set(-1.55,0,-2.85);h.root.scale.setScalar(.95)}
 return {scene,light,tick(t){breathe(keeper,t);const now=duty(Date.now());hosts.forEach((h,i)=>{h.root.visible=i===now;h.root.rotation.y=.2*Math.sin(t*.8);h.body.rotation.z=.04*Math.cos(t*2.4)})}}
}
function furniture():ShopScene{
 const {scene,light,root,k,z}=setting('furniture'),top=counter(k,0,-3.33,1,0x6f8f5c,0xe2b97f)
 till(k,.7,top,-3.75,0xb9774a)
 // Wood samples and a rolled plan on the counter, planes and saws on the wall.
 for(let i=0;i<5;i++)k.box([0xe2bd85,0xc08a55,0x8d5a3a,0xd4a06a,0x6b4330][i]!,-.86+i*.11,top+.13,-3.62,.1,.24,.03,{rx:-.22})
 k.pole(cream,-.3,top+.05,-3.95,.045,.7,{rz:Math.PI/2})
 shelfOn(k,0,2.3,-z,1.7)
 for(let i=0;i<4;i++){k.box([0xd98b5a,0x7fa37a,0xe9c274,0x8fb3c4][i]!,-.55+i*.36,2.45,-z+.18,.26,.22,.2);k.box(cream,-.55+i*.36,2.46,-z+.285,.16,.09,.01)}
 for(const [px,py,c] of [[-5.1,2.25,0xe49a78],[-3.6,2.35,0x86b3a2],[4.2,2.45,0xe9c274],[5.6,2.3,0x9fb7d9]] as const){k.box(dark,px,py,-z+.05,.86,.66,.06);k.box(cream,px,py,-z+.085,.74,.54,.02);k.ball(c,px-.1,py-.05,-z+.1,.17,.17,.01);k.box(0x6f9f5c,px+.12,py-.16,-z+.1,.3,.12,.01)}
 root.add(k.bake('furniture-fittings'))
 for(const s of interior('furniture').stands)if(s.id!=='keeper'){const m=furnitureModel(root,Number(s.id));m.position.set(s.x,0,s.z)}
 cards(root,'furniture');wallSign(root,'나뭇결 가구점',2.3,.42,0,2.9,-z+.12)
 const keeper=person(root,'furniture',0,-4.4)
 return {scene,light,tick:t=>breathe(keeper,t)}
}
function tailor():ShopScene{
 const {scene,light,root,k,z}=setting('tailor'),top=counter(k,0,-2.2,.95,0xd98d92,0xf3d9b4)
 // Sewing machine, thread and a folded length of cloth.
 k.within(-.3,0,0,{},()=>{k.box(0x4c6f7c,-.45,top+.05,-2.55,.56,.09,.28);k.box(0x4c6f7c,-.23,top+.22,-2.55,.12,.3,.16);k.box(0x4c6f7c,-.47,top+.37,-2.55,.52,.11,.15);k.pole(steel,-.68,top+.22,-2.55,.014,.24);k.pole(brass,-.13,top+.33,-2.55,.1,.05,{rz:Math.PI/2})})
 for(let i=0;i<4;i++){const px=.4+i*.13;k.pole([0xe07a6a,0x6fa796,0xe9bf5f,0x7f8fc6][i]!,px,top+.075,-2.42,.042,.1);k.pole(cream,px,top+.13,-2.42,.05,.016)}
 for(let i=0;i<3;i++)k.box([0xf2b8b6,0xfff2e4,0x8fbfb0][i]!,.62,top+.04+i*.065,-2.72,.42,.06,.3)
 for(const y of [1.55,2.15]){shelfOn(k,0,y,-z,2.5,0xc98d62);for(let i=0;i<9;i++)k.pole([0xe58f8f,0xf4cf86,0x86b9ae,0x9aa5d8,0xf7e5cf][(i+(y>2?2:0))%5]!,-1.05+i*.26,y+.15,-z+.2,.115,.3,{rx:Math.PI/2})}
 const post=new T.LatheGeometry([[0,0],[.27,0],[.25,.05],[.07,.09],[.035,.14],[.035,.4],[0,.4]].map(([r,h])=>new T.Vector2(r!,h!)),16)
 const {stands}=interior('tailor')
 for(const s of stands)if(s.id!=='keeper'){
  const lift=s===stands.at(-1)?.26:0
  if(lift){const plinth=new T.CylinderGeometry(.62,.68,.26,28);k.put(plinth,0xfff2e4,s.x,.13,s.z,undefined,.01);plinth.dispose()}
  k.put(post,oak,s.x,lift,s.z,undefined,.03)
  const form=group(root,s.x,lift+.24,s.z);form.scale.setScalar(lift?.72:.6)
  if(Math.abs(s.x)>5)form.rotation.y=-Math.sign(s.x)*.75
  else if(s.x)form.rotation.y=-Math.sign(s.x)*.16
  tailored(form,'cheeks',linen,0,1.39,0,.97,.97,.97);tailored(form,'cap',linen,0,1.93,-.04,1.6,.5,1.44);tailored(form,'shirt',linen,0,.62,0,.7,.56,.52);form.add(...outfitOnStand(Number(s.id)))
 }
 post.dispose()
 root.add(k.bake('tailor-fittings'));cards(root,'tailor');wallSign(root,'바늘꽃 옷집',2,.42,0,2.85,-z+.12,['#fff5ea','#d98d92','#8c4c50'])
 const keeper=person(root,'tailor',0,-3.3)
 return {scene,light,tick:t=>breathe(keeper,t)}
}
function supplies():ShopScene{
 const {scene,light,root,k,z}=setting('supplies'),top=counter(k,0,-1.58,1.15,0xd9905c,0xeccb94)
 till(k,.86,top,-2,0x5f9b86)
 // The keeper's favourite pebbles, laid out in a row.
 for(let i=0;i<6;i++)k.ball([0xa7b0b3,0xc9b89c,0x8b9aa5,0xd8cfc0,0x9d8f86,0xb7c4be][i]!,-.8+i*.19,top+.05,-1.82+.05*(i%2),.075,.05,.06,{ry:i})
 // Sloping fruit bins, filled in rows.
 for(const [n,s] of interior('supplies').stands.filter(s=>['apple','orange','peach'].includes(s.id)).entries()){
  const color=[0xe0523f,0xf49a35,0xf5a08d][n]!
  k.within(s.x,0,s.z,{ry:Math.PI/2},()=>{
   for(const e of [-1,1]){k.box(oak,e*.47,.34,-.05,.06,.68,.8);k.box(dark,e*.4,.18,.3,.07,.36,.07)}
   k.within(0,.5,0,{rx:.3},()=>{
    k.box(oak,0,0,0,.92,.06,.92)
    for(const e of [-1,1])k.box(oak,0,.09,e*.45,.96,.2,.05)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     const px=-.33+i*.22,pz=-.32+j*.21,r=.1+.008*((i+j)%3)
     k.ball(color,px,.125,pz,r,r*.92,r);k.pole(0x6b4a33,px,.235,pz,.009,.06,{rz:.3});if((i+j)%2)k.ball(0x7aa65d,px+.045,.24,pz,.045,.012,.022,{ry:i,rz:.4})
    }
   })
  })
 }
 // Worm tub with loose earth; three jars of special bait beside it.
 k.barrel(0xa9744a,0x6a7479,3.95,-1.5,.74)
 lathe(k,0x6b4331,3.95,.62,-1.5,1,[[.19,0],[.12,.05],[0,.07]],.1)
 for(let i=0;i<5;i++){const a=i*1.3;k.tube(0xf09a86,.022,[[3.95+.11*Math.cos(a),.66,-1.5+.11*Math.sin(a)],[3.95+.05*Math.cos(a+.8),.76,-1.5+.06*Math.sin(a+.8)],[3.95+.13*Math.cos(a+1.6),.7,-1.5+.12*Math.sin(a+1.6)]],5)}
 k.box(oak,3.95,.62,-.2,.82,.07,1.1);for(const e of [-1,1])for(const f of [-1,1])k.box(dark,3.95+e*.33,.3,-.2+f*.45,.08,.6,.08)
 for(let i=0;i<3;i++){const pz=-.55+i*.35;lathe(k,[0xe9c181,0xf49a88,0x8bc5e9][i]!,3.95,.655,pz,1,[[0,0],[.13,0],[.15,.03],[.15,.24],[0,.24]]);lathe(k,cream,3.95,.89,pz,1,[[0,0],[.13,0],[.14,.03],[.14,.08],[0,.1]]);k.ball(brass,3.95,1.01,pz,.03)}
 // The tea table is always free.
 k.box(0xe2b97f,3.95,.66,1.2,.86,.07,.98);for(const e of [-1,1])for(const f of [-1,1])k.box(dark,3.95+e*.35,.32,1.2+f*.4,.08,.64,.08)
 lathe(k,0x6fa796,3.95,.7,1.02,1.15,[[0,0],[.13,0],[.18,.07],[.17,.18],[.1,.25],[.11,.27],[.03,.29],[.035,.33],[0,.34]])
 k.tube(0x6fa796,.028,[[3.8,.82,1.02],[3.68,.86,1.02],[3.62,.98,1.02]]);k.tube(dark,.018,[[4.1,.95,1.02],[4.06,1.16,1.02],[3.84,1.16,1.02],[3.8,.95,1.02]])
 for(let i=0;i<3;i++)lathe(k,cream,3.75+i*.2,.7,1.45,.9,cup)
 // Rod rack and a wall of tins.
 k.box(oak,2.75,.14,-2.98,1.8,.26,.44);k.box(oak,2.75,1.58,-3.2,1.8,.1,.17)
 for(const y of [.5,1.12,1.74]){k.box(oak,-2.75,y,-3.4,2,.07,.5);for(let i=0;i<6;i++){const c=[0xe08b6a,0x7fb4a2,0xe9c274,0x9fb0d6][(i+Math.round(y*2))%4]!;lathe(k,c,-3.55+i*.32,y+.035,-3.36,.85,jar);k.box(cream,-3.55+i*.32,y+.17,-3.225,.15,.11,.012)}}
 for(const e of [-1,1])k.box(dark,-2.75+e*1,1.05,-3.4,.09,2.1,.52)
 root.add(k.bake('supplies-fittings'))
 const rods=group(root);for(let i=0;i<5;i++)rodSample(rods,[0,1,2,5,4][i]!,2.1+i*.32,.25,-2.88);batch(rods)
 wallSign(root,'섬 매점',1.7,.44,0,2.72,-z+.06);wallSign(root,'오늘의 과일',1.5,.34,-2.75,2.62,-z+.06);wallSign(root,'낚시 장비',1.5,.34,2.75,2.62,-z+.06)
 const keeper=person(root,'supplies',0,-2.85)
 return {scene,light,tick:t=>breathe(keeper,t)}
}
function garage():ShopScene{
 const {scene,light,root,k,z}=setting('garage'),desk=2.35,top=counter(k,-6.6,desk,.95,0xd9914f,0xb9c4c6)
 till(k,-6.2,top,desk-.42,0x4b988a);k.box(cream,-6.95,top+.02,desk-.38,.34,.03,.44,{ry:.2})
 // Painted bays, roller door, tyres and a board of tools.
 for(const s of interior('garage').stands)if(s.id!=='keeper'&&s.id!=='dragon')for(const e of [-1,1])k.box(0xf2c65f,s.x+e*(s.w+.06),.012,s.z,.07,.012,s.d*2+.3)
 for(let i=0;i<9;i++)k.box(0xd7dcdb,-.4,.2+i*.27,-z+.07,5.2,.25,.07,undefined,.03)
 k.box(0x4a5a63,-.4,2.68,-z+.12,5.5,.26,.22)
 for(const e of [-1,1])k.box(0x4a5a63,-.4+e*2.7,1.3,-z+.08,.16,2.6,.14)
 const tyre=new T.TorusGeometry(.27,.115,10,24)
 for(let i=0;i<3;i++)k.put(tyre,0x3b3f45,-7.75,.12+i*.23,-4.55,{rx:Math.PI/2},.04)
 k.put(tyre,0x3b3f45,-7.2,.38,-4.95,{rx:-.2},.04);tyre.dispose()
 k.box(oak,4.0,1.75,-z+.06,1.6,1.1,.06)
 for(let i=0;i<5;i++){const px=3.4+i*.3;k.box(steel,px,1.72,-z+.12,.05,.5-.05*i,.03);k.pole(i%2?0xd8604f:0x3f8a84,px,1.98,-z+.12,.045,.2);k.ball(steel,px,1.72-.25+.025*i,-z+.12,.06,.06,.02)}
 // Straw nest for the king dragon.
 const nest=new T.TorusGeometry(1.75,.26,9,34);nest.rotateX(Math.PI/2);nest.scale(1,.7,1.12);k.put(nest,0xe5c06a,5.4,.13,-1.9,undefined,0,p=>.85+.25*Math.abs(Math.sin(Math.atan2(p.z,p.x)*23)));nest.dispose()
 root.add(k.bake('garage-fittings'))
 const king=kingDragon(),size=.86;king.root.scale.setScalar(size);king.root.position.set(5.4,0,-1.9);king.root.rotation.y=-.3;root.add(king.root)
 for(const s of interior('garage').stands)if(s.id==='bike'||s.id==='motorbike'||s.id==='car'||s.id==='tank'){const m=landVehicle(s.id).root;m.position.set(s.x,0,s.z);root.add(m)}
 cards(root,'garage');wallSign(root,'탈것 차고',2,.4,-.4,2.69,-z+.24)
 const keeper=person(root,'garage',-6.6,1.15)
 return {scene,light,tick(t){breathe(keeper,t);king.move(t,0,0)}}
}
function boats():ShopScene{
 const {scene,light,root,k,z}=setting('boats'),front=2.35,top=counter(k,-5.7,front,.95,0xe98a6c,0xf7f1de)
 till(k,-5.3,top,front-.42,0x4f9db0)
 // The back of the boathouse opens on the harbour.
 const sky=new T.Mesh(new T.PlaneGeometry(9.6,2.1),new T.MeshBasicMaterial({vertexColors:true})),g=new T.PlaneGeometry(9.6,2.1,1,8),rgb:number[]=[]
 for(let j=0;j<=8;j++)for(let i=0;i<2;i++)new T.Color([0x8fd3ea,0xa4dcec,0xbfe8ee,0xdcf3ea,0x2f93a8,0x3aa0b2,0x46adbb,0x58bac3,0x6cc6cb][j]!).toArray(rgb,rgb.length)
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));sky.geometry=g;sky.position.set(0,1.95,-z+.03);root.add(sky)
 for(const e of [-1,1])k.box(oak,e*4.85,1.95,-z+.1,.18,2.3,.2)
 k.box(oak,0,3.05,-z+.1,9.9,.18,.22);k.box(oak,0,.86,-z+.14,9.9,.14,.32);for(const px of [-1.6,1.6])k.box(oak,px,1.95,-z+.08,.12,2.1,.12)
 k.ball(0x7fae86,-3.4,2.02,-z+.06,.8,.2,.02);k.ball(0x6f9f7a,2.9,2.0,-z+.06,1,.16,.02)
 // Cradles under each hull.
 for(const s of interior('boats').stands)if(s.id!=='keeper')for(const f of [-.55,.55]){k.box(dark,s.x,.09,s.z+f*s.d,s.w*1.7,.14,.16);for(const e of [-1,1])k.box(dark,s.x+e*s.w*.7,.24,s.z+f*s.d,.12,.28,.16,{rz:e*.4})}
 const ring=new T.TorusGeometry(.33,.1,9,26)
 for(const [px,py] of [[-6.2,2.3],[6.2,2.3]] as const)k.put(ring,0xfff3dc,px,py,-z+.14,undefined,0,p=>Math.floor(Math.atan2(p.y,p.x)/Math.PI*4+8)%2?.62:1.1)
 ring.dispose()
 for(const e of [0,1])k.within(7.1,1.2,-3.2+e*.4,{rx:.05*(e?1:-1),rz:-.12},()=>{k.pole(oak,0,0,0,.035,2.2);k.box(e?0xe35c48:0x3f8a84,0,-.9,0,.06,.56,.2)})
 k.crate(0xc08a55,-7,0,-4.1,.62,.2);k.crate(0xb57f4b,-6.2,0,-4.2,.5,-.15);k.barrel(0xa9744a,0x5a666a,6.9,1.9,.8)
 root.add(k.bake('boats-fittings'))
 for(const s of interior('boats').stands)if(s.id!=='keeper'){
  const m=watercraftModel(s.id as Parameters<typeof watercraftModel>[0]).root,size={raft:.5,banana:.4,motorboat:.58,yacht:.56}[s.id]!
  m.scale.setScalar(size);m.position.set(s.x,{raft:.28,banana:.42,motorboat:.46,yacht:.36}[s.id]!,s.z);root.add(m)
 }
 cards(root,'boats')
 const tick=gull(root,0xd9694f,-5.7,1.2)
 return {scene,light,tick}
}
function market(stock:ShopStock):ShopScene{
 const {scene,light,root,k,z}=setting('market'),front=-1,top=counter(k,0,front,2.5,0x3f7ea3,0xe9f2f2)
 // Three trays of crushed ice, tipped to the customer.
 for(let i=-1;i<=1;i++)k.within(i*1.55,top+.12,front-.42,{rx:.28},()=>{
  k.box(steel,0,0,0,1.36,.1,.78);for(const e of [-1,1]){k.box(steel,e*.68,.08,0,.05,.14,.8);k.box(steel,0,.08,e*.39,1.4,.14,.05)}
  for(let j=0;j<46;j++)k.box([0xeffbff,0xd8eff7,0xffffff][j%3]!,(k.roll()-.5)*1.2,.07+.03*k.roll(),(k.roll()-.5)*.64,.11,.08,.1,{rx:k.roll()*3,ry:k.roll()*3})
 })
 // Scales on a chain, crates and a tank of live fish.
 k.box(oak,-4.1,.3,-.2,.96,.6,2.36);k.box(oak,-4.1,1.52,-.2,.98,.07,2.38)
 for(const e of [-1,1])for(const f of [-1,1])k.box(0x2f5f80,-4.1+e*.46,1.06,-.2+f*1.16,.06,.9,.06)
 for(let i=0;i<9;i++)k.ball([0xd9c79f,0xb9b2a0,0xe8dcc0][i%3]!,-4.1+.28*Math.sin(i*2),.64,-1.15+i*.24,.15,.06,.12)
 for(let i=0;i<4;i++)k.tube(0x5fa072,.03,[[-4.25+i*.08,.62,-1.05+i*.62],[-4.2+i*.08,.95,-1+i*.62],[-4.28+i*.08,1.22,-1.06+i*.62]],5)
 k.crate(0x8fb7c6,4.1,0,-.85,.8,.05);k.crate(0xc08a55,4.1,0,.35,.8,-.06);k.crate(0xb57f4b,4.12,.78,-.8,.6,.3)
 k.pole(steel,2.05,2.35,front-.5,.012,1.2);lathe(k,steel,2.05,1.72,front-.5,1,[[0,0],[.16,.02],[.22,.09],[.2,.09],[.14,.04],[0,.03]]);k.ball(0xd8604f,2.05,1.98,front-.5,.11,.11,.05)
 root.add(k.bake('market-fittings'))
 const water=new T.Mesh(new T.BoxGeometry(.9,.86,2.3),new T.MeshStandardMaterial({color:0x7fd0e2,transparent:true,opacity:.34,roughness:.1,depthWrite:false}));water.position.set(-4.1,1.06,-.2);root.add(water)
 const swim=[0xf08a4c,0x6fa8d6,0xe9c04f].map((c,i)=>{const g=group(root,-4.1,.92+i*.16,-.2);batch(grillFishModel(g,c,false));return g})
 const trays=group(root),show:T.Group[]=[];let stamp=''
 function refresh(){
  // Your own catch is laid out first; a quiet day shows the shop's plain trays.
  const fish=stock.fish(),next=fish.map(f=>f.name+f.count).join('|')
  if(next===stamp&&show.length)return
  stamp=next;for(const g of show)trays.remove(g);show.length=0
  const list=fish.flatMap(f=>Array<number>(Math.min(3,f.count)).fill(f.color)).slice(0,12)
  const colors=list.length?list:[0x8fb3c4,0xc58f7a,0x9fae8a]
  colors.forEach((c,i)=>{const g=group(trays,((i%3)-1)*1.55+(Math.floor(i/3)%2-.5)*.6,top+.27-(Math.floor(i/6)-.5)*.1,front-.42+(Math.floor(i/6)-.5)*.34);g.rotation.set(.28,.35,0);g.scale.setScalar(1.12);batch(grillFishModel(g,c,false));show.push(g)})
 }
 refresh()
 wallSign(root,'수산시장',2.2,.5,0,2.6,-z+.06,['#235e85','#e9d5aa','#fff9e6']);wallSign(root,'가방 속 물고기를 팔 수 있어요',2.5,.32,0,2.1,-z+.06)
 const clerk=gull(root,0x2f6f99,0,-2.2)
 return {scene,light,refresh,tick(t){clerk(t);swim.forEach((g,i)=>{const a=t*(.5+.12*i)+i*2.1;g.position.z=-.2+.72*Math.sin(a);g.position.y=.95+i*.16+.03*Math.sin(t*2+i);g.rotation.y=Math.cos(a)>0?Math.PI/2:-Math.PI/2})}}
}
export function shopScene(key:CoreShop,stock:ShopStock):ShopScene{
 return {fishing,cafe,furniture,tailor,supplies,garage,boats,market:()=>market(stock)}[key]()
}
