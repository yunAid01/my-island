import {spanFor} from './scale.ts'
import {raftLandings} from '../expedition/raft.ts'
import {forgeSite} from '../forge/forge-site.ts'
import {ratio,rim} from './basins.ts'
import {isleHomes,reachable} from '../residents/roster/isle-homes.ts'
import {lengthOf,nearestOn as nearest,openWalk,pathNetwork} from './path-network.ts'
import {lastFork,meander,sideTrails,splitAt,type TrailLook} from './side-trails.ts'
import {lane,places} from './surveyed-paths.ts'
import {harbor} from '../harbor/harbor.ts'
import {islandTrees} from './island-trees.ts'
import type {IslandId} from './islands.ts'
import {stillGround as ground} from '../travel/journey.ts'
import {skyExpandedRadius} from '../travel/expedition-expansion.ts'
import {craterDistance,craterReach,lavaFlow} from './lava-flow.ts'
import {counter} from '../shops/port-shops.ts'
import {retreatSites} from '../travel/retreat-sites.ts'
import {peaks} from '../sky/sky.ts'
import {skylineSite} from '../sky/skyline.ts'
import {pond} from '../waterpark/waters.ts'

type Point={x:number,z:number}
type Stop={key:'forge'|'house'|'plot'|'arena'|'landmark'|'port'|'angler'|'raft0'|'raft1'|`resident${number}`,goal:Point,marker:Point,label:string}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export {plan as planAnew}
const cached=new Map<string,ReturnType<typeof plan>>()
export function islandPaths(id:IslandId,seed:number){
 const key=id+'/'+seed
 if(!cached.has(key))cached.set(key,plan(id,seed))
 return cached.get(key)!
}

// Read the generated lots, never consume the terrain's random stream. Coordinates
// and the paths shared by the map, walking and ground materials are in metres.
function plan(id:IslandId,seed:number){
 const span=spanFor(id)
 const dock=harbor(id,seed),pier:Point=counter(id,seed),basin=pond(id)!
 const residents=isleHomes(id,seed),sites=retreatSites(id,seed),site=skylineSite(id,seed)
 const trees=islandTrees(id,seed),forge=forgeSite(id,seed)
 const lots=[
  ...residents.map(h=>({x:h.x,z:h.z-1.45,w:1.67,d:1.42})),
  {...forge,w:2.35,d:1.55},{...sites.house,w:2.25,d:1.75},{...sites.plot,w:1.45,d:1.25},
  {...sites.arena,w:3.85,d:1.85},{...site,w:5.65,d:4.15}
 ]
 // Keep a margin along cliff faces, and remember every cell that was probed.
 // A path that clips the very corner where a hanging bridge meets
 // a scalloped island rim can skip a narrow strip of air between samples.
 // Keep its centreline inside either the bridge or the terrace by 40 cm.
 function skyLane(x:number,z:number){
  for(const [cx,cz,r] of peaks){
   const a=Math.atan2(z-cz*span,x-cx*span)
   if(Math.hypot(x-cx*span,z-cz*span)<(skyExpandedRadius(cx,cz,r,a,seed)-.12)*span-.5)return true
   if(cx===-1)continue
   const dx=(cx+1)*span,dz=(cz+1)*span
   const t=((x+span)*dx+(z+span)*dz)/(dx*dx+dz*dz)
   if(t>.41&&t<.85&&Math.hypot(x+span-t*dx,z+span-t*dz)<.59*span-.4)return true
  }
  return false
 }
 const cells=new Map<number,boolean>()
 function pass(u:number,v:number){
  const i=Math.round(u*8),j=Math.round(v*8),key=i*4096+j
  const stored=cells.get(key)
  if(stored!==undefined)return stored
  const x=i/8,z=j/8
  // Nobody lays a path on the flank of the crater itself.
  const clear=!(id==='lava'&&craterDistance(x,z)<2.15*span)&&!lots.some(h=>Math.abs(x-h.x)<h.w+.55&&Math.abs(z-h.z)<h.d+.55)&&
  !trees.some(t=>(x-t.x)**2+(z-t.z)**2<1.7**2)&&ratio(basin,x,z)>1.06&&
  (id==='sky'?skyLane(x,z):ground(id,seed,x,z)!==null&&ground(id,seed,x+.26,z)!==null&&
   ground(id,seed,x-.26,z)!==null&&ground(id,seed,x,z+.26)!==null&&ground(id,seed,x,z-.26)!==null)
  cells.set(key,clear)
  return clear
 }
 // People tread where walking is easy: around craters and ledges rather than
 // over them, on dry sand rather than in the wash, and across a lava channel
 // only by the shortest way.
 const efforts=new Map<number,number>(),levels=new Map<number,number|null>()
 function level(i:number,j:number){
  const key=i*4096+j
  let y=levels.get(key)
  if(y===undefined){y=ground(id,seed,i*.75,j*.75);levels.set(key,y)}
  return y
 }
 function effort(u:number,v:number){
  const i=Math.round(u/.75),j=Math.round(v/.75),key=i*4096+j
  const stored=efforts.get(key)
  if(stored!==undefined)return stored
  const x=i*.75,z=j*.75,y=level(i,j)??0
  // Neighbouring samples are shared, so a slope costs one new height, not four.
  const h=(a:number,b:number)=>Math.abs((level(i+a,j+b)??y)-y)
  const slope=Math.max(h(1,0),h(-1,0),h(0,1),h(0,-1))/.75
  let cost=1+9*Math.max(0,slope-.3)
  if(id!=='deep'&&y<-.2)cost+=1.6
  if(id==='lava'){
   if(lavaFlow(seed,x,z,lots)>-.05)cost+=5
   cost+=10*Math.max(0,1-craterDistance(x,z)/craterReach)**.5
  }
  efforts.set(key,cost)
  return cost
 }
 const stops:Stop[]=[]
 for(const [key,label] of [['house','별장'],['plot','텃밭'],['arena','던전 포털']] as const){
  const marker=sites[key]
  stops.push({key,label,marker,goal:{x:marker.x,z:marker.z+2.6}})
 }
 stops.push({key:'landmark',label:site.name,marker:site,goal:site.goal})
 stops.push({key:'forge',label:'희귀 무기 제작소',marker:forge,goal:forge.goal})
 for(const [i,h] of residents.entries()){
  // A shallow cove sometimes laps right up to the Amazon cottages.
  const options=[1.35,.94,.8,.65,0,-1.25].flatMap(dz=>[0,1,-1,1.6,-1.6,2.3,-2.3,2.8,-2.8,3.4,-3.4].map(dx=>({x:h.x+dx,z:h.z+dz})))
  const goal=options.find(p=>pass(p.x,p.z))??options[0]!
  stops.push({key:`resident${i}`,label:h.name+'네',marker:{x:h.x,z:h.z-1.45},goal})
 }
 const shore={x:dock.x,z:dock.start}
 const banks=Array.from({length:48},(_,i)=>{
  const angle=i*Math.PI/24,r=rim(basin,angle)+1.7
  return {x:basin.x+Math.sin(angle)*r*basin.stretch,z:basin.z+Math.cos(angle)*r}
 }).filter(p=>pass(p.x,p.z))
 banks.sort((a,b)=>distance(a,shore)-distance(b,shore))
 if(banks.length)stops.push({key:'angler',label:'낚시터',marker:basin,goal:banks[0]!})
 if(id==='amazon')for(const [i,l] of raftLandings(seed).entries())stops.push({key:i?'raft1':'raft0',label:'뗏목 타는 곳',marker:l.berth,goal:{...l.goal}})
 const lines:Point[][]=[[pier,shore]]
 // Each new branch joins its closest point on the existing path network,
 // so neighbouring front doors share a lane instead of crossing one another.
 // The ice fjord has only one dry crossing at its northern tip. Join the
 // nearest northern road first, then follow the western shore to the basin.
 const crossing=id==='ice'?[0,2,-2,4,-4,6,-6].map(dx=>({x:dx,z:-6*span})).find(p=>pass(p.x,p.z)):undefined
 const pending=stops.slice()
 while(pending.length){
  let best=Infinity,from=shore,index=0,join=lines[0]!,at=1
  for(const [j,{goal}] of pending.entries())for(const line of lines)for(let i=1;i<line.length;i++){
   const target=crossing&&pending[j]!.key==='angler'?crossing:goal
   const a=line[i-1]!,b=line[i]!,p=nearest(a,b,target)
   // A rail-lined pier has a single exit on land. A nearby beach may
   // look closer from the shop but can be separated by a sliver of water.
   const q=line===lines[0]?shore:distance(p,a)<1.7?a:distance(p,b)<1.7?b:p
   const d=distance(q,target)+distance(target,goal)
   if(d<best){best=d;from=q;index=j;join=line;at=i}
  }
  const {key,goal}=pending.splice(index,1)[0]!
  const via=crossing&&key==='angler'?crossing:undefined
  let path=lane(id,seed,'easy',from,via??goal,pass,.2,effort)
  if(via&&path.length){
   const west=lane(id,seed,'easy',via,goal,pass,.2,effort)
   path=west.length?path.concat(west):[]
  }
  // A gap too tight for the wide stride still has a plain way through.
  if(!path.length&&!via)path=lane(id,seed,'plain',from,goal,pass)
  // Some cliff-side plots leave only a narrow gap behind the cottage.
  if(!path.length)path=lane(id,seed,'tight',from,goal,(x,z)=>
   !lots.some(h=>Math.abs(x-h.x)<h.w+.14&&Math.abs(z-h.z)<h.d+.14)&&
   !trees.some(t=>(x-t.x)**2+(z-t.z)**2<1.12**2)&&ratio(basin,x,z)>1.022&&ground(id,seed,x,z)!==null)
  if(path.length){
   const late=lines.length>1?lastFork(lines.slice(1),[from,...path]):undefined
   if(late)lines.push([splitAt(lines,late.touch),...late.rest])
   else{
    if(from!==join[at]&&from!==join[at-1])join.splice(at,0,from)
    lines.push([from,...path])
   }
  }
 }
 // Smaller ways come after every lane to a door, which so keep their places.
 const looks:TrailLook[]=lines.map(()=>'road')
 // They also keep off the flank of the crater, though a footpath may cross a lava stream below it.
 const aside=(x:number,z:number)=>pass(x,z)&&!(id==='lava'&&craterDistance(x,z)<2.6*span)
 const rest=(p:Point)=>{
  const y=ground(id,seed,p.x,p.z)
  return y!==null&&(id==='deep'||id==='moon'||y>.1)&&
   !(id==='lava'&&[0,1,2,3,4,5,6,7].some(k=>[3,6].some(r=>lavaFlow(seed,p.x+r*Math.cos(k*Math.PI/4),p.z+r*Math.sin(k*Math.PI/4),lots)>-.12)))&&
   [0,1,2,3,4,5,6,7].every(k=>Math.abs((ground(id,seed,p.x+2*Math.cos(k*Math.PI/4),p.z+2*Math.sin(k*Math.PI/4))??99)-y)<.5)
 }
 const {trails,views}=sideTrails({lines,ends:stops.map(s=>s.goal),reach:()=>reachable(id,seed),pass:aside,known:look=>places(id,seed,'views',look),rest,search:(a,b)=>lane(id,seed,'aside',a,b,aside,.2,effort)})
 looks.push(...trails.map(t=>t.look))
 meander(lines,pass)
 stops.push({key:'port',label:'부두 상점',marker:pier,goal:pier})
 const net=pathNetwork(lines)
 // Loops give more than one way home, so a walk takes the shortest.
 function follow(start:Point,end:Point,ok:(x:number,z:number)=>boolean){
  const finish=stops.find(s=>s.goal.x===end.x&&s.goal.z===end.z)?.goal
  if(!finish||distance(start,end)<3)return []
  const path=net.between(start,finish),straight=distance(start,end)
  // Nobody walks round half the island to reach a place just across the grass.
  if(straight<25&&distance(start,path[0]??start)+lengthOf(path)>straight*2.5+8)return []
  return path.length&&openWalk(start,path,ok)?path:[]
 }
 cells.clear();efforts.clear();levels.clear()
 return {lines,looks,views,stops,lots,near:net.near,between:net.between,clear:pass,follow}
}
