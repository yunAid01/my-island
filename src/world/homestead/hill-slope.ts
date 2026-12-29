import {curve} from './curve.ts'
import type {Spot} from './wild-shore.ts'

// A road up the hill for the minibus and for a stroll. It leaves the lane to
// the north-west crossing, climbs on a stone bank laid against the foot of the
// cliff and comes out on the lawn between two fruit trees. The hill itself is
// not touched: the inner kerb follows the face of the cliff. World metres.
const half=1.9
export const hillSlope={half,top:6.9,foot:.02,mouth:41.4} as const
export const slopePoints=[[-50.2,-40],[-51.6,-45.6],[-51.4,-51],[-47.8,-55.9],[-43,-57.1],[-38.6,-58.65],[-34.7,-60.5],[-31,-62.3],[-27.4,-64.2],[-25,-67.7],[-23.9,-71.4],[-23.6,-75]] as const
/** The middle of the road, a metre at a time, from the bottom up. */
export const slopeWay:readonly Spot[]=(()=>{
 const line=curve(slopePoints),at=[0]
 for(let i=1;i<line.length;i++)at.push(at[i-1]!+Math.hypot(line[i]![0]-line[i-1]![0],line[i]![1]-line[i-1]![1]))
 const n=Math.round(at.at(-1)!),out:Spot[]=[];let i=1
 for(let k=0;k<=n;k++){const s=at.at(-1)!*k/n;while(i<at.length-1&&at[i]!<s)i++;const [a,b]=line[i-1]!,[c,d]=line[i]!,t=(s-at[i-1]!)/(at[i]!-at[i-1]!);out.push([a+(c-a)*t,b+(d-b)*t])}
 return out
})()
export const slopeLength=slopeWay.length-1
// Level at both ends and an even climb in between, eased over a few metres.
const from=.6,to=slopeLength-8,ease=4
/** Where the walls and rails end and the lawn lies open on both sides. */
export const slopeOpen=to+.2
export function slopeY(s:number){
 const t=Math.max(0,Math.min(to-from,s-from)),run=to-from-ease,a=Math.min(t,ease),b=Math.max(0,t-(to-from-ease))
 return hillSlope.foot+(hillSlope.top-hillSlope.foot)*(a*a/(2*ease)+Math.max(0,Math.min(t,to-from-ease)-ease)+b-b*b/(2*ease))/run
}
export type OnSlope={s:number,l:number}
/** Metres up the road and to the right of its middle. */
export function onSlope(x:number,z:number,reach=6.5):OnSlope|undefined{
 if(x<-51.8-reach||x>-23.6+reach||z>-40+reach||z<-75-reach)return undefined
 let near=reach,best:OnSlope|undefined
 for(let k=1;k<slopeWay.length;k++){
  const [a,b]=slopeWay[k-1]!,dx=slopeWay[k]![0]-a,dz=slopeWay[k]![1]-b,t=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)
  if(k===1&&t<0||k===slopeLength&&t>1)continue
  const u=Math.max(0,Math.min(1,t)),d=Math.hypot(x-a-u*dx,z-b-u*dz)
  if(d<near){near=d;best={s:k-1+u,l:(z-b)*dx-(x-a)*dz<0?-d:d}}
 }
 return best
}
/** A point beside the middle of the road. */
export function slopePoint(s:number,l=0):Spot{
 const f=Math.max(0,Math.min(slopeLength-1e-6,s)),n=Math.floor(f),t=f-n
 const dir=(i:number)=>{const k=Math.max(0,Math.min(slopeLength-1,i)),[x,z]=slopeWay[k]!,[u,v]=slopeWay[k+1]!,r=Math.hypot(u-x,v-z);return [(u-x)/r,(v-z)/r] as const}
 const [p,q]=t<.5?[dir(n-1),dir(n)]:[dir(n),dir(n+1)],w=t<.5?t+.5:t-.5,dx=p[0]+(q[0]-p[0])*w,dz=p[1]+(q[1]-p[1])*w,r=Math.hypot(dx,dz),[x,z]=slopeWay[n]!,[u,v]=slopeWay[n+1]!
 return [x+(u-x)*t-dz/r*l,z+(v-z)*t+dx/r*l]
}
// null is a wall, undefined is somebody else's ground.
export function slopeGround(x:number,z:number):number|null|undefined{
 const p=onSlope(x,z)
 if(!p)return undefined
 const y=slopeY(p.s),side=Math.abs(p.l)
 if(side<=half)return y
 if(p.s>slopeOpen)return undefined
 return side<half+.6&&y>.28?null:undefined
}
export const slopeReserved=(x:number,z:number,margin=0)=>{
 const p=onSlope(x,z,half+1.6+margin)
 return !!p&&(p.l>-half-1.6-margin&&p.l<half+1.1+margin)
}
