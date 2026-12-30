import {bridgeRise,homeRoads,roadBridges} from '../homestead/roads.ts'
import {westStationLayout} from '../homestead/station-layout.ts'
import type {Spot} from '../homestead/wild-shore.ts'
import {walkingGround} from '../travel/journey.ts'
import {hillCall} from '../homestead/hill-bus-lane.ts'
import {onSlope} from '../homestead/hill-slope.ts'
import {hillSides,hillWay,stationRoads,stations} from './station-bay.ts'

// The whole road of a minibus, a sample a metre: from the stop by the station
// over the level crossing and the bridge to the lay-by at the home island.
// `side` and `far` tell on which side of it the two lay-bys are. The road on the
// hill has neither crossing nor bridge, but `call`, a stop on the way.
export type Road={line:readonly Spot[],rise:readonly number[],length:number,gate:number,bridge:number,side:1|-1,far:1|-1,pace:readonly number[],call?:number}
const near=(line:readonly Spot[],[x,z]:Spot)=>line.reduce((best,p,i)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(line[best]![0]-x,line[best]![1]-z)?i:best,0)
// No faster round a bend than the passengers like, and brakes on well before it.
export function bends(line:readonly Spot[]){
 const limit=line.map((_,k)=>{
  const [a,b,c]=[line[Math.max(0,k-3)]!,line[k]!,line[Math.min(line.length-1,k+3)]!],turn=Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])
  return k<3||k>line.length-4?99:Math.sqrt(4*3/Math.max(1e-3,Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))))
 })
 return line.map((_,k)=>{let most=99;for(let j=Math.max(0,k-14);j<=Math.min(line.length-1,k+14);j++)most=Math.min(most,Math.sqrt(limit[j]!**2+9*Math.abs(j-k)));return most})
}
let made:Road[]|undefined
function islands():Road[]{
 return roadBridges().map((b,i)=>{
  const inner=stationRoads[i]!,start=homeRoads[i]!.slice(1,near(homeRoads[i]!,b.line[0]!)),land:Spot[]=[...inner,...start],bridge=land.length,line=[...land,...b.line]
  // Round off the corner at the crossing; the bridge itself stays as it is.
  for(let pass=0;pass<8;pass++){const old=[...line];for(let k=inner.length-9;k<bridge;k++)line[k]=[(old[k-1]![0]+old[k]![0]*2+old[k+1]![0])/4,(old[k-1]![1]+old[k]![1]*2+old[k+1]![1])/4]}
  const raw=line.map(([x,z],k)=>k<bridge?walkingGround('home',0,x,z)??bridgeRise(b,0):bridgeRise(b,(k-bridge)/b.length))
  const rise=raw.map((y,k)=>k&&k<bridge?(raw[k-1]!+y*2+raw[k+1]!)/4:y)
  return {line,rise,length:line.length-1,gate:near(line,inner.at(-1)!),bridge,side:stations[i]!.side,far:-1,pace:bends(line)}
 })
}
// Gently up and down the slope, and slow in the village lane.
const easy=hillWay.map(([x,z])=>z>-42||onSlope(x,z,2)?7.5:12)
const hill=():Road=>({line:hillWay,rise:hillWay.map(([x,z])=>walkingGround('home',0,x,z)??0),call:near(hillWay,hillCall),length:hillWay.length-1,gate:-1e9,bridge:1e9,...hillSides,pace:bends(hillWay).map((v,k)=>{let most=v;for(let j=Math.max(0,k-9);j<=Math.min(easy.length-1,k+9);j++)most=Math.min(most,Math.sqrt(easy[j]!**2+9*Math.abs(j-k)));return most})})
let withHill:Road[]|undefined
// The hill's line needs the big station on the hill, where the new islands have it.
export function busRoads():readonly Road[]{
 made??=islands()
 return westStationLayout()?withHill??=[...made,hill()]:made
}
