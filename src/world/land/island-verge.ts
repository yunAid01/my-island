import {sown} from './chance.ts'
import {depthAt} from './basins.ts'
import {harbor} from '../harbor/harbor.ts'
import {islandPaths} from './island-paths.ts'
import {islandTrees} from './island-trees.ts'
import type {IslandId} from './islands.ts'
import {drySoil} from '../plaza/placement.ts'
import {lavaFlow} from './lava-flow.ts'
import {spanFor,trailExtent} from './scale.ts'
import {peaks} from '../sky/sky.ts'

// Low planting for the voyage islands: soft drifts beside every lane, a loose
// ring round each small square and thinner clumps over the open ground. It is
// scenery only. Nothing here blocks a step, takes a slot in a save or draws
// from another module's random stream.
export type Sprig={x:number,z:number,turn:number,size:number,kind:0|1|2|3|4}
export type Lane=(x:number,z:number)=>number

const reach=1.88
// Footpaths are narrower than the lanes. Stepping stones leave only a trace in the
// grass, too faint to be paved or edged; the stones themselves are laid on it.
const trod={road:{wide:reach,most:255},path:{wide:1.36,most:255},stones:{wide:1.15,most:34}} as const
export const plazaRadius=(key:string)=>key==='landmark'?3.9:key.startsWith('resident')?2.36:2.85
export const trailSize=1024
const fields=new Map<string,Uint8Array<ArrayBuffer>>()
// One distance mask for all branches and squares: 255 on a centre line, zero at
// the outer edge. The land shader paints it and the kerb stones follow it.
export function trailField(id:IslandId,seed:number){
 const key=id+'/'+seed,known=fields.get(key)
 if(known)return known
 const {lines,looks,stops}=islandPaths(id,seed)
 const n=trailSize,scale=n/trailExtent,bytes=new Uint8Array(n*n)
 function dab(x:number,z:number,r:number,most=255){
  const u=n/2+x*scale-.5,v=n/2+z*scale-.5,w=scale*r
  for(let j=Math.max(0,Math.ceil(v-w));j<=Math.min(n-1,v+w);j++){
   for(let i=Math.max(0,Math.ceil(u-w));i<=Math.min(n-1,u+w);i++){
    const weight=Math.min(most,Math.round(255*(1-Math.sqrt((i-u)**2+(j-v)**2)/w)))
    const index=j*n+i
    if(weight>bytes[index]!)bytes[index]=weight
   }
  }
 }
 for(const [n,line] of lines.entries())for(let k=1;k<line.length;k++){
  const {wide,most}=trod[looks[n]!],a=line[k-1]!,b=line[k]!,count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*4))
  for(let j=0;j<=count;j++)dab(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count,wide,most)
 }
 for(const {goal,key} of stops)dab(goal.x,goal.z,plazaRadius(key))
 if(fields.size>3)fields.delete(fields.keys().next().value!)
 fields.set(key,bytes)
 return bytes
}
// The same mask between its samples, from 0 to 1.
export function laneAt(id:IslandId,seed:number):Lane{
 const bytes=trailField(id,seed),n=trailSize,scale=n/trailExtent
 return (x,z)=>{
  const u=n/2+x*scale-.5,v=n/2+z*scale-.5,i=Math.floor(u),j=Math.floor(v)
  if(i<0||j<0||i>=n-1||j>=n-1)return 0
  const a=u-i,b=v-j,k=j*n+i
  return ((bytes[k]!*(1-a)+bytes[k+1]!*a)*(1-b)+(bytes[k+n]!*(1-a)+bytes[k+n+1]!*a)*b)/255
 }
}

const cached=new Map<string,Sprig[]>()
export function islandVerge(id:IslandId,seed:number):readonly Sprig[]{
 const key=id+'/'+seed,known=cached.get(key)
 if(known)return known
 const roads=islandPaths(id,seed),trees=islandTrees(id,seed),lane=laneAt(id,seed),port=harbor(id,seed)
 const rnd=sown(seed*131+60607)
 const out:Sprig[]=[],taken=new Set<number>()
 const cell=(x:number,z:number)=>Math.round(x/.55)*4096+Math.round(z/.55)
 function free(x:number,z:number){
  if(lane(x,z)>.04||taken.has(cell(x,z)))return false
  if(Math.abs(x-port.x)<2.6&&z>port.start-1)return false
  if(roads.lots.some(l=>Math.abs(x-l.x)<l.w+.45&&Math.abs(z-l.z)<l.d+.6))return false
  if(trees.some(t=>(x-t.x)**2+(z-t.z)**2<.8**2)||depthAt(id,x,z))return false
  if(id==='sky'&&skyStream(x,z)||id==='lava'&&(lavaFlow(seed,x,z,roads.lots)>-.16||Math.hypot(x,z+2*spanFor(id))<20))return false
  if(id==='squirrel'&&Math.hypot(x,z+spanFor(id))<26)return false
  return drySoil(id,seed,x,z,.3)
 }
 function sow(x:number,z:number,kind:Sprig['kind'],size:number){
  if(!free(x,z))return
  taken.add(cell(x,z))
  out.push({x,z,kind,size,turn:rnd()*Math.PI*2})
 }
 // A drift has a tall heart, flowers to one side, grass around and a few stones.
 function drift(x:number,z:number,count:number,wide:number,lush:number){
  const lean=rnd()*6.283,type=rnd()
  for(let i=0;i<count;i++){
   const a=lean+i*2.4,r=wide*Math.sqrt((i+.3)/count)*(.8+.4*rnd())
   const kind=i===0?type<.55?1:3:i===count-1&&type<.45?4:i%4===2&&type>.2||i===1&&type>.6?2:0
   sow(x+r*Math.cos(a),z+r*Math.sin(a),kind,(1.08-.26*r/wide)*(.82+.3*rnd())*lush)
  }
 }
 // Rings first, so the squares always read as finished places.
 for(const stop of roads.stops){
  if(stop.key==='port')continue
  const r=plazaRadius(stop.key)*.98+.28,count=Math.round(r*4.6)
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count
   sow(stop.goal.x+r*Math.cos(a),stop.goal.z+r*Math.sin(a),i%3===0?2:i%7===4?1:0,.8+.14*rnd())
  }
 }
 // Lanes: alternate sides, leaving gaps so the edge never becomes a hedge.
 for(const [index,line] of roads.lines.entries()){
  let walked=rnd()*3,side=index%2?1:-1
  for(let i=1;i<line.length;i++){
   const a=line[i-1]!,b=line[i]!,length=Math.hypot(b.x-a.x,b.z-a.z)
   if(length<1e-6)continue
   while(walked<length){
    const t=walked/length,off=side*((roads.looks[index]==='road'?2.5:1.85)+.75*rnd())
    if(rnd()<.84)drift(a.x+(b.x-a.x)*t-(b.z-a.z)/length*off,a.z+(b.z-a.z)*t+(b.x-a.x)/length*off,4+Math.floor(rnd()*4),.95,1)
    side=-side
    walked+=1.9+1.5*rnd()
   }
   walked-=length
  }
 }
 // Open ground: clumps gather in patches instead of being sprinkled evenly.
 const half=trailExtent*.47
 for(let i=0;i<1500&&out.length<2300;i++){
  const x=(rnd()*2-1)*half,z=(rnd()*2-1)*half,pick=rnd()
  const patch=Math.sin(x*.11+Math.cos(z*.07)*1.7)+Math.cos(z*.13-x*.05)
  if(patch<pick*1.7-.75||!free(x,z))continue
  drift(x,z,5+Math.floor(rnd()*5),1.5,1.12)
 }
 if(cached.size>3)cached.delete(cached.keys().next().value!)
 cached.set(key,out)
 return out
}

// Metres between a point of the sky streams and the nearest lane, square or
// house; negative where the ground has to stay dry.
export function skyBank(seed:number):Lane{
 const {lines,stops,lots}=islandPaths('sky',seed)
 return (x,z)=>{
  let near=4
  for(const line of lines)for(let i=1;i<line.length;i++){
   const a=line[i-1]!,b=line[i]!,u=b.x-a.x,v=b.z-a.z
   const t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
   near=Math.min(near,Math.hypot(x-a.x-t*u,z-a.z-t*v)-1.85)
  }
  for(const s of stops)if(s.key!=='port')near=Math.min(near,Math.hypot(x-s.goal.x,z-s.goal.z)-plazaRadius(s.key)*.84-.35)
  for(const l of lots)near=Math.min(near,Math.hypot(Math.max(0,Math.abs(x-l.x)-l.w),Math.max(0,Math.abs(z-l.z)-l.d))-1.15)
  return near
 }
}
// Open water of the sky islands, where nothing takes root.
export function skyStream(x:number,z:number){
 const unit=spanFor('sky')
 return peaks.some(([u,v,r,h])=>(u===-1||h>4||u===-8)&&Math.abs(x-u*unit)<r*unit*.155+.9&&z>v*unit)
}
