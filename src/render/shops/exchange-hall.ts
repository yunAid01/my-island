import {islandNow} from '../../island-time.ts'
import * as T from 'three'
import {interior} from '../../world/shops/shop-interiors.ts'
import {change,listings,price} from '../../world/shops/stock-market.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {wallSign} from './shop-room.ts'
import {coin} from '../town-fronts/parts.ts'
import {drift} from '../plaza-gardens/room-kit.ts'
import {lathe} from '../plaza-gardens/plants.ts'

// The trading floor in front of the counter: a golden pig in the middle, two
// walls of lights for what went up and what went down, a ticker overhead.
const gold=0xf0bb3c,pale=0xffe08a,green=0x1f7560,wood=0x7b4a33
const at=(id:string)=>interior('exchange').stands.find(s=>s.id===id)!
function pig(k:Joiner){
 const b=at('pig')
 lathe(k,0x2b7a66,b.x,0,b.z,[[1.35,0],[1.35,.16],[1.26,.22],[1.2,.5],[1.31,.6],[1.31,.7],[0,.7]],40);for(let i=0;i<20;i++)k.ball(pale,b.x+1.23*Math.cos(i*Math.PI/10),.37,b.z+1.23*Math.sin(i*Math.PI/10),.07)
 k.within(b.x,.7,b.z,{ry:.45},()=>{
  k.ball(gold,0,.72,0,.62,.55,.78);k.ball(gold,0,1.06,.66,.44,.41,.4);k.ball(pale,0,.98,1.05,.2,.155,.1);for(const e of [-1,1]){k.ball(0x9a6420,e*.075,.98,1.14,.035,.05,.02);k.ball(0x4a2f18,e*.2,1.17,1.0,.05);k.ball(0xfff6d8,e*.19,1.19,1.04,.018)
   k.within(e*.29,1.4,.6,{rz:-e*.45,rx:.2},()=>k.cone(gold,0,.08,0,.16,.32));for(const z of [-.42,.4])k.pole(gold,e*.32,.2,z,.15,.42)}
  k.tube(gold,.045,[[0,.86,-.76],[.12,1.0,-.9],[-.04,1.1,-.95],[.04,1.2,-.86]],7);k.box(0x7a4e1c,0,1.265,-.05,.46,.03,.11);k.within(0,1.48,-.05,{rx:0},()=>coin(k,0,0,0,.24))
 })
 // Coins and gold bars heaped at its feet.
 for(let i=0;i<34;i++){const a=i*2.4,r=.62+.45*((i*7)%10)/10;k.pole(i%2?gold:pale,b.x+r*Math.cos(a),.73+.03*(i%3),b.z+r*Math.sin(a),.1,.035,{rx:.12*Math.sin(i),rz:.12*Math.cos(i)})}
}
function lounge(k:Joiner){
 for(const s of interior('exchange').stands.filter(s=>s.id==='sofa'))k.within(s.x,0,s.z,{},()=>{k.box(green,0,.3,0,2.9,.34,.95,undefined,.12);k.box(0x2b8a72,0,.72,.38,2.9,.72,.24,undefined,.1);for(const e of [-1,1]){k.box(green,e*1.4,.5,0,.24,.56,.95,undefined,.1);k.box(0xf5c95a,e*.75,.62,.18,.44,.38,.16,{rz:e*.12},.08);for(const z of [-.35,.35])k.pole(gold,e*1.25,.07,z,.05,.14)}})
 const {x,z}=interior('exchange')
 // A taller back wall supports the price-board glossary, ornamental
 // cornice and coin hangers. The open dollhouse front is unchanged.
 k.box(0xf7ecd2,0,3.7,-z-.09,x*2,.8,.16)
 k.box(wood,0,4.075,-z+.015,x*2,.15,.17)
 // Marble pillars with gilt caps, bunting of coins between them.
 for(const s of [-1,1])for(const pz of [-3.6,1.2,4.4]){k.within(s*(x-.25),0,pz,{},()=>{k.box(0xe9dcc0,0,.12,0,.62,.24,.62);lathe(k,0xfff8ea,0,.2,0,[[.25,0],[.22,.1],[.2,2.78],[.25,2.93]],16);k.box(gold,0,3.2,0,.62,.14,.62)})}
 for(let i=0;i<13;i++){const px=-x+1+i*(x*2-2)/12;k.pole(wood,px,3.82-.12*Math.sin(i*Math.PI/12),-z+.3,.012,.3);coin(k,px,3.6-.12*Math.sin(i*Math.PI/12),-z+.34,.13)}
}
function lights(root:T.Object3D,k:Joiner,up:boolean){
 const b=at(up?'rise':'fall'),s=Math.sign(b.x),c=document.createElement('canvas');c.width=768;c.height=560
 k.within(b.x,0,b.z,{ry:-s*Math.PI/2},()=>{k.box(0x24343a,0,1.6,-.12,3.1,2.45,.3,undefined,.06);for(const e of [-1,1]){k.box(gold,e*1.55,1.6,-.02,.1,2.6,.2);k.box(wood,e*1.2,.2,-.12,.3,.4,.8)}for(const y of [.36,2.84])k.box(gold,0,y,-.02,3.2,.1,.2);k.box(green,0,.3,.42,2.7,.6,.34);for(let i=0;i<9;i++)k.ball([0xff8a78,pale,0x8fd0ff][i%3]!,(i-4)*.28,.63,.42,.06)})
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(3,2.28),new T.MeshBasicMaterial({map}));m.position.set(b.x-s*.05,1.6,b.z);m.rotation.y=-s*Math.PI/2;m.name=up?'risers':'fallers';root.add(m)
 let shown=-1
 return (now:number)=>{
  const minute=Math.floor(now/10000);if(minute===shown)return;shown=minute
  const g=c.getContext('2d')!,rows=listings.map((l,i)=>({l,d:change(i,now),p:price(i,now)})).sort((p,q)=>up?q.d-p.d:p.d-q.d).slice(0,6),ink=up?'#ff9b8a':'#8fc4ff'
  g.fillStyle='#16282c';g.fillRect(0,0,768,560);g.textBaseline='middle';g.textAlign='center';g.fillStyle=ink;g.font='bold 46px Jua,sans-serif';g.fillText(up?'▲ 지금 오르는 종목':'▼ 지금 내리는 종목',384,46)
  rows.forEach(({l,d,p},i)=>{const y=126+i*76;g.fillStyle=i%2?'#1c3338':'#21404a';g.fillRect(16,y-33,736,66);g.fillStyle=l.color;g.beginPath();g.arc(48,y,14,0,7);g.fill();g.textAlign='left';g.fillStyle='#fff4d8';g.font='bold 36px Jua,sans-serif';g.fillText(l.name,78,y,310);g.textAlign='right';g.fillText(p.toLocaleString('ko'),545,y);g.fillStyle=ink;g.fillText((d>0?'+':'')+(d*100).toFixed(1)+'%',738,y)})
  map.needsUpdate=true
 }
}
// One long ribbon of prices slides round the hall above everybody's heads.
function ticker(root:T.Object3D){
 const {x,z}=interior('exchange'),c=document.createElement('canvas');c.width=4096;c.height=64
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;map.repeat.x=.55
 const m=new T.Mesh(new T.PlaneGeometry(x*2-.5,.34),new T.MeshBasicMaterial({map}));m.position.set(0,.8,-z+.17);root.add(m)
 let shown=-1
 return (now:number,t:number)=>{
  map.offset.x=t*.012%1
  const minute=Math.floor(now/60000);if(minute===shown)return;shown=minute
  const g=c.getContext('2d')!;g.fillStyle='#101c20';g.fillRect(0,0,4096,64);g.textBaseline='middle';g.font='bold 34px Jua,sans-serif'
  for(let n=0;n<13;n++){const i=(n*7+minute)%listings.length,d=change(i,now),u=12+n*314;g.fillStyle='#ffe7ab';g.fillText(listings[i]!.name,u,33,170);g.fillStyle=d>=0?'#ff9b8a':'#8fc4ff';g.fillText((d>=0?'▲':'▼')+Math.abs(d*100).toFixed(1)+'%',u+182,33,120)}
  map.needsUpdate=true
 }
}
export function tradingFloor(scene:T.Scene,root:T.Group,k:Joiner){
 pig(k);lounge(k);const up=lights(root,k,true),down=lights(root,k,false),ribbon=ticker(root),b=at('pig'),sparkle=group(root)
 const {x,z}=interior('exchange');wallSign(root,'꾸익 거래소',3,.5,0,3.78,-z+.22,['#fff6df','#e8b14a','#1f6a58'])
 const rain=drift(sparkle,new T.CylinderGeometry(1,1,.22,14).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:gold,emissive:0x8a5a10,emissiveIntensity:.5,metalness:.35,roughness:.35}),24,(o,i,t)=>{const u=(t*.11+i*.137)%1,a=i*2.4;o.position.set(b.x+1.2*Math.cos(a),3.9-3.1*u,b.z+1.1*Math.sin(a));o.rotation.set(t*2+i,t*3+i*2,0);o.scale.setScalar(.09*Math.min(1,8*(1-u)))})
 for(const [px,pz,c] of [[0,3.4,0xffdf9a],[-x+2.2,0,0xffb8a0],[x-2.2,0,0xa8d4ff]] as const){const l=new T.PointLight(c,9,8,1.6);l.position.set(px,3.2,pz);scene.add(l)}
 return (t:number)=>{const now=islandNow();up(now);down(now);ribbon(now,t);rain(t)}
}
