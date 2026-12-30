import {islandNow} from '../../island-time.ts'
import {roomStaff} from '../staff/work-motions.ts'
import * as T from 'three'
import {interior} from '../../world/shops/shop-interiors.ts'
import {change,headlines,listings,price} from '../../world/shops/stock-market.ts'
import {group} from '../pets/toys.ts'
import {joiner} from '../parts/house-kit.ts'
import {shopRoom,wallSign,type RoomLook} from './shop-room.ts'
import {counter,shelfOn,type ShopScene} from './shop-goods.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {tradingFloor} from './exchange-hall.ts'

const look:RoomLook={floor:'tile',floorColors:[0xf3e6cb,0xcfe0d2],wall:0xf7ecd2,stripe:0xf1e2c0,panel:0x2f7a66,trim:0x7b4a33,rug:[0xf5e9c8,0x1f7560,0xd9b25a],back:0x33544c,windows:[-8.6,8.6]}
const gold=0xe8b14a,wood=0x7b4a33,cream=0xfff0d0,ink='#fff4d8'
const share=(n:number)=>(n>0?'▲ ':n<0?'▼ ':'– ')+Math.abs(n*100).toFixed(1)+'%'
// The wall of prices is one canvas, repainted only when the minute turns.
function bigBoard(root:T.Object3D,w:number,h:number,y:number,z:number){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(0,y,z);root.add(m)
 // Ten companies at a time; the board turns over every eight seconds.
 const per=10,pages=Math.ceil(listings.length/per);let shown=-1
 return (now:number)=>{
  const at=Math.floor(now/8000);if(at===shown)return
  shown=at
  const g=c.getContext('2d')!,rows=per/2,page=at%pages,top=64,step=(c.height-top-62)/rows
  g.fillStyle='#243f3a';g.fillRect(0,0,c.width,c.height)
  g.fillStyle='#2f534c';g.fillRect(0,0,c.width,top)
  g.textBaseline='middle';g.textAlign='left';g.fillStyle='#ffd57a';g.font='bold 34px Jua,sans-serif';g.fillText('오늘의 시세',28,top/2+2)
  g.textAlign='right';g.fillStyle='#bfe0d2';g.font='bold 25px Jua,sans-serif';g.fillText(page+1+' / '+pages+' · 단위 마일',c.width-28,top/2+2)
  listings.slice(page*per,page*per+per).forEach((s,n)=>{
   const i=page*per+n,x=Math.floor(n/rows)*512,row=top+8+(n%rows)*step,mid=row+step/2,d=change(i,now)
   if(n%rows%2===0){g.fillStyle='#29483f';g.fillRect(x+10,row+2,492,step-4)}
   g.fillStyle=s.color;g.beginPath();g.arc(x+38,mid,11,0,7);g.fill()
   g.textAlign='left';g.fillStyle=ink;g.font='bold 30px Jua,sans-serif';g.fillText(s.name,x+60,mid+1,190)
   g.textAlign='right';g.font='bold 33px Jua,sans-serif';g.fillText(price(i,now).toLocaleString('ko'),x+352,mid+1)
   g.font='bold 27px Jua,sans-serif';g.fillStyle=d>.0005?'#ff9b8a':d<-.0005?'#8fc4ff':'#d8d2be';g.fillText(share(d),x+494,mid+1)
  })
  g.fillStyle='#1b312d';g.fillRect(0,c.height-50,c.width,50)
  g.textAlign='left';g.fillStyle='#ffe7ab';g.font='bold 25px Jua,sans-serif';g.fillText('소식  '+headlines(now,1)[0]!.text,26,c.height-24,c.width-52)
  map.needsUpdate=true
 }
}
export function exchangeRoom():ShopScene{
 const {x,z,stands}=interior('exchange'),{scene,light}=shopRoom(211,look,x,z),root=group(scene),k=joiner(151)
 const front=-4.7,top=counter(k,0,front,2.1,0x2b7a66,0xf0d9a4),board=bigBoard(root,8.4,2.3,2.2,-z+.15)
 // Board frame with brass corners.
 for(const y of [.98,3.42])k.box(gold,0,y,-z+.1,8.8,.15,.2)
 for(const s of [-1,1]){k.box(gold,s*4.34,2.2,-z+.1,.15,2.5,.2);for(const e of [-1,1])k.ball(0xfff0b8,s*4.34,2.2+e*1.22,-z+.23,.13)}
 // Counter: brass scales, a ledger, stacked coins and the opening bell.
 k.pole(gold,-1.45,top+.03,front-.45,.13,.05);k.pole(gold,-1.45,top+.27,front-.45,.022,.48);k.box(gold,-1.45,top+.5,front-.45,.62,.03,.03,{rz:.07})
 for(const s of [-1,1]){const g=new T.LatheGeometry([[0,0],[.12,.02],[.15,.07],[.13,.065],[0,.03]].map(([r,h])=>new T.Vector2(r!,h!)),16);k.put(g,0xf2cf7a,-1.45+s*.3,top+.2+s*.02,front-.45);g.dispose();for(const e of [-1,1])k.pole(gold,-1.45+s*.3+e*.06,top+.38+s*.02,front-.45,.006,.28,{rz:e*.4})}
 k.ball(0x7a4a2b,-1.15,top+.29,front-.45,.05,.06,.05);for(let i=0;i<3;i++)k.pole(0xf2c65f,-1.75,top+.24+i*.025,front-.45,.05,.022)
 k.box(0x8c3a3a,.35,top+.03,front-.38,.62,.05,.44);for(const s of [-1,1])k.box(0xfff8e4,.35+s*.145,top+.07,front-.38,.28,.04,.4,{rz:-s*.08})
 for(let i=0;i<5;i++)for(const s of [-1,1])k.box(0x9a8f7a,.35+s*.145,top+.095,front-.52+i*.07,.2,.004,.012,{rz:-s*.08})
 for(const [px,n] of [[1.1,5],[1.32,8],[1.22,3]] as const)for(let i=0;i<n;i++)k.pole(i%2?0xf2c65f:0xe3ad3f,px+.008*Math.sin(i*3),top+.02+i*.035,front-.42+(n===3?.22:0),.095,.032)
 {const g=new T.LatheGeometry([[0,.24],[.05,.23],[.09,.17],[.11,.06],[.16,0],[0,0]].map(([r,h])=>new T.Vector2(r!,h!)),18);k.put(g,gold,1.78,top+.05,front-.42);g.dispose();k.box(wood,1.78,top+.025,front-.42,.42,.05,.32);k.ball(gold,1.78,top+.31,front-.42,.035)}
 // Ledger shelves either side of the board.
 for(const s of [-1,1])for(const [j,y] of [1.42,2.1].entries()){
  shelfOn(k,s*5.55,y,-z,1.45,0xb77f4c)
  for(let i=0;i<9;i++){const h=.32+.09*k.roll();k.box([0x1f6a58,0xb4483f,0xe3b35a,0x3f6f8f,0x7a5a86][(i*2+j)%5]!,s*5.55-.58+i*.135,y+.04+h/2,-z+.2,.115,h,.25,{rz:i===8?-.16:0});k.box(gold,s*5.55-.58+i*.135,y+.04+h*.72,-z+.33,.09,.022,.012)}
 }
 // A giant golden acorn on a drum: the exchange's lucky charm.
 const a=stands.find(s=>s.id==='acorn')!
 k.pole(0x2b7a66,a.x,.16,a.z,.72,.32);k.pole(cream,a.x,.35,a.z,.64,.08);for(let i=0;i<16;i++)k.ball(gold,a.x+.725*Math.cos(i*Math.PI/8),.16,a.z+.725*Math.sin(i*Math.PI/8),.035)
 {const nut=new T.LatheGeometry([[0,0],[.1,.05],[.36,.3],[.5,.62],[.52,.86],[.48,.98],[0,.98]].map(([r,h])=>new T.Vector2(r!,h!)),28);k.put(nut,0xf0bb4c,a.x,.38,a.z,{rz:.08},0,p=>.94+.16*Math.max(0,Math.cos(Math.atan2(p.z,p.x)-2.2)));nut.dispose()
  const cap=new T.LatheGeometry([[.5,.9],[.6,.95],[.6,1.05],[.46,1.24],[.22,1.36],[.08,1.39],[.06,1.56],[0,1.56]].map(([r,h])=>new T.Vector2(r!,h!)),28);k.put(cap,0xc98a35,a.x,.38,a.z,{rz:.08},0,p=>.88+.16*Math.abs(Math.sin(Math.atan2(p.z,p.x)*9+p.y*14)));cap.dispose()}
 // Newspaper stand with folded copies.
 const n=stands.find(s=>s.id==='news')!
 k.box(wood,n.x,.42,n.z,1.1,.84,.86);k.box(0xa9703f,n.x,.44,n.z+.44,.92,.62,.03);k.within(n.x,1.02,n.z,{rx:.42},()=>{k.box(0xa9703f,0,-.06,0,1.16,.07,.92);k.box(wood,0,.02,.45,1.16,.12,.05)
  for(const s of [-1,1])for(let i=0;i<4;i++)k.box(i%2?0xf4ecd8:0xfffaf0,s*.27,.005+i*.022,.0,.44,.02,.62,{ry:.03*Math.sin(i*4+s)})
  for(const s of [-1,1]){k.box(0x3f3a3a,s*.27,.096,-.22,.34,.004,.07);k.box(0x9ab8a8,s*.27-.08,.096,-.04,.17,.004,.2);for(let i=0;i<4;i++)k.box(0x9a948a,s*.27+.1,.096,-.11+i*.05,.13,.004,.016);for(let i=0;i<3;i++)k.box(0x9a948a,s*.27,.096,.12+i*.055,.34,.004,.016)}})
 // A desk with a ticker machine under its glass bell, paper curling down.
 const d=stands.find(s=>s.id==='desk')!
 k.box(0xa9703f,d.x,.8,d.z,1.42,.09,1.12);for(const s of [-1,1])for(const e of [-1,1])k.box(wood,d.x+s*.58,.38,d.z+e*.44,.12,.78,.12);k.box(wood,d.x,.66,d.z+.5,1.2,.18,.05);k.ball(gold,d.x,.66,d.z+.54,.03)
 k.pole(0x2b2f36,d.x-.2,.9,d.z-.1,.27,.12);k.pole(gold,d.x-.2,1.02,d.z-.1,.1,.16,{rx:Math.PI/2});for(const s of [-1,1])k.pole(gold,d.x-.2+s*.14,1.02,d.z-.1,.055,.05,{rz:Math.PI/2})
 k.tube(0xfffaf0,.022,[[d.x-.05,.98,d.z-.02],[d.x+.2,.96,d.z+.16],[d.x+.36,.88,d.z+.3],[d.x+.24,.865,d.z+.44],[d.x+.46,.865,d.z+.5]],4)
 k.box(0x1f6a58,d.x+.36,.87,d.z-.28,.42,.035,.32,{ry:.2});k.box(0xfff8e4,d.x+.36,.892,d.z-.28,.34,.012,.25,{ry:.2})
 const fern=stands.find(s=>s.id==='plant')!
 k.pot(0xd9bd8c,0x4d9450,0xffc55f,fern.x,fern.z,1.9);for(const s of [-1,1])k.pot(0xd9bd8c,0x4d9450,0xff9a7a,s*(x-1),z-1.8,1.4)
 // Rope posts lead up to the counter.
 for(const s of [-1,1])for(const [i,pz] of [-3.15,-2.05].entries()){k.pole(gold,s*2.55,.05,pz,.17,.06);k.pole(gold,s*2.55,.48,pz,.028,.86);k.ball(gold,s*2.55,.94,pz,.055);if(i)k.tube(0xb4483f,.03,[[s*2.55,.84,-3.15],[s*2.55,.68,-2.6],[s*2.55,.84,-2.05]],7)}
 const shine=tradingFloor(scene,root,k)
 root.add(k.bake('exchange-fittings'))
 const bell=new T.Mesh(new T.LatheGeometry([[.3,0],[.3,.29],[.285,.36],[.22,.43],[.12,.47],[0,.49]].map(([r,h])=>new T.Vector2(r!,h!)),24),new T.MeshStandardMaterial({color:0xe4fbff,transparent:true,opacity:.2,roughness:.1,depthWrite:false,side:T.DoubleSide}));bell.position.set(d.x-.2,.94,d.z-.1);root.add(bell)
 wallSign(root,'섬 신문',.8,.34,n.x,.46,n.z+.462,['#fff5dc','#7b4a33','#5b3a2c'])
 const keeper=animalFigure(root,'owl');keeper.model.position.set(0,.24,-5.95)
 board(islandNow())
 return {scene,light,tick(t,visitor){roomStaff(keeper,'exchange',t,visitor);board(islandNow());shine(t)}}
}
