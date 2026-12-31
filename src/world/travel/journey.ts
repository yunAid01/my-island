import {expeditionHeight,deepExpandedRadius,addedSkyFloor} from './expedition-expansion.ts'
import {bridgeFloor} from '../expedition/ice-bridge.ts'
import {raftFloor,stageFloor} from '../expedition/raft.ts'
import {spanFor} from '../land/scale.ts'
import {harborTerrace} from '../harbor/harbor-terrace.ts'
import {quayGround} from '../harbor-town/quay.ts'
import {jettyFloor} from '../boats/moorings.ts'
import {waterparkGround,waterparkSwimming} from '../waterpark/waterpark.ts'
import {deck} from '../fair/deck.ts'
import {depthAt} from '../land/basins.ts'
import {occupied} from '../harbor/marina.ts'
import {height,type Region} from '../land/terrain.ts'
import {peaks,rim} from '../sky/sky.ts'
import {groveBlocked,valid} from '../land/walk.ts'
import {footY,homeHeight} from '../homes/home.ts'
import {meadowGap} from '../homestead/meadows.ts'
import {boardwalkY,longShoreGap} from '../homestead/long-shore.ts'
import {capeGap,strait} from '../homestead/capes.ts'
import {greenGrade,onJetty} from '../homestead/harbor-green.ts'
import {highlandGround,highlandOutside} from '../homestead/highland.ts'
import {headlandBeach} from '../sports/headland.ts'
import {homeSolid} from '../homestead/sites.ts'
import {roadDeck} from '../homestead/roads.ts'
import {railFloor} from '../island-rail/footing.ts'
import {builtFloor} from '../build/places.ts'

import {span,rise,harbor,onPier} from '../harbor/harbor.ts'
export {span,rise}
function skyFloor(x:number,z:number,seed:number){
 let floor:number|null=null
 for(const [cx,cz,r,h] of peaks){
  const a=Math.atan2(z-cz,x-cx),d=Math.hypot(x-cx,z-cz)
  if(d<r*rim(a,seed*2.4+cx+cz)-.12){
   const b=d/(r*rim(a,seed*2.4+cx+cz))
   const v=.12*Math.sin(1.6*(x-cx)+seed*2.4+cx+cz+Math.cos(2*(z-cz)))*Math.sin(2.3*(z-cz))+.045*Math.cos((x-cx)*5+z-cz)
   floor=h+.1-.13*b**4+v*b
  }
  if(cx===-1)continue
  const u=cx+1,v=cz+1
  const t=((x+1)*u+(z+1)*v)/(u*u+v*v)
  if(t<.4||t>.86||Math.hypot(x+1-t*u,z+1-t*v)>.59)continue
  const bridge=2.9+(h-2.9)*t+.5*Math.sin(Math.PI*(t-.42)/.42)+.145
  return Math.max(floor??-10,bridge)
 }
 return floor
}
export function ground(id:Region,seed:number,wx:number,wz:number,naturalHome=false,exactWalking=false){
 const span=spanFor(id)
 const plank=deck(id,seed,wx,wz,naturalHome)
 if(plank!==null)return plank
 const basin=depthAt(id,wx,wz,naturalHome)
 if(basin)return basin.shallow?basin.y-.24:null
 // The line runs across the head of the pier.
 const track=id==='home'&&!naturalHome?railFloor(wx,wz):undefined
 if(track!==undefined)return track
 const dock=harbor(id,seed)
 if(onPier(dock,wx,wz))return dock.y
 if(id==='home'){
  const park=waterparkGround(wx,wz)
  if(!naturalHome&&park!==undefined)return park
  const quay=naturalHome?undefined:quayGround(wx,wz)
  if(quay!==undefined)return quay
  const z=wz-dock.start,x=Math.abs(wx)
  const terrace=harborTerrace(wx-dock.x,z)
  if(terrace!==undefined)return terrace===null?null:dock.y+terrace
  if(x<1.53&&z>=-8&&z<0)return dock.y
  if(z>7.65&&z<16.35&&x<6.8){
   if(x>1.6&&Math.abs(z-12)<2.38)return null
   return dock.y
  }
 }
 if(id==='home'&&occupied(wx,wz))return null
 const x=wx/span,z=wz/span
 if(id==='deep')return Math.hypot(x,z)<11.6?height(id,x,z,seed)*rise:null
 if(id==='home'){
  // The first aquarium stood here; saved forage slots still count round it.
  if(naturalHome&&Math.abs(wx-5.35*span)<3.32&&Math.abs(wz+4*span)<2.48)return null
  if(naturalHome)return valid(x,z,false,true)?footY(x,z,true)*rise:null
  const planks=roadDeck(wx,wz)
  if(planks!==undefined)return planks
  if(homeSolid(wx,wz))return null
  const boards=wz<-160?boardwalkY(wx,wz):undefined
  if(boards!==undefined)return boards
  const hill=highlandGround(wx,wz,()=>homeHeight(x,z)*rise)
  if(hill!==undefined)return hill
  // The lawn won from the sea lies outside the first shoreline.
  if(onJetty(wx,wz))return 0
  if(greenGrade(wx,wz)>.2){const y=homeHeight(x,z)*rise;return y>-1.45?y:null}
  const original=valid(x,z,exactWalking)
  if(original&&strait(wx,wz)<.05)return footY(x,z)*rise
  // The home islands are walkable down to the wash.
  if(!original&&!headlandBeach(wx,wz,highlandOutside)&&capeGap(wx,wz)<-3&&(longShoreGap(wx,wz)<0||wz<-126&&homeHeight(x,z)>.12)&&(meadowGap(wx,wz)<0||groveBlocked(x,z,exactWalking)))return null
  const h=homeHeight(x,z)
  return h>-.53?h*rise:null
 }
 if(id==='sky'){
  const floor=skyFloor(x,z,seed)
  return floor===null?null:floor*rise
 }
 if(id==='squirrel'&&Math.hypot(x,z+1)<1.55)return null
 if(id==='lava'&&Math.hypot(x,z+2)<1.45)return null
 if(id==='desert'&&[[-5,-4,4],[4,-5,3.4],[7,-1,2]].some(([a,b,w])=>Math.max(Math.abs(x-a!),Math.abs(z-b!))<w!*.5))return null
 const h=height(id,x,z,seed)
 return h<(id==='moon'&&Math.hypot(x,z)<9?-1.13:-.39)?null:h*rise
}
export function landing(id:Region,seed:number,row:boolean|number=false){
 const {x,y,end}=harbor(id,seed)
 const z=end-1.34-Number(row)*2.42
 return [{x:x-.94,y,z},{x:x+.94,y,z}] as const
}
// Keep legacy ground sampling for seeded scenery and saved coordinate anchors.
// Actual walking alone uses the measured trunk footprint.
export function walkingGround(id:Region,seed:number,x:number,z:number){
 if(id==='amazon'){const deck=raftFloor(seed,x,z);if(deck!==undefined)return deck}
 return stillGround(id,seed,x,z)
}
/** The same without the rafts, which are never where they were: for paths and places that must not change. */
export function stillGround(id:Region,seed:number,x:number,z:number){
 if(id==='home'){const built=builtFloor(x,z);if(built!==undefined)return built;const jetty=jettyFloor(x,z);if(jetty!==undefined)return Math.max(jetty,ground(id,seed,x,z,false,true)??jetty)}
 if(id==='amazon'){const planks=stageFloor(seed,x,z);if(planks!==undefined)return planks}
 if(id==='ice'){const arch=bridgeFloor(seed,x,z);if(arch!==undefined)return arch}
 const previous=ground(id,seed,x,z,false,true)
 if(previous!==null||id==='home')return previous
 const span=spanFor(id),u=x/span,v=z/span,r=Math.hypot(u,v)
 if(id==='sky'){const floor=addedSkyFloor(u,v,seed);return floor===null?null:floor*rise}
 if(id==='deep')return r<deepExpandedRadius?expeditionHeight(id,u,v,seed)*rise:null
 // Never turn an existing dry collision (resident/quest object/crater)
 // into a valid walking space merely because the island got larger.
 if(height(id,u,v,seed)>=(id==='moon'&&r<9?-1.13:-.39))return null
 const surface=expeditionHeight(id,u,v,seed)
 return surface>=-.39?surface*rise:null
}
export function advance(id:Region,seed:number,x:number,z:number,dx:number,dz:number,dt:number,blocked:(x:number,z:number)=>boolean=()=>false,overlay?:(x:number,z:number)=>number|null){
 const speed=(id==='home'&&waterparkSwimming(x,z)?2.6:5.6)*Math.min(.05,Math.max(0,dt))/Math.max(1,Math.hypot(dx,dz))
 const floor=(a:number,b:number)=>overlay?.(a,b)??walkingGround(id,seed,a,b)
 const nx=x+dx*speed,nz=z+dz*speed
 if(nx!==x&&floor(nx,z)!==null&&(!blocked(nx,z)||blocked(x,z)))x=nx
 if(nz!==z&&floor(x,nz)!==null&&(!blocked(x,nz)||blocked(x,z)))z=nz
 return {x,z,y:floor(x,z)??0}
}
