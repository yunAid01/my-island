import {heavy,kindOf,type Kind} from './kinds.ts'
import {crosses,ends,inside,reachOf,spread} from './shape.ts'
import {landing,seaBed} from './shoreline.ts'
import type {Piece} from './pieces.ts'

export type Ground=(x:number,z:number)=>number|null
export type Standing=Piece&{kind:Kind,y:number,on:boolean}
// Metres above the lawn it all stands on, also up on the hill.
export const highest=9,lowest=-.8
const cellSize=3
const say={
 water:'물에 잠기는 자리야. 조금 안쪽으로 옮겨 봐.',slope:'땅이 너무 기울었어. 더 평평한 곳을 골라 줘.',
 edge:'받침 위에 다 올라오게 맞춰 줘.',high:'더 높이 쌓으면 위험해. 여기까지!',cross:'다른 것과 겹쳐. 조금만 비켜 봐.'
}
// Everything standing on one island. Pieces are set down in order, and each one
// rests on the highest thing that carries all of it, or else on the ground, so
// nothing can hang in the air whatever was taken away before.
export function buildSite(ground:Ground,pieces:readonly Piece[]=[],bed=seaBed){
 const floors:Standing[]=[],standing:Standing[]=[],lost:Piece[]=[],cells=new Map<string,Standing[]>()
 function near(x:number,z:number){return cells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))??[]}
 function add(s:Standing){
  standing.push(s);if(s.kind.floors)floors.push(s)
  eachCell(s,key=>{const list=cells.get(key);if(list)list.push(s);else cells.set(key,[s])})
 }
 /** Takes away what was set down last. */
 function drop(){
  const s=standing.pop()
  if(!s)return
  if(floors.at(-1)===s)floors.pop()
  eachCell(s,key=>{cells.get(key)!.pop()})
 }
 function eachCell(s:Standing,visit:(key:string)=>void){
  const r=reachOf([s.kind.base,...s.kind.bulk??[]])+.6
  for(let i=Math.floor((s.x-r)/cellSize);i<=Math.floor((s.x+r)/cellSize);i++)for(let j=Math.floor((s.z-r)/cellSize);j<=Math.floor((s.z+r)/cellSize);j++)visit(i+','+j)
 }
 function around(p:Piece,reach:number){
  const found=new Set<Standing>()
  for(let i=Math.floor((p.x-reach)/cellSize);i<=Math.floor((p.x+reach)/cellSize);i++)for(let j=Math.floor((p.z-reach)/cellSize);j<=Math.floor((p.z+reach)/cellSize);j++)for(const s of cells.get(i+','+j)??[])found.add(s)
  return found
 }
 const topAt=(s:Standing)=>s.y+s.kind.top!.to
 // The height a piece takes here, or why it cannot stand.
 function level(p:Piece):{y:number,on?:boolean,error?:undefined}|{error:string}{
  const kind=kindOf(p.code)
  if(!kind)return {error:'놓을 것을 골라 줘.'}
  if(kind.wet)return landing(p,kind,ground,bed)
  const points=spread(p,kind.base,.5,.1)
  let over=false
  if(!kind.flat&&!heavy(kind)){
   const under=near(p.x,p.z).filter(s=>s.kind.top&&inside(s,s.kind.top,p.x,p.z))
   for(const y of [...new Set(under.map(topAt))].sort((a,b)=>b-a)){
    over=true
    if(points.every(([x,z])=>near(x,z).some(s=>s.kind.top&&Math.abs(topAt(s)-y)<.03&&inside(s,s.kind.top,x,z,.05))))return {y,on:true}
   }
  }
  let low=Infinity,high=-Infinity
  for(const [x,z] of points){
   const y=ground(x,z)
   if(y===null||y<lowest)return {error:say.water}
   low=Math.min(low,y);high=Math.max(high,y)
  }
  if(high-low>kind.slope)return {error:say.slope}
  // On the ground beside its support it would only cut into it.
  if(over&&!kind.run&&!kind.round)return {error:say.edge}
  return {y:high}
 }
 const body=(k:Kind)=>k.bulk?[...k.solids,...k.bulk]:k.solids.length?k.solids:[{...k.base,to:.4}]
 // Joints may share their corner: walls meet end to end, at an angle, in a T,
 // or run into a tower. Any other overlap would be one thing inside another.
 function joined(a:Piece,k:Kind,b:Standing){
  const q=b.kind,link=(p:Piece,n:Kind,o:Piece,m:Kind)=>ends(p,n.run!).some(([x,z])=>inside(o,m.base,x,z,.16))
  if(k.run&&q.run){
   const bend=Math.abs(Math.sin((a.turn-b.turn)*Math.PI/180)),apart=Math.hypot(a.x-b.x,a.z-b.z)
   if(bend<.5)return apart>(k.run+q.run)/2-.3
   return link(a,k,b,q)||link(b,q,a,k)
  }
  if(k.run&&q.round)return link(a,k,b,q)&&!inside(b,q.base,a.x,a.z)
  if(q.run&&k.round)return link(b,q,a,k)&&!inside(a,k.base,b.x,b.z)
  return false
 }
 function cuts(p:Piece,y:number){
  const kind=kindOf(p.code)!
  for(const s of around(p,!heavy(kind)?3:reachOf([kind.base,...kind.bulk??[]])+.6)){
   if(kind.flat||s.kind.flat){
    if(kind.flat&&s.kind.flat&&crosses(p,kind.base,s,s.kind.base,.05))return true
    continue
   }
   // Soft beds have no solid block, yet must not grow out of a wall.
   const mine=body(kind),theirs=body(s.kind)
   const hit=mine.some(a=>theirs.some(b=>Math.min(y+a.to,s.y+b.to)-Math.max(y+(a.from??0),s.y+(b.from??0))>.04&&crosses(p,a,s,b)))
   if(hit&&!joined(p,kind,s))return true
  }
  return false
 }
 function fit(p:Piece):{y:number,on?:boolean,error:string}{
  const at=level(p)
  if(at.error!==undefined)return {y:ground(p.x,p.z)??0,error:at.error}
  const kind=kindOf(p.code)!,tall=Math.max(.1,...kind.solids.map(b=>b.to))
  return {y:at.y,on:at.on,error:!kind.tall&&at.y+tall>highest+Math.max(0,ground(p.x,p.z)??0)?say.high:cuts(p,at.y)?say.cross:''}
 }
 function put(p:Piece){
  const at=level(p)
  if(at.error!==undefined)lost.push(p)
  else add({...p,kind:kindOf(p.code)!,y:at.y,on:!!at.on})
 }
 pieces.forEach(put)
 // A walker is about 1.7 tall: arches and high walls pass overhead.
 function blocked(x:number,z:number,margin=.3){
  const list=near(x,z)
  if(!list.length)return false
  const floor=floorAt(x,z)??ground(x,z)??0
  return list.some(s=>s.kind.solids.some(b=>s.y+(b.from??0)<floor+1.9&&s.y+b.to>floor+.15&&inside(s,b,x,z,margin)))
 }
 // Boards underfoot, a little in from the edge.
 function floorAt(x:number,z:number){
  for(const s of floors)if(Math.abs(s.x-x)<6&&Math.abs(s.z-z)<6)for(const b of s.kind.floors!)if(inside(s,b,x,z,-.05))return s.y+b.to
  return undefined
 }
 return {floorAt,standing,lost,level,fit,put,drop,near,around,blocked}
}
export type Site=ReturnType<typeof buildSite>
