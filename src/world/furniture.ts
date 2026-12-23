import type {HousePlan} from './house-plan.ts'
import type {Settlement} from './settlement.ts'
import {roomTarget} from './room-activities.ts'

// Append only. Purchased designs are account unlocks, and each room retains
// its own arrangement just like its floor and wallpaper.
export const furnishings=[
 {name:'복숭아 소파',price:230,w:2.6,d:1.44,color:0xed8696},
 {name:'새싹 화분',price:65,w:1.36,d:1.12,color:0x96c956},
 {name:'달토끼 조명',price:145,w:1.12,d:1.12,color:0xffcf6b},
 {name:'딸기 스툴',price:80,w:1.24,d:1.24,color:0xdf4c50},
 {name:'산호초 어항',price:360,w:2,d:1.12,color:0x5dbac4},
 {name:'단풍 축음기',price:430,w:1.56,d:1.62,color:0xc78044},
 {name:'편지 책상',price:245,w:2.18,d:1.58,color:0x4eab98},
 {name:'밤하늘 피아노',price:770,w:2.55,d:1.34,color:0x535c95}
] as const
export type RoomPiece={index:number,x:number,z:number,turn:number}
type Point={x:number,z:number}
const item=(i:number)=>Number.isInteger(i)&&i>=0&&i<furnishings.length
export function validFurniture(v:unknown):v is number[]{
 return Array.isArray(v)&&v.length<=furnishings.length&&new Set(v).size===v.length&&v.every(item)
}
export function buyFurniture(home:Settlement,index:number){
 if(!item(index))return '가구를 골라 줘.'
 if(home.furniture?.includes(index))return '이미 가진 가구야. 집 꾸미기에서 꺼낼 수 있어.'
 const cost=furnishings[index]!.price
 if(home.miles<cost)return (cost-home.miles)+'마일 더 필요해.'
 home.miles-=cost
 home.furniture=[...home.furniture??[],index]
 return ''
}
function touches(p:RoomPiece,x:number,z:number,dx:number,dz:number){
 const {w,d}=furnishings[p.index]!
 return Math.abs(p.x-x)<dx+(p.turn%2?d:w)/2&&Math.abs(p.z-z)<dz+(p.turn%2?w:d)/2
}
export function furnitureBlocks(pieces:RoomPiece[],x:number,z:number){
 return pieces.some(p=>touches(p,x,z,.43,.43))
}
// Check the actual walking corridors, not just the bounding boxes. A line of
// small stools must not cut off the door or strand someone beside the bed.
function connected(plan:HousePlan,pieces:RoomPiece[],player?:Point){
 const width=2*plan.width+1,height=2*plan.depth+1
 const seen=new Uint8Array(width*height),queue:number[]=[]
 const need=new Set(['bed','dresser','books','tea','fire'] as const)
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
  if(target&&target!=='door')need.delete(target)
  queue.push(i)
 }
 visit((plan.depth+Math.floor(plan.entry*2))*width+plan.width)
 for(let j=0;j<queue.length;j++){
  if(reached&&!need.size)return true
  const n=queue[j]!
  visit(n+1);visit(n-1);visit(n+width);visit(n-width)
 }
 return reached&&!need.size
}
export function canPlace(plan:HousePlan,pieces:RoomPiece[],p:RoomPiece,player?:Point){
 if(!p||!item(p.index)||!Number.isInteger(p.turn)||p.turn<0||p.turn>3||
  !Number.isInteger(p.x*2)||!Number.isInteger(p.z*2)||typeof p.x!=='number'||typeof p.z!=='number')return false
 const {w,d}=furnishings[p.index]!,dx=(p.turn%2?d:w)/2,dz=(p.turn%2?w:d)/2
 if(Math.abs(p.x)+dx>plan.width/2-.24||Math.abs(p.z)+dz>plan.depth/2-.24||
   touches(p,0,plan.entry,1.3,.82)||player&&touches(p,player.x,player.z,.55,.55))return false
 for(const fixed of [plan.bed,plan.dresser,plan.books,plan.tea,plan.fire]){
  if(fixed&&touches(p,fixed.x,fixed.z,fixed.w/2+.08,fixed.d/2+.08))return false
 }
 if(touches(p,plan.dresser.x,plan.dresser.z+1.39,1.55,.66))return false
 if(pieces.some(other=>other.index===p.index||touches(other,p.x,p.z,dx+.06,dz+.06)))return false
 return connected(plan,[...pieces,p],player)
}
export function firstSpace(plan:HousePlan,pieces:RoomPiece[],index:number,player?:Point){
 if(!item(index)||pieces.some(p=>p.index===index))return
 const points:RoomPiece[]=[]
 for(let x=1-plan.width;x<plan.width;x++)for(let z=1-plan.depth;z<plan.depth;z++)
  points.push({index,x:x/2,z:z/2,turn:0})
 points.sort((p,q)=>p.x*p.x+p.z*p.z-q.x*q.x-q.z*q.z)
 return points.find(p=>canPlace(plan,pieces,p,player))
}
export function roomPieces(raw:unknown,plan:HousePlan,owned:number[]){
 const pieces:RoomPiece[]=[]
 if(Array.isArray(raw))for(const p of raw.slice(0,furnishings.length)){
  if(!p||!owned.includes(p.index)||!canPlace(plan,pieces,p))continue
  const {index,x,z,turn}=p
  pieces.push({index,x,z,turn})
 }
 return pieces
}
