import * as T from 'three'
import {boksulCardArt,colors} from './boksul-card-art.ts'
import {cardRank,suitText,type Card,type Suit} from '../../../world/cards/rules/standard-cards.ts'
import {hwatu} from '../../../world/cards/rules/gostop.ts'
import {gemCard} from '../../../world/cards/rules/fair-cards.ts'

// Every face of a deck is painted into one texture, so a whole table of cards
// shares a material and each card costs a single draw.
export type Deck='boksul'|'hwatu'|'gem'
export const cell={w:200,h:280,columns:10,size:2048}
const ids:Record<Deck,string[]>={
 boksul:[...(['S','H','D','C'] as const).flatMap(s=>Array.from({length:13},(_,i)=>s+(i+1))),'J0','J14'],
 hwatu:hwatu.map(c=>String(c.id)),
 gem:Array.from({length:36},(_,i)=>String(i))
}
export const faceId=(c:Card)=>c.suit+c.rank
const parse=(id:string):Card=>({suit:id[0] as Suit,rank:Number(id.slice(1))})
// Cell 0 is the back; an unknown or hidden face always resolves to it.
export function faceCell(deck:Deck,id?:string){return id===undefined?0:ids[deck].indexOf(id)+1}
export function cellBounds(n:number){
 const x=n%cell.columns*(cell.w+4)+2,y=Math.floor(n/cell.columns)*(cell.h+4)+2
 return {u0:x/cell.size,u1:(x+cell.w)/cell.size,v0:1-(y+cell.h)/cell.size,v1:1-y/cell.size}
}

type Ctx=CanvasRenderingContext2D
const font=(px:number,weight=800)=>weight+' '+px+'px Jua,ui-rounded,"Apple SD Gothic Neo","Malgun Gothic",sans-serif'
function round(c:Ctx,x:number,y:number,w:number,h:number,r:number){c.beginPath();c.roundRect(x,y,w,h,r)}
function text(c:Ctx,s:string,x:number,y:number,px:number,ink:string,align:CanvasTextAlign='center'){
 c.font=font(px);c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
function mirrored(c:Ctx,draw:()=>void){draw();c.save();c.translate(cell.w,cell.h);c.rotate(Math.PI);draw();c.restore()}
function stock(c:Ctx,top='#fffdf6',low='#f8edd6'){
 const g=c.createLinearGradient(0,0,cell.w*.5,cell.h);g.addColorStop(0,top);g.addColorStop(1,low)
 c.fillStyle=g;c.fillRect(0,0,cell.w,cell.h)
}
const images=new Map<string,Promise<HTMLImageElement>>()
function portrait(card?:Card){
 const key=card?faceId(card):''
 let job=images.get(key)
 if(!job){
  job=new Promise((ok,no)=>{
   const image=new Image()
   image.onload=()=>ok(image);image.onerror=no
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(boksulCardArt(card).replace('<svg ','<svg width="344" height="308" '))
  })
  images.set(key,job)
 }
 return job
}
function back(c:Ctx,deck:Deck,art:HTMLImageElement){
 const [base,line,rim]=deck==='hwatu'?['#b23a3c','#c9504e','#f5cf88']:deck==='gem'?['#5b4a86','#6f5d9d','#f2d28d']:['#2b7f74','#38968a','#f5d592']
 c.fillStyle='#fff8e8';c.fillRect(0,0,cell.w,cell.h)
 c.save();round(c,9,9,cell.w-18,cell.h-18,13);c.clip();c.fillStyle=base;c.fillRect(0,0,cell.w,cell.h)
 // Overlapping wave scales, like stamped wrapping paper.
 c.strokeStyle=line;c.lineWidth=4
 for(let y=0;y<13;y++)for(let x=-1;x<6;x++)for(const r of [21,12]){c.beginPath();c.arc(x*42+(y%2)*21,y*24+12,r,Math.PI,0);c.stroke()}
 c.restore()
 c.strokeStyle=rim;c.lineWidth=4;round(c,15,15,cell.w-30,cell.h-30,10);c.stroke()
 c.fillStyle=rim;c.beginPath();c.arc(100,140,52,0,7);c.fill();c.fillStyle='#fff7e2';c.beginPath();c.arc(100,140,46,0,7);c.fill()
 c.drawImage(art,58,102,84,75)
}
function standard(c:Ctx,id:string,art:HTMLImageElement){
 const card=parse(id),ink=card.suit==='J'?(card.rank===14?'#a8579d':'#465867'):card.suit==='H'?'#cf4d5b':card.suit==='D'?'#d1762f':card.suit==='C'?'#2f7a62':'#2f5a6b'
 stock(c)
 c.strokeStyle=ink+'55';c.lineWidth=3;round(c,12,12,cell.w-24,cell.h-24,12);c.stroke()
 // Large corner index: only this strip shows while the card sits in a fan.
 mirrored(c,()=>{text(c,cardRank(card),35,42,card.rank===10?36:card.suit==='J'?27:43,ink);text(c,suitText(card.suit),35,80,34,ink)})
 c.fillStyle=(card.suit==='J'?ink:colors[card.suit])+'2b';c.beginPath();c.arc(100,140,59,0,7);c.fill()
 c.drawImage(art,37,83,126,113)
}

const night='#2f3f6e'
// One plant or sky motif for each month, drawn from its real growing habit.
const scenes:((c:Ctx)=>void)[]=[
 c=>{for(const [x,y,r] of [[60,150,34],[118,118,40],[150,172,30]] as const){c.fillStyle='#24594a';for(let i=0;i<13;i++){c.save();c.translate(x,y);c.rotate(-Math.PI+i*Math.PI/12);c.fillRect(0,-1.6,r,3.6);c.restore()}}c.strokeStyle='#7c4a30';c.lineWidth=11;c.beginPath();c.moveTo(20,262);c.quadraticCurveTo(84,214,118,122);c.stroke()},
 c=>branch(c,'#6d4537',5,'#e2647c','#ffe27a'),
 c=>branch(c,'#7a5140',5,'#f7a9bd','#e76f8f'),
 c=>{for(const x of [44,86,130,168]){c.strokeStyle='#4d7f58';c.lineWidth=5;c.beginPath();c.moveTo(x,40);c.lineTo(x,82);c.stroke();for(let i=0;i<9;i++){c.fillStyle=i%2?'#8d6cc0':'#ad92d8';c.beginPath();c.ellipse(x+(i%2?7:-7)*(1-i/10),84+i*14,11-i*.8,8,0,0,7);c.fill()}}},
 c=>{c.strokeStyle='#3b7a53';c.lineWidth=8;for(const [x,k] of [[50,-18],[84,-6],[120,8],[156,22]] as const){c.beginPath();c.moveTo(100+(x-100)*.4,258);c.quadraticCurveTo(x,190,x+k,88);c.stroke()}flower(c,82,112,24,'#5d74c9','#ffd66b',3);flower(c,140,146,21,'#6f8ade','#ffd66b',3)},
 c=>{leaves(c,'#3f7c58');flower(c,100,142,47,'#d94a68','#ffd25e',8);flower(c,100,142,30,'#ef7f95','#ffd25e',7)},
 c=>{c.strokeStyle='#6b6a3e';c.lineWidth=5;for(let i=0;i<5;i++){const x=34+i*33;c.beginPath();c.moveTo(100,260);c.quadraticCurveTo(x,190,x,86+i%2*22);c.stroke();for(let j=0;j<7;j++){c.fillStyle=j%3?'#b64c7c':'#79984f';c.beginPath();c.ellipse(x+(j%2?8:-8),96+i%2*22+j*15,8,5,j,0,7);c.fill()}}},
 c=>{c.fillStyle='#4b5e58';c.beginPath();c.moveTo(0,280);c.lineTo(0,204);c.quadraticCurveTo(100,128,200,204);c.lineTo(200,280);c.fill();c.strokeStyle='#8c9a72';c.lineWidth=4;for(let i=0;i<9;i++){c.beginPath();c.moveTo(20+i*20,218);c.quadraticCurveTo(24+i*20,176,40+i*18,164);c.stroke()}},
 c=>{leaves(c,'#4b7a4d');flower(c,78,120,34,'#f0b93a','#c97a24',15);flower(c,132,170,30,'#fff1cf','#d99a2e',15)},
 c=>{c.strokeStyle='#6e4632';c.lineWidth=7;c.beginPath();c.moveTo(16,236);c.quadraticCurveTo(90,190,176,92);c.stroke();for(const [x,y,s,k] of [[60,176,27,'#d9532f'],[106,196,24,'#e98634'],[118,128,30,'#c63e2d'],[164,140,24,'#f0a63b'],[158,84,22,'#dc5b2f']] as const)maple(c,x,y,s,k)},
 c=>{c.strokeStyle='#6b523b';c.lineWidth=9;c.beginPath();c.moveTo(100,262);c.lineTo(100,112);c.stroke();for(const [x,y,s] of [[58,178,40],[144,170,38],[100,116,44]] as const){c.fillStyle='#4f7350';c.beginPath();c.moveTo(x,y+s);c.quadraticCurveTo(x-s*1.35,y,x-s*.45,y-s*.6);c.quadraticCurveTo(x,y-s*.9,x+s*.45,y-s*.6);c.quadraticCurveTo(x+s*1.35,y,x,y+s);c.fill()}for(let i=0;i<5;i++){c.fillStyle='#9777b8';c.beginPath();c.ellipse(78+i*11,72-Math.abs(i-2)*-7,6,11,0,0,7);c.fill()}},
 c=>{c.strokeStyle='#6d87a8';c.lineWidth=3;for(let i=0;i<16;i++){const x=i*31%190+8,y=44+i*47%180;c.beginPath();c.moveTo(x,y);c.lineTo(x-8,y+25);c.stroke()}c.strokeStyle='#55734d';c.lineWidth=5;for(const x of [128,150,172]){c.beginPath();c.moveTo(188,36);c.quadraticCurveTo(x,66,x-8,190);c.stroke()}}
]
function flower(c:Ctx,x:number,y:number,r:number,petal:string,heart:string,n=5){
 c.fillStyle=petal;for(let i=0;i<n;i++){c.save();c.translate(x,y);c.rotate(i*2*Math.PI/n);c.beginPath();c.ellipse(0,-r*.58,Math.min(r*.42,3.3*r/n+4),r*.52,0,0,7);c.fill();c.restore()}
 c.fillStyle=heart;c.beginPath();c.arc(x,y,r*.25,0,7);c.fill()
}
function branch(c:Ctx,wood:string,n:number,petal:string,heart:string){
 c.strokeStyle=wood;c.lineCap='round';c.lineWidth=11;c.beginPath();c.moveTo(18,252);c.quadraticCurveTo(66,150,168,98);c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(72,176);c.quadraticCurveTo(116,190,162,176);c.stroke()
 for(const [x,y,r] of [[48,186,22],[86,142,26],[132,110,24],[168,92,18],[120,184,24],[166,176,19]] as const)flower(c,x,y,r,petal,heart,n)
}
function leaves(c:Ctx,k:string){c.fillStyle=k;for(const [x,y,a] of [[44,196,-.8],[156,206,.8],[50,92,.7],[152,86,-.7],[100,224,0]] as const){c.beginPath();c.ellipse(x,y,16,40,a,0,7);c.fill()}}
function maple(c:Ctx,x:number,y:number,s:number,k:string){
 c.fillStyle=k;c.beginPath()
 for(let i=0;i<14;i++){const a=-Math.PI/2+i*Math.PI/7,r=i%2?s*.42:s*(i===6||i===8?.6:1);c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}
 c.closePath();c.fill()
}
function flowerCard(c:Ctx,id:string,art:HTMLImageElement){
 const card=hwatu[Number(id)]!
 c.fillStyle='#b8393c';c.fillRect(0,0,cell.w,cell.h)
 c.save();round(c,11,11,cell.w-22,cell.h-22,9);c.clip();stock(c,'#fffaf0','#f6e8cc')
 if(card.kind==='bright'){c.fillStyle=card.month===8?night:'#fbe6b4';c.fillRect(0,0,cell.w,cell.h);c.fillStyle=card.month===8?'#ffeeb0':'#e2543f';c.beginPath();c.arc(128,84,42,0,7);c.fill()}
 scenes[card.month-1]!(c)
 if(card.kind==='ribbon'){
  c.save();c.translate(104,146);c.rotate(-.2);const k=card.ribbon==='blue'?'#3c5fae':'#d13d40'
  c.fillStyle=k;c.fillRect(-23,-84,46,168);c.fillStyle='#fff4d844';c.fillRect(-23,-84,7,168)
  const word=card.ribbon==='red'?'홍단':card.ribbon==='blue'?'청단':card.ribbon==='grass'?'초단':'띠'
  ;[...word].forEach((s,i)=>text(c,s,0,(i-(word.length-1)/2)*42,31,'#fff6e2'));c.restore()
 }
 if(card.kind==='bright'||card.kind==='animal'){c.fillStyle='#fff8e6e8';c.beginPath();c.arc(100,186,55,0,7);c.fill();c.drawImage(art,46,138,108,97)}
 c.restore()
 const label=card.kind==='bright'?'광':card.bird?'고도리':card.kind==='animal'?'열끗':card.double?'쌍피':''
 // The month sits in the corner that stays visible in a fan.
 c.fillStyle='#fffaf0';round(c,15,15,54,42,9);c.fill();text(c,card.month+'월',42,37,24,'#8f2b30')
 if(label){c.font=font(22);const w=c.measureText(label).width+20;c.fillStyle=card.kind==='bright'?'#d13d40':'#4d5a4c';round(c,cell.w-w-15,cell.h-51,w,36,9);c.fill();text(c,label,cell.w-w/2-15,cell.h-32,22,'#fff8e6')}
}
export const gemTones=[['#ffe08a','#e9a838','#8d5420'],['#a9ecf1','#3f9cc6','#1f5f85'],['#cfe99c','#6db06b','#336d47'],['#e2c8fb','#9d7ccb','#5e3f8c']] as const
export function jewelPath(c:Ctx,color:number,x:number,y:number,r:number){
 const [light,mid,dark]=gemTones[color]!,n=[3,6,8,4][color]!,start=color===0?Math.PI/2:-Math.PI/2+(color===2?Math.PI/8:0)
 const ring=(k:number)=>Array.from({length:n},(_,i)=>[x+r*k*Math.cos(start+i*2*Math.PI/n),y+r*k*Math.sin(start+i*2*Math.PI/n)] as const)
 const outer=ring(1),inner=ring(.55)
 outer.forEach((p,i)=>{const j=(i+1)%n;c.fillStyle=i%3===0?light:i%3===1?mid:dark;c.beginPath();c.moveTo(...p);c.lineTo(...outer[j]!);c.lineTo(...inner[j]!);c.lineTo(...inner[i]!);c.fill()})
 c.fillStyle=light;c.beginPath();inner.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.fill()
 c.strokeStyle=dark;c.lineWidth=2.5;c.lineJoin='round';c.beginPath();outer.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.stroke()
}
function workshop(c:Ctx,id:string,art:HTMLImageElement){
 const card=gemCard(Number(id)),[light,mid,dark]=gemTones[card.color]!
 stock(c,'#fffaf0',light)
 c.save();round(c,11,58,cell.w-22,130,12);c.clip();const g=c.createLinearGradient(0,58,0,188);g.addColorStop(0,'#fdf0cf');g.addColorStop(1,mid);c.fillStyle=g;c.fillRect(0,58,cell.w,130)
 c.fillStyle=dark+'66';c.beginPath();c.moveTo(0,188);c.lineTo(0,150);c.quadraticCurveTo(56,112,104,148);c.quadraticCurveTo(156,108,200,150);c.lineTo(200,188);c.fill();c.drawImage(art,46,78,108,97);c.restore()
 text(c,card.points+'점',50,35,38,dark);jewelPath(c,card.color,cell.w-38,34,22)
 const cost=card.cost.map((n,i)=>[n,i] as const).filter(([n])=>n)
 cost.forEach(([n,i],k)=>{const x=100+(k-(cost.length-1)/2)*61;c.fillStyle='#fffaf0';round(c,x-29,199,58,66,14);c.fill();jewelPath(c,i,x-11,232,16);text(c,String(n),x+15,233,32,'#4c3a33')})
}

type Atlas={material:T.MeshStandardMaterial,ready:Promise<void>}
const atlases=new Map<Deck,Atlas>()
export function cardAtlas(deck:Deck):Atlas{
 const old=atlases.get(deck);if(old)return old
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.62})
 material.name='cards-'+deck
 let ready=Promise.resolve()
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=cell.size
  const c=canvas.getContext('2d')!;c.fillStyle='#fff6e2';c.fillRect(0,0,cell.size,cell.size)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;material.map=map
  const art=(id:string)=>deck==='boksul'?parse(id):deck==='gem'?{suit:(['D','S','C','H'] as const)[Number(id)%4]!,rank:[1,6,11][gemCard(Number(id)).points-1]!+Math.floor(Number(id)/12)%3}:
   {suit:(['H','D','C','S'] as const)[Math.floor(Number(id)/16)%4]!,rank:Number(id)%13+1}
  const paint=async(id:string|undefined,n:number)=>{
   const image=await portrait(id===undefined?undefined:art(id))
   const x=n%cell.columns*(cell.w+4)+2,y=Math.floor(n/cell.columns)*(cell.h+4)+2
   c.save();c.beginPath();c.rect(x-2,y-2,cell.w+4,cell.h+4);c.clip();c.translate(x,y)
   if(id===undefined)back(c,deck,image);else(deck==='boksul'?standard:deck==='hwatu'?flowerCard:workshop)(c,id,image)
   c.restore()
  }
  // One upload when the deck is finished, not one for every face.
  ready=Promise.all([undefined,...ids[deck]].map(paint)).then(()=>{map.needsUpdate=true})
 }
 const made={material,ready};atlases.set(deck,made);return made
}
