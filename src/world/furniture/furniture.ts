import {placeStep,turnStep} from './furniture-stock.js'
import type {HousePlan} from '../homes/house-plan.ts'
import type {Settlement} from '../land/settlement.ts'
import {extraFurniture} from '../homes/appliances.ts'
import {themeFurniture} from '../homes/theme-furniture.ts'
import {isRug} from './furniture-sets.ts'
import {roomTarget} from '../homes/room-activities.ts'

// Append only. Each entry in furniture is one purchased unit.
export const furnishings=[
 {name:'복숭아 소파',price:230,w:2.6,d:1.44,color:0xed8696},
 {name:'새싹 화분',price:65,w:1.36,d:1.12,color:0x96c956},
 {name:'달토끼 조명',price:145,w:1.12,d:1.12,color:0xffcf6b},
 {name:'딸기 스툴',price:80,w:1.24,d:1.24,color:0xdf4c50},
 {name:'산호초 어항',price:360,w:2,d:1.12,color:0x5dbac4},
 {name:'단풍 축음기',price:430,w:1.56,d:1.62,color:0xc78044},
 {name:'편지 책상',price:245,w:2.18,d:2.75,color:0x4eab98},
 {name:'밤하늘 피아노',price:770,w:2.55,d:2.75,color:0x535c95},
 ...extraFurniture,...themeFurniture
] as const
export type RoomPiece={index:number,x:number,z:number,turn:number}
export const pieceKey=(pieces:RoomPiece[],piece:RoomPiece)=>piece.index+furnishings.length*pieces.slice(0,pieces.indexOf(piece)).filter(p=>p.index===piece.index).length
type Point={x:number,z:number}
const item=(i:number)=>Number.isInteger(i)&&i>=0&&i<furnishings.length
export function validFurniture(v:unknown):v is number[]{
 return Array.isArray(v)&&v.length<=420&&Object.keys(v).length===v.length&&v.every(item)
}
export function furnitureAvailable(index:number,epochMs:number,chapters:number):string{
 if(!item(index))return '가구를 골라 줘.'
 if(index===19){
  const month=new Date(epochMs+9*3600000).getUTCMonth()
  if(![11,0,1].includes(month))return '겨울 한정 · 한국 시간 12월부터 2월까지 만나요.'
 }
 if(index===20&&(!Number.isSafeInteger(chapters)||chapters<1))return '이야기 1장을 마치면 받을 수 있는 축제 선물이야.'
 return ''
}
export function buyFurniture(home:Settlement,index:number,epochMs=Date.now(),chapters=0){
 if((home.furniture?.length??0)>=420)return '가구 보관함이 가득 찼어요.'
 if(index===20&&home.furniture?.includes(index))return '축제 선물은 한 번만 받을 수 있어.'
 const unavailable=furnitureAvailable(index,epochMs,chapters)
 if(unavailable)return unavailable
 const cost=furnishings[index]!.price
 if(home.miles<cost)return (cost-home.miles)+'마일 더 필요해.'
 home.miles-=cost
 home.furniture=[...home.furniture??[],index]
 return ''
}
type Box={x:number,z:number,w:number,d:number,c:number,s:number}
// Quarter turns are exact, so rooms saved before free angles fit as they did.
function box(p:RoomPiece,gap=0):Box{
 const {w,d}=furnishings[p.index]!,a=p.turn*Math.PI/2,q=Number.isInteger(p.turn)
 return {x:p.x,z:p.z,w:gap+w/2,d:gap+d/2,c:q?[1,0,-1,0][p.turn]!:Math.cos(a),s:q?[0,1,0,-1][p.turn]!:Math.sin(a)}
}
const reach=(b:Box,nx:number,nz:number)=>b.w*Math.abs(b.c*nx-b.s*nz)+b.d*Math.abs(b.s*nx+b.c*nz)
// Two boxes touch unless one of their four sides separates them.
function meets(a:Box,b:Box){
 for(const {c,s} of [a,b])for(const [nx,nz] of [[c,-s],[s,c]] as const)if(Math.abs((a.x-b.x)*nx+(a.z-b.z)*nz)>=reach(b,nx,nz)+reach(a,nx,nz))return false
 return true
}
const touches=(p:RoomPiece,x:number,z:number,w:number,d:number)=>meets(box(p),{x,z,w,d,c:1,s:0})
export const roomStep=(p:RoomPiece):RoomPiece=>({...p,x:Math.round(p.x*placeStep)/placeStep,z:Math.round(p.z*placeStep)/placeStep,turn:(Math.round(p.turn*turnStep)/turnStep%4+4)%4})
// The nearest place inside the walls.
export function withinRoom(plan:HousePlan,p:RoomPiece){
 const b=box(p),hold=(v:number,most:number)=>{const m=Math.floor(Math.max(0,most-.25)*placeStep)/placeStep;return Math.max(-m,Math.min(m,v))}
 return {...p,x:hold(p.x,plan.width/2-reach(b,1,0)),z:hold(p.z,plan.depth/2-reach(b,0,1))}
}
export function furnitureBlocks(pieces:RoomPiece[],x:number,z:number){
 return pieces.some(p=>!isRug(p.index)&&touches(p,x,z,.43,.43))
}
export function nearestPiece(pieces:RoomPiece[],x:number,z:number,reach=1.19){
 let nearest:RoomPiece|undefined
 for(const p of pieces){
  const b=box(p),u=x-p.x,v=z-p.z
  const distance=Math.hypot(Math.max(0,Math.abs(u*b.c-v*b.s)-b.w),Math.max(0,Math.abs(u*b.s+v*b.c)-b.d))+(isRug(p.index)?.81:0)
  if(distance<reach){nearest=p;reach=distance}
 }
 return nearest
}
export function targetPiece(plan:HousePlan,pieces:RoomPiece[],x:number,z:number,fixed=roomTarget(plan,x,z)){
 if(fixed==='door')return
 const f=fixed&&plan[fixed]
 const reach=f?Math.hypot(Math.max(0,Math.abs(f.x-x)-f.w/2),Math.max(0,Math.abs(f.z-z)-f.d/2)):1.21
 return nearestPiece(pieces,x,z,reach)
}
// Check the actual walking corridors, not just the bounding boxes. A line of
// small stools must not cut off the door or strand someone beside the bed.
function connected(plan:HousePlan,pieces:RoomPiece[],player?:Point){
 const width=2*plan.width+1,height=2*plan.depth+1
 const seen=new Uint8Array(width*height),queue:number[]=[]
 const need=new Set(['bed','dresser','books','tea','fire'] as const)
 const objects=new Set(pieces)
 if(plan.room){need.delete('bed');need.delete('dresser')}
 if(!plan.books)need.delete('books')
 if(!plan.tea)need.delete('tea')
 if(!plan.fire)need.delete('fire')
 let reached=!player
 function visit(i:number){
  if(seen[i])return
  seen[i]=1
  const x=(i%width-plan.width)/2,z=(Math.floor(i/width)-plan.depth)/2
  if(!plan.clear(x,z)||furnitureBlocks(pieces,x,z))return
  if(player&&Math.abs(x-player.x)<.55&&Math.abs(z-player.z)<.55)reached=true
  const target=roomTarget(plan,x,z)
  const piece=targetPiece(plan,pieces,x,z,target)
  if(piece)objects.delete(piece)
  else if(target&&target!=='door')need.delete(target)
  queue.push(i)
 }
 visit((plan.depth+Math.floor(plan.entry*2))*width+plan.width)
 for(let j=0;j<queue.length;j++){
  if(reached&&!need.size&&!objects.size)return true
  const n=queue[j]!
  visit(n+1);visit(n-1);visit(n+width);visit(n-width)
 }
 return reached&&!need.size&&!objects.size
}
export function canPlace(plan:HousePlan,pieces:RoomPiece[],p:RoomPiece,player?:Point){
 if(!p||!item(p.index)||typeof p.turn!=='number'||!Number.isInteger(p.turn*turnStep)||p.turn<0||p.turn>=4||
  !Number.isInteger(p.x*placeStep)||!Number.isInteger(p.z*placeStep)||typeof p.x!=='number'||typeof p.z!=='number')return false
 const mine=box(p),dx=reach(mine,1,0),dz=reach(mine,0,1),grown=box(p,.06)
 if(Math.abs(p.x)+dx>plan.width/2-.24||Math.abs(p.z)+dz>plan.depth/2-.24||
   touches(p,0,plan.entry,1.3,.82)||player&&touches(p,player.x,player.z,.55,.55))return false
 for(const fixed of plan.pieces){
  if(fixed&&touches(p,fixed.x,fixed.z,fixed.w/2+.08,fixed.d/2+.08))return false
 }
 if(!plan.room&&touches(p,plan.dresser.x,plan.dresser.z+1.39,1.55,.66))return false
 if(pieces.some(other=>(other.x===p.x&&other.z===p.z&&other.index===p.index)||!isRug(p.index)&&!isRug(other.index)&&meets(box(other),grown)))return false
 return connected(plan,[...pieces,p],player)
}
export function firstSpace(plan:HousePlan,pieces:RoomPiece[],index:number,player?:Point){
 if(!item(index)||pieces.length>=70)return
 // Preferred spots leave walkways between early purchases.
 const [u,v]=([[0,0],[-.4,.29],[.188,-.073],[-.15,.19],[.233,-.29],[.356,.306],[-.325,.05],[-.146,-.253],[-.325,-.304],[.19,.21],[0,.186],[.38,-.14],[.426,.149],[.04,.18],[-.152,-.41],[-.436,.16],[.18,-.208],[.348,-.239],[-.101,-.291],[-.303,.32],[.26,.347]] as const)[index]??[0,0]
 const compact=plan.width===13&&index===2
 const cx=compact?1:u*plan.width,cz=compact?-1.5:v*plan.depth
 const points:RoomPiece[]=[]
 for(let x=1-plan.width;x<plan.width;x++)for(let z=1-plan.depth;z<plan.depth;z++)
  points.push({index,x:x/2,z:z/2,turn:0})
 points.sort((p,q)=>(p.x-cx)**2+(p.z-cz)**2-(q.x-cx)**2-(q.z-cz)**2)
 return points.find(p=>canPlace(plan,pieces,p,player))
}
export function roomPieces(raw:unknown,plan:HousePlan,owned:number[]){
 const pieces:RoomPiece[]=[]
 if(Array.isArray(raw))for(const p of raw.slice(0,70)){
  if(!p||pieces.filter(q=>q.index===p.index).length>=owned.filter(i=>i===p.index).length||!canPlace(plan,pieces,p))continue
  const {index,x,z,turn}=p
  pieces.push({index,x,z,turn})
 }
 return pieces
}
