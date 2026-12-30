import {slopeEdge,slopeRails} from '../../world/homestead/hill-brow.ts'
import {hillSlope,slopeLength,slopeOpen,slopePoint,slopeWay,slopeY} from '../../world/homestead/hill-slope.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {guardRail} from './cliff-connectors.ts'
import {brickLane,laneSlabs} from './park/paving.ts'

// The road up the hill: a stone bank with a coping on both edges, flagstones up
// the middle and the timber rail of the hill where it is open.
const stones=[0xb8614a,0xc46f54,0xaa5641,0xbe674d],cap=0xe9dcc2,bed=0xd0b48f,core=0x8f4c3a
const last=slopeOpen+.6,course=.34
type Sample=ReturnType<typeof terrainMesh>
function wall(k:Joiner,sample:Sample,side:1|-1){
 const reach=side*(hillSlope.half+.3)
 for(let s=1.2,i=0;s<last;s+=.98,i++){
  const [x,z]=slopePoint(s+.49,reach),[a,b]=slopePoint(s,reach),[u,v]=slopePoint(s+.98,reach),l=Math.hypot(u-a,v-b),ry=Math.atan2(u-a,v-b),y=slopeY(s+.49),lean=-Math.atan2(slopeY(s+.98)-slopeY(s),l)
  const foot=Math.min(sample(a,b),sample(x,z),sample(u,v))-.25,high=y-foot
  k.within(x,y,z,{ry},()=>{
   // The coping follows the road; the courses below it lie level.
   k.box(cap,0,.05,0,.56,.2,Math.hypot(l,l*Math.tan(lean))-.02,{rx:lean},.04)
   if(high>.2)k.box(core,-side*.06,-high/2-.02,0,.3,high,l+.06,undefined,0)
   for(let j=0,h=y-.14;h>foot;j++){
    const top=Math.floor((h+.02)/course)*course,low=Math.max(foot,h-top<.12?top-course:top),size=h-low
    k.box(stones[(i*3+j*5+(i*j)%3)%4]!,side*.03*((i+j)%3-1),(h+low)/2-y,(j%2?.13:-.13)*(l>.9?1:0),.5,size-.035,l*.97,undefined,.05)
    h=low
   }
  })
 }
}
export function slopeRoad(k:Joiner,slabs:Joiner,sample=terrainMesh(false)){
 for(const side of [1,-1] as const)wall(k,sample,side)
 // A bed of gravel from wall to wall under the flagstones.
 for(let s=.8;s<slopeLength-2.4;s+=.5){
  const [a,b]=slopePoint(s),[u,v]=slopePoint(s+.5),l=Math.hypot(u-a,v-b),y0=slopeY(s),y1=slopeY(s+.5)
  k.within((a+u)/2,(y0+y1)/2,(b+v)/2,{ry:Math.atan2(u-a,v-b)},()=>k.box(bed,0,-.17,0,hillSlope.half*2+(s<last?.3:-1.4),.3,l*1.4,{rx:-Math.atan2(y1-y0,l)},0))
 }
 laneSlabs(slabs,(x,z)=>{
  let near=0,far=Infinity
  slopeWay.forEach(([a,b],i)=>{const d=(a-x)**2+(b-z)**2;if(d<far){far=d;near=i}})
  const [a,b]=slopeWay[near]!,[u,v]=slopeWay[Math.min(slopeLength,near+1)]!,[p,q]=slopeWay[Math.max(0,near-1)]!,r=Math.hypot(u-p,v-q)
  return slopeY(near+((x-a)*(u-p)+(z-b)*(v-q))/r)+.02
 },slopeWay.filter((_,i)=>i>0&&i<slopeLength-1),brickLane)
 for(const {side,from,to} of slopeRails){
  const n=Math.round((to-from)/2.45),points=Array.from({length:n+1},(_,i)=>{const s=from+(to-from)*i/n,[x,z]=slopePoint(s,side*slopeEdge);return [x,slopeY(s),z] as const})
  guardRail(k,points,sample,[false,false])
 }
}
