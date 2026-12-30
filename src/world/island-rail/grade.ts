import {railCrossings,railLoop} from './route.ts'
import {ahead,along,railAt,railNear} from './line.ts'
import {deckDepth,stops,stopSpace} from './stops.ts'
import {platformScale,railScale} from './size.ts'
import {span} from '../land/scale.ts'
import {eastSteps} from '../harbor-town/quay.ts'
import {districtGrade} from '../harbor/harbor-district.ts'
import {smooth} from '../smooth.ts'

// Trains need an easy slope. The line takes a softened copy of the ground it
// crosses, cuts and banks blend into the lawn, and under the northern cliff it
// stays level in a tunnel. Where the hill is too thin to hide it, earth is
// heaped over the brickwork.
export const tunnelLine=-59.4
// Terrain units from the sleepers to the grass above the barrel.
const roof=2.45
export const inTunnel=(z:number)=>z<tunnelLine
// The paths come up to the boards of a level crossing on level ground.
const gates=railCrossings.map(along)
type Ground=(x:number,z:number)=>number
export function railGrade(base:Ground){
 const n=railLoop.length
 let level=railLoop.map(([x,z])=>Math.max(-.2,Math.min(1.2,base(x/span,z/span))))
 const under=railLoop.map(([,z])=>inTunnel(z)),first=under.indexOf(true),last=under.lastIndexOf(true)
 const lip=(i:number)=>level[(i+n)%n]!,from=lip(first-3),to=lip(last+3)
 for(let i=first-3;i<=last+3;i++)level[(i+n)%n]=from+(to-from)*(i-first+3)/(last-first+6)
 for(let pass=0;pass<3;pass++)level=level.map((_,i)=>{let sum=0;for(let k=-9;k<=9;k++)sum+=level[(i+k+n)%n]!;return sum/19})
 const mouth=[first,last].map(i=>along(railLoop[(i+n)%n]!))
 const profile=(s:number)=>{const {i,t}=railAt(s);return level[i]!+(level[(i+1)%n]!-level[i]!)*t}
 return {profile,shape(x:number,z:number,h:number){
  const u=x*span,v=z*span
  if(inTunnel(v)){
   const near=railNear(u,v)
   if(!near)return h
   const deep=Math.min(near.s-mouth[0]!,mouth[1]!-near.s)
   return h+(Math.max(h,profile(near.s)+roof)-h)*smooth(.1,2.3,deep)*smooth(9.8,3.9,near.d)
  }
  // Public buildings keep the level ground they stand on.
  const free=1-districtGrade(u,v)
  // Ground under a platform is levelled with the track in front of it.
  let out=h
  for(const s of stops){
   if(Math.abs(u-s.x)>23||Math.abs(v-s.z)>23)continue
   const p=stopSpace(s,u,v),away=Math.hypot(Math.max(0,Math.abs(p.x)-s.half-1.6*platformScale),Math.max(0,p.z-.5,-deckDepth-.8-p.z))
   out+=(profile(s.s)-out)*smooth(2.4,.2,away)*free
  }
  // Ease the sand down below the quay steps where the station fill ends.
  if(v>eastSteps.back-1.5&&v<eastSteps.front+2){
   const lip=Math.max(0,eastSteps.left-u,u-eastSteps.right,eastSteps.back-v,v-eastSteps.front)
   out+=(eastSteps.foot/2.8-out)*smooth(1.5,.25,lip)
  }
  const near=railNear(u,v)
  if(!near||near.d>6)return out
  return out+(profile(near.s)-out)*Math.max(smooth(6,3.1,near.d)*free,gates.some(g=>Math.abs(ahead(g,near.s))<2.6*railScale)?smooth(6,2.3*railScale,near.d):smooth(2.58,2.2,near.d))
 }}
}
