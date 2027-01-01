import {nearWay,onPlot} from './plots.ts'
import {doorPaths,homeRoads,roadDeck} from '../homestead/roads.ts'
import {hillLot} from '../homestead/sites.ts'
import {heavy,kindOf} from './kinds.ts'
import {buildLimit} from './save.js'
import {ends,inside,place,spread} from './shape.ts'
import {buildSite,type Ground,type Site} from './site.ts'
import {grid,type Piece} from './pieces.ts'
import {moor} from './shoreline.ts'

type Point={x:number,z:number}
export type World={role:number,ground:Ground,blocked:(x:number,z:number)=>boolean,people:readonly Point[],beds?:(x:number,z:number)=>boolean,
 // Where the pet house stands as long as its owner has not chosen.
 petSpot?:()=>{x:number,z:number,angle:number}|undefined}
export const clearWay=1.1
export const ownIsland=onPlot
// The road to the bridge, the door and the beach always stays open. An arch may
// stand across it as long as its posts leave the way clear.
function onRoad(role:number,p:Piece,y:number,floor:number){
 const kind=kindOf(p.code)!
 return (kind.flat?[kind.base]:kind.wet?[kind.base,...kind.bulk!]:heavy(kind)?[kind.base]:kind.solids.length?kind.solids:[kind.base]).some(b=>y+(b.from??0)<floor+2.2&&spread(p,b,.6,0).some(([x,z])=>nearWay(role,x,z,kind.flat?.9:clearWay)||!kind.flat&&!kind.wet&&roadDeck(x,z)!==undefined))
}
// Nothing is built over a planted bed, nor low above one.
const onBeds=(w:World,p:Piece)=>{const k=kindOf(p.code)!;return !!w.beds&&[k.base,...k.solids,...k.bulk??[]].some(b=>(b.from??0)<2&&spread(p,b,.45,0).some(([x,z])=>w.beds!(x,z)))}
export type Fit={y:number,on?:boolean,error:string}
export function tryPiece(site:Site,w:World,p:Piece):Fit{
 const kind=kindOf(p.code)
 if(!kind)return {y:0,error:'놓을 것을 골라 줘.'}
 if(site.standing.length+site.lost.length>=buildLimit)return {y:w.ground(p.x,p.z)??0,error:'한 섬에는 '+buildLimit+'개까지 놓을 수 있어.'}
 const at=site.fit(p),fail=(error:string)=>({y:at.y,error})
 const points=spread(p,kind.base,.45,0)
 // What stands on a pier has left the lawn, yet still belongs to the island.
 if(!(at.on&&site.floorAt(p.x,p.z)!==undefined)&&!points.every(([x,z])=>ownIsland(w.role,x,z)))return fail(w.role===hillLot?'우리 집 마당 안에만 놓을 수 있어.':'내 섬 안에만 놓을 수 있어.')
 if(at.error)return at
 if(onRoad(w.role,p,at.y,w.ground(p.x,p.z)??0))return fail('다리와 집, 바닷가로 가는 길은 비워 둬.')
 if(!at.on&&onBeds(w,p))return fail('밭이 있는 자리야. 조금 떨어뜨려 줘.')
 if((heavy(kind)?[kind.base]:kind.solids.length?kind.solids:[kind.base]).some(b=>spread(p,b,.45,0).some(([x,z])=>w.blocked(x,z))))return fail('나무나 건물에 닿아. 조금 떨어뜨려 줘.')
 if(kind.solids.some(b=>(at.y+(b.from??0)<1.9)&&w.people.some(o=>inside(p,b,o.x,o.z,.5))))return fail('누군가 서 있는 자리야.')
 return at
}
// After a piece leaves, whatever it carried comes down. What cannot stand where
// it lands goes back to its owner. Where nothing changed nearby, nothing is measured
// again, so that a full island answers as quickly as a small one.
const nearby=14
export function settle(w:World,pieces:readonly Piece[],before:Site){
 const old=new Map<number,number[]>(),site=buildSite(w.ground),kept:Piece[]=[],back:Piece[]=[],changed:Piece[]=[]
 // Equal pieces stacked on one spot are told apart by order.
 for(const s of before.standing){const k=key(s),row=old.get(k);if(row)row.push(s.y);else old.set(k,[s.y])}
 for(const p of pieces){
  const was=old.get(key(p))?.shift(),level=site.level(p)
  if(was!==undefined&&level.error===undefined&&Math.abs(was-level.y)<=.02&&!changed.some(c=>Math.abs(c.x-p.x)<nearby&&Math.abs(c.z-p.z)<nearby)){site.put(p);kept.push(p);continue}
  const at=site.fit(p),moved=was!==undefined&&Math.abs(was-at.y)>.02
  if(was===undefined||moved||at.error)changed.push(p)
  if(at.error||moved&&(onRoad(w.role,p,at.y,w.ground(p.x,p.z)??0)||!at.on&&onBeds(w,p))){back.push(p);continue}
  site.put(p);kept.push(p)
 }
 return {site,kept,back}
}
const key=(p:Piece)=>Math.round(p.x*100)*131072+Math.round(p.z*100)+((p.code*360+p.turn)%524288)/1048576
// The middle of the road under a gate, facing along it.
function astride(p:Piece):Piece|undefined{
 let best:Piece|undefined,least=1.6
 for(const road of [...homeRoads,...doorPaths])road.slice(1).forEach(([u,v],i)=>{
  const [a,b]=road[i]!,dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((p.x-a)*dx+(p.z-b)*dz)/(dx*dx+dz*dz||1))),x=a+t*dx,z=b+t*dz,d=Math.hypot(p.x-x,p.z-z)
  if(d<least){least=d;const turn=Math.atan2(dx,dz)*180/Math.PI;best={...p,x,z,turn:Math.abs(((turn-p.turn)%360+540)%360-180)>90?turn+180:turn}}
 })
 return best
}
// Pull a piece to the joints and tops around it.
export function snap(role:number,site:Site,p:Piece):Piece{
 const kind=kindOf(p.code)!
 if(kind.wet){const q=moor(p,kind,q=>!site.fit(grid(role,q)).error);return grid(role,q??p)}
 let best:Piece|undefined,least=.5
 const offer=(q:Piece,d:number)=>{if(d<least-.001){least=d;best=q}}
 for(const s of site.around(p,4)){
  if(kind.round&&s.kind.round||kind.run&&s.kind.run===kind.run){
   const bend=((p.turn-s.turn)%180+270)%180-90
   if(s.kind.top&&(kind.round||Math.abs(bend)<20))offer({...p,x:s.x,z:s.z,turn:kind.round?p.turn:s.turn},Math.hypot(s.x-p.x,s.z-p.z)-.05)
  }
  if(!kind.run||!s.kind.run)continue
  for(const [x,z] of ends(p,kind.run))for(const [u,v] of ends(s,s.kind.run))offer({...p,x:p.x+u-x,z:p.z+v-z},Math.hypot(u-x,v-z))
 }
 return grid(role,best??(kind.gate?astride(p):undefined)??p)
}
export function joint(site:Site,at:Point):Point{
 let best=at,least=.6
 for(const s of site.around({code:0,tint:0,...at,turn:0},4))if(s.kind.run)for(const [x,z] of ends(s,s.kind.run)){
  const d=Math.hypot(x-at.x,z-at.z)
  if(d<least){least=d;best={x,z}}
 }
 return best
}
// A dragged line of one piece, joint to joint from the first point.
export function line(role:number,site:Site,brush:Piece,from:Point,to:Point,magnet:boolean):Piece[]{
 const run=kindOf(brush.code)?.run
 if(!run)return []
 const a=magnet?joint(site,from):from,b=magnet?joint(site,to):to
 let turn=Math.atan2(-(b.z-a.z),b.x-a.x)*180/Math.PI
 if(magnet&&b===to)turn=Math.round(turn/15)*15
 const count=Math.max(1,Math.min(60,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/run)))
 return Array.from({length:count},(_,i)=>{const [x,z]=place({...a,turn},(i+.5)*run,0);return grid(role,{...brush,x,z,turn})})
}
// Can everybody still walk away to the road?
export function trapped(w:World,site:Site){
 const size=.5,limit=14000,stop=(x:number,z:number)=>w.ground(x,z)===null&&site.floorAt(x,z)===undefined||site.blocked(x,z)||w.blocked(x,z)
 return w.people.some(o=>{
  if(!ownIsland(w.role,o.x,o.z)||nearWay(w.role,o.x,o.z,1.4))return false
  const seen=new Set<number>(),queue:[number,number][]=[[0,0]];seen.add(0)
  for(let n=0;n<queue.length&&n<limit;n++){
   const [i,j]=queue[n]!
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]] as const){
    const u=i+di,v=j+dj,id=u*1000+v,x=o.x+u*size,z=o.z+v*size
    if(seen.has(id))continue
    seen.add(id)
    if(stop(x,z))continue
    if(nearWay(w.role,x,z,1))return false
    queue.push([u,v])
   }
  }
  return queue.length<limit
 })
}
