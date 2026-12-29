import {smooth} from '../smooth.ts'
import {curve} from './curve.ts'
import {hillPier} from './hill-park.ts'
import {wildShore,type Spot} from './wild-shore.ts'

// The first island grown longer to the south and north, in one outline with
// its old coast. In the south a broad arm runs down from the west coast and
// turns east below the harbour, a shorter one runs down from the east coast,
// and ships leave the calm bay between their ends. The low land under the hill
// repeats that figure round the fishing pier. Nothing that stood before moves.
// World metres.
const outlines:readonly (readonly Spot[])[]=[
 [[-109,34],[-104,56],[-96,74],[-102,98],[-98,122],[-88,140],[-96,162],[-92,184],[-78,196],[-58,194],[-40,202],[-18,198],[-2,202],[16,200],[27,190],[22,176],[8,170],[-8,176],[-24,168],[-38,170],[-48,156],[-46,138],[-56,120],[-50,100],[-54,84],[-60,66],[-80,40]],
 [[122,44],[108,64],[110,84],[103,98],[107,118],[101,132],[102,149],[91,166],[78,174],[64,168],[60,154],[62,142],[60,129],[68,114],[74,98],[70,80],[84,60]],
 // West of this one the station's sea express runs out over open water.
 [[-32,-134],[-42,-148],[-36,-164],[-49,-178],[-47,-196],[-31,-211],[-8,-203],[9,-211],[22,-198],[10,-187],[8,-176],[5,-168],[6,-148]],
 [[42,-146],[33,-164],[28,-180],[36,-190],[41,-201],[56,-198],[69,-194],[66,-178],[73,-162],[70,-140]]
]
export const longCoasts=outlines.map((o,i)=>wildShore(o,i+31,.8))
const far=(x:number,z:number)=>Math.abs(x)>128||z>-126&&z<34||z<60&&(x<-110||x>124)
// Metres inside the new shore, negative at sea.
export const longShoreGap=(x:number,z:number)=>far(x,z)?-99:longCoasts.reduce((most,s)=>Math.max(most,s.gap(x,z)),-99)
// Winding dirt roads out to the far ends, of one piece with the old ones: in
// the south they fork from the roads to the home islands just outside the
// railway, one passes the end of the friends' lane, and in the north they start
// where the boardwalks from the fishing pier come down to the sand.
export const longLanes:readonly (readonly Spot[])[]=([
 [[-102,44.6],[-99.6,52],[-91,62],[-80,74],[-75,90],[-80,107],[-79,122],[-69,136],[-66,150],[-74,164],[-70,177],[-54,184.5],[-37,182],[-21,186.5],[-6,184],[8,185]],
 [[112,43],[109.6,50],[101,60],[95.5,74],[91,88],[85.5,100.3],[82,106],[77.6,111.5],[75.5,118],[74,125],[71.6,132],[70.6,139],[71.6,146],[76.6,151],[78,157]],
 [[-.6,-162],[-6,-162.2],[-14,-165],[-20,-173],[-17,-184],[-8,-190],[2,-194.4]],
 [[35.5,-165.8],[36.4,-169],[38.4,-176],[44,-183.5],[51.4,-186]]
] as const).map(l=>curve(l))
export const laneHalf=1.25
// A look-out bench at the end of each road; the third number turns it. The road
// beside the harbour has the big one of sea-bench.ts instead.
export const longBenches=[[11,185.4,Math.PI/2],[4.8,-195.4,Math.PI/2],[54,-187.6,Math.PI]] as const
const spans=longLanes.map(l=>{const xs=l.map(p=>p[0]),zs=l.map(p=>p[1]);return [Math.min(...xs)-6,Math.max(...xs)+6,Math.min(...zs)-6,Math.max(...zs)+6] as const})
export const nearLongLane=(x:number,z:number,margin=0)=>longLanes.some((lane,n)=>{
 const [left,right,back,front]=spans[n]!
 return x>left&&x<right&&z>back&&z<front&&lane.some(([a,b],i)=>{
  const [u,v]=lane[i+1]??[a,b],dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)<laneHalf+margin
 })
})
// Their planks ease from the pier down to the sand they end on.
export const boardwalks=[
 {from:hillPier.left,to:0,z:-162,half:1,foot:-.44},
 {from:hillPier.right,to:35,z:-165.4,half:.75,foot:-1.24}
] as const
export function boardwalkY(x:number,z:number){
 for(const b of boardwalks){
  if(Math.abs(z-b.z)>=b.half)continue
  const t=(x-b.from)/(b.to-b.from)
  if(t>-.03&&t<=1)return hillPier.y+(b.foot-hillPier.y)*smooth(0,1,t)
 }
 return undefined
}
// Terrain units, on the same beach profile as the meadow shore.
export function longShore(x:number,z:number,h:number){
 const gap=longShoreGap(x,z)
 if(gap<-10)return h
 return Math.max(h,-.42*smooth(9,4,gap)-.28*smooth(4,0,gap)-2.3*smooth(0,-10,gap))
}
