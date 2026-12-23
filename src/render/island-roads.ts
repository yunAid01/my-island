import {trailExtent} from '../world/scale.ts'
import * as T from 'three'
import {islandPaths} from '../world/island-paths.ts'
import {ground} from '../world/journey.ts'
import {span,rise} from '../world/harbor.ts'
import type {IslandId} from '../world/islands.ts'
import {retreats} from '../world/retreat.ts'
import {batch,box,group} from './toys.ts'
import {carve} from './carvings.ts'

// A single distance mask for all branches and plazas. Painting in the land
// shader keeps the stones flush with slopes, without floating ribbon meshes.
export function trailTexture(id:IslandId,seed:number){
 const {lines,stops}=islandPaths(id,seed)
 const n=1024,scale=n/trailExtent,bytes=new Uint8Array(n*n)
 function dab(x:number,z:number,r:number){
  const u=n/2+x*scale-.5,v=n/2+z*scale-.5,w=scale*r
  for(let j=Math.max(0,Math.ceil(v-w));j<=Math.min(n-1,v+w);j++){
   for(let i=Math.max(0,Math.ceil(u-w));i<=Math.min(n-1,u+w);i++){
    const weight=Math.round(255*(1-Math.sqrt((i-u)**2+(j-v)**2)/w))
    const index=j*n+i
    if(weight>bytes[index]!)bytes[index]=weight
   }
  }
 }
 for(const line of lines)for(let k=1;k<line.length;k++){
  const a=line[k-1]!,b=line[k]!,count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*4))
  for(let j=0;j<=count;j++)dab(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count,1.88)
 }
 for(const {goal,key} of stops)dab(goal.x,goal.z,key==='landmark'?3.9:key.startsWith('resident')?2.36:2.85)
 const texture=new T.DataTexture(bytes,n,n,T.RedFormat)
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// Mount a warm, island-coloured lamp off the path at each junction. Skip
// cramped forks, steep banks, the ends of suspension bridges and shop doors.
export function waymarks(parent:T.Object3D,id:IslandId,seed:number){
 const roads=islandPaths(id,seed),lanterns=group(parent)
 lanterns.name='trail-lanterns'
 lanterns.scale.set(1/span,1/rise,1/span)
 const timber=0x714333,honey=0xffc668,glass=0xfff0a3,paint=retreats[id].color
 const used:{x:number,z:number}[]=[]
 for(const [index,line] of roads.lines.entries()){
  if(!index)continue
  const a=line[0]!,b=line[1]!,angle=Math.atan2(b.x-a.x,b.z-a.z)
  if(used.some(p=>Math.hypot(p.x-a.x,p.z-a.z)<6))continue
  for(const offset of [-1.36,1.36,-2.35,2.35,3.14]){
   const x=a.x+2.25*Math.sin(angle+offset),z=a.z+2.25*Math.cos(angle+offset)
   if(roads.near(x,z,1.67)||roads.stops.some(s=>Math.hypot(s.marker.x-x,s.marker.z-z)<3.45))continue
   const y=ground(id,seed,x,z)
   if(y===null||Math.abs(y-(ground(id,seed,a.x,a.z)??0))>.62||!roads.clear(x,z))continue
   const lamp=group(lanterns,x,y,z)
   lamp.rotation.y=angle
   box(lamp,timber,0,.38,0,.142,1.36,.142)
   box(lamp,paint,0,.099,0,.34,.411,.34)
   box(lamp,honey,0,.318,0,.256,.077,.256)
   box(lamp,timber,0,1.054,0,.49,.102,.49)
   box(lamp,glass,0,1.318,0,.335,.444,.335)
   for(const i of [-1,1])for(const j of [-1,1])box(lamp,timber,.169*i,1.318,.169*j,.038,.445,.038)
   box(lamp,paint,0,1.578,0,.547,.097,.547)
   box(lamp,paint,0,1.673,0,.351,.111,.351)
   box(lamp,honey,0,1.79,0,.154,.161,.154).rotation.y=.75
   box(lamp,paint,0,.81,0,.272,.274,.219).rotation.z=.785
   carve('spark',lamp,honey,0,.81,0,.124,.124,.14)
   used.push({x,z})
   break
  }
 }
 batch(lanterns)
}
