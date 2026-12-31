import {weatherAge,sandStrength} from '../sky/island-weather.ts'
import {spanFor} from '../land/scale.ts'
import {homeSites} from '../homestead/sites.ts'
import {hamletLots} from '../homestead/hamlet.ts'
import {residents as families} from '../residents/roster/neighbors.ts'
import {ids,type Region} from '../land/terrain.ts'
import {harbor} from '../harbor/harbor.ts'
import {ground} from '../travel/journey.ts'
import {fieldMonster} from '../monsters/field-monsters.ts'
import type {Wild} from '../monsters/roster.ts'

const roster={
 home:[...families.map(group=>group[0]!.name),'밤송이깨비','풀잎뿔새','달빛토끼'],
 lava:['재리','홍옥','불티','탄이','숯불도깨비','용암날개','백금불새'],
 sky:['하늘','바람','노을','새벽','천둥뿔','구름가오리','무지개비룡'],
 ice:['서리','눈비','겨울','빙수','서리뿔','설원올빼미','오로라여우'],
 amazon:['나비','초록','두리','라임','이끼정령','독가시날개','황금개구리'],
 deep:['물결','산호','소라','해초','복어깨비','해마날개','별빛가오리'],
 desert:['해솔','오아','여울','노을비','모래뿔','유리날개','월광여우'],
 moon:['루나','보름','미리내','삭이','월석수호자','유성나방','은빛달토끼'],
 squirrel:['다람','토리','밤비','호두','밤송이뿔','단풍날개','백금다람쥐']
}
export function residentName(id:Region,index:number){
 return index>=0&&index<roster[id].length-3?roster[id][index]:undefined
}
// The last three roster entries are the ground, flying and rare inhabitants.
export function fieldName(id:Region,slot:number,rank:Pick<Wild,'name'>=fieldMonster(id,slot)){
 return rank.name??roster[id].at(-3+slot%2)!
}
// World units. The local lane runs past the front doors, then bends uphill.
// Keep the resident order stable for post, friendship and room ownership.
export const streetZ=-5.75
const eastZ=-6.92
// Three neighbours by the harbour, then the homes of 효선 and 혜린.
export const homeLots:readonly (readonly [number,number])[]=[...hamletLots,...homeSites.slice(2).map(h=>[h.x,h.z] as const)]
// Saved flowers and mushrooms were counted round these first addresses.
export const seededLots=[[-7.45,streetZ],[-13.7,-14],[7.45,eastZ],[15.5,eastZ],[-20.91,streetZ]] as const
// The old lanes now lead on to the falls and the mine.
const yardOffset=24.5
export function gardenLane(side:number){
 const curb=(side>0?eastZ:streetZ)+4.33
 // Sweep around the east pond. The west bend passes outside the fifth cottage.
 if(side>0)return [[4.52,.33],[6.9,curb],[17.1,curb],[19.25,-4.51],
  [20.15,-6.95],[22.85,-9.8],[yardOffset,-11.32],[yardOffset,-12.63],[yardOffset,-21.08]] as const
 return [[side*4.52,.33],[side*6.9,curb],[side*22.46,curb],
  [side*24.08,curb-1.56],[side*24.08,-8.15],[side*24.05,-10.95],
  [side*yardOffset,-12.63],[side*yardOffset,-21.08]] as const
}
// Distances in metres. Share one outline between the walk, grass and furniture.
const gardenEdges=[gardenLane(-1),gardenLane(1)].flatMap(line=>{
 return line.slice(1).map(([u,v],i)=>{
  const [x,z]=line[i]!,dx=u-x,dz=v-z
  return {x,z,dx,dz,length2:dx*dx+dz*dz}
 })
})
export function nearGardenLane(x:number,z:number,width:number){
 const a=Math.abs(x)
 if(a>27+width||z>1+width||z<-22-width)return false
 return gardenEdges.some(e=>{
  const dx=x-e.x,dz=z-e.z
  const t=Math.max(0,Math.min(1,(dx*e.dx+dz*e.dz)/e.length2))
  return (dx-t*e.dx)**2+(dz-t*e.dz)**2<width*width
 })
}
const sites={
 lava:[[-3.4,1],[-4.6,-2.8],[3.5,-3.2],[2.5,2.2]],
 sky:[[7.9,5.3],[-1,.4],[-8,4],[7,-5]],
 ice:[[4,5.3],[5.8,3],[4.4,.8],[5.1,-2.6]],
 amazon:[[6.1,4.5],[3.9,2.2],[5.2,-.6],[4.1,-4.4]],
 deep:[[5,5.6],[-3,6],[-6,-2],[4,-5]],
 desert:[[-3,3.2],[-4,.4],[3,1.5],[1.8,4.4]],
 moon:[[-4,4.7],[-5.1,-1.7],[.7,-5],[4.7,2.8]],
 squirrel:[[-2.8,2],[.7,3.4],[3.7,-1.2],[-1.4,-4.6]]
} as const
export function foundation(id:Region,seed:number,x:number,z:number){
 let low=Infinity,high=-Infinity
 for(const dx of [-1.6,0,1.6])for(const dz of [-1.32,0,1.32,1.45,2.8]){
  const h=ground(id,seed,x+dx,z+dz)
  if(h===null)return null
  low=Math.min(h,low);high=Math.max(h,high)
  if(high-low>.66)return null
 }
 return {low,high}
}
export function settle(id:Region,seed:number){
 const span=spanFor(id)
 const {start,x}=harbor(id,seed)
 const names=roster[id]
 const residents:{name:string,x:number,z:number}[]=[],wild:{name:string,x:number,z:number,rare:boolean}[]=[]
 const rare=(seed+ids.indexOf(id)*3)%9===0
 if(id==='home'){
  for(const [x,z] of homeLots){
   residents.push({name:names[residents.length]!,x,z:z+1.45})
  }
  // The main island is peaceful; only expedition islands generate encounters.
  return {residents,wild}
 }
 for(const [cx,cz] of sites[id]){
  for(let j=0;j<1600;j++){
   const a=j*2.4+seed,r=1.12*Math.sqrt(j)
   const u=cx*span+r*Math.cos(a),v=cz*span+r*Math.sin(a)
   if((Math.abs(u-x)<3.4&&v>start-9)||residents.some(p=>Math.hypot(p.x-u,p.z-v-1.45)<=6.6))continue
   if(foundation(id,seed,u,v)===null)continue
   residents.push({name:names[residents.length]!,x:u,z:v+1.45})
   break
  }
 }
 for(let j=0;j<1100&&wild.length<14;j++){
  const a=j*2.4+seed,r=span*10*(.43+.49*((j*29%101)/101))
  const u=r*Math.cos(a),v=r*Math.sin(a)
  // Keep these original anchors: trees, villas and other saved island layouts borrow them.
  if(ground(id,seed,u,v)===null||Math.hypot(x-u,start-v)<11)continue
  const special=rare&&wild.length===3,rank=fieldMonster(id,wild.length)
  wild.push({x:u,z:v,rare:special,name:special?names[residents.length+2]!:fieldName(id,wild.length,rank)})
 }
 return {residents,wild}
}
export function phenomenon(id:Region,t:number,x:number,z:number){
 const span=spanFor(id)
 const c=weatherAge(id,t)
 let dx=0,dz=0,fall=false,message=''
 if(c<0||c>=5)return {x:0,z:0,fall,message}
 if(id==='desert'&&c>0){dx=.17*sandStrength(c);message='모래바람이 사구를 넘어와'}
 if(id==='lava'){
  fall=c>1.72&&c<2.38&&Math.hypot(x,z+2*span)<21
  if(c<1.72)message='땅이 울려! 분화구에서 멀리 떨어져!'
  else if(fall)message='흔들흔들… 넘어졌어!'
  else if(c<4.35)message='분화 중! 분화구 주변을 피해 줘'
 }
 if(id==='sky'&&c<3.8){dx=.15*Math.sin(c*2);message='구름길에 옆바람이 불어와'}
 if(id==='deep'&&c<4){dz=-.16;message='따뜻한 해류를 타고 있어'}
 if(id==='amazon'&&c<3){dz=.11;message='강바람이 등을 밀어!'}
 if(id==='ice'&&c<3.6){dx=-.15;message='눈보라에 발이 미끄러져!'}
 if(id==='squirrel'&&c<3){dx=.11*Math.cos(c*3);message='도토리 바람이 불어와!'}
 return {x:dx,z:dz,fall,message}
}
