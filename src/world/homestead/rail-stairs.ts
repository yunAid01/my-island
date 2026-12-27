// East of the waterfall, the footway follows the outside of the tunnel.
import {smooth} from '../smooth.ts'
export const railStair={x:49.5,z:-73.9,side:1.55,top:3.6,end:19.6,landing:1.6,rise:6.9/36,run:.4}
const {x,z,side,top,end,rise,run,landing}=railStair
export const stairPoint=(d:number,s=0)=>[x+.8*d+.6*s,z+.6*d-.8*s] as const
const along=(u:number,v:number)=>.8*(u-x)+.6*(v-z)
const across=(u:number,v:number)=>Math.abs(.6*(u-x)-.8*(v-z))
export const railStairNear=(u:number,v:number,m=0)=>u>45-m&&u<69+m&&v>-79-m&&v<-58+m&&
 along(u,v)>-3-m&&along(u,v)<end+.5+m&&across(u,v)<side+.4+m
// The intermediate landing connects two equal flights.
export const stairFlights=[[top,top+18*run,6.9,18],[top+18*run,end-18*run,18*rise,1],[end-18*run,end,18*rise,18]] as const
export function railStairGround(u:number,v:number){
 if(!railStairNear(u,v))return
 const d=along(u,v)
 if(d<top-.2)return 6.9
 if(d>end)return 0
 if(across(u,v)>side-.2)return null
 for(const [start,finish,y,n] of stairFlights){
  if(d<finish)return y-(n===1?0:Math.floor(Math.max(0,d-start)/run))*rise
 }
 return 0
}
// Only grade the soil underneath the masonry, after the railway embankment
// has been computed. The route, tunnel and elevation of the train stay put.
export function railStairBed(u:number,v:number,h:number){
 if(!railStairNear(u,v,2.4))return h
 const d=along(u,v),t=Math.min(18,Math.max(0,(d-top)/run))+Math.min(18,Math.max(0,(d-top-18*run-landing)/run))
 const y=6.9-t*rise-.19*smooth(top-1.8,top,d)
 return h+(y/2.8-h)*smooth(3.95,2.65,across(u,v))*smooth(end+1.25,end-.5,d)
}
