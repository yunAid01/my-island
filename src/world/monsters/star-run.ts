import {gardenLandRadius,gardenConnectorArea} from '../park/park-garden-district.ts'

// Boarding remains at a real station, now on the western shoreline. The
// closed route follows the northern coast, wraps the garden peninsula, and
// crosses high over the harbor before returning to the west.
export const coasterStation={x:-61,z:-35,goal:{x:-56.5,z:-35}} as const
export const coasterStationBlocked=(x:number,z:number)=>x>coasterStation.x-1.95&&x<coasterStation.x+3.55&&z>coasterStation.z-8&&z<coasterStation.z+11.2
const knots=[
 [-61,2.6,-35],[-61,2.6,-42],[-64.8,5,-49],[-65.5,10,-57],[-61,17,-68],
 [-52,23,-72],[-35,24,-73],[-15,18,-73],[5,9,-73],[26,8,-73],
 [46,14,-72],[60,20,-65],[66,14,-55],[66,9,-38],[67,7,-28],
 [78,11,-29],[96,16,-31],[115,16,-25],[125,11,-10],[125,8,3],
 [116,11,15],[99,16,20],[83,14,17],[68,12,19],[50,11,19],
 [30,8,19],[12,13,19],[0,17,19],[-12,13,19],[-30,8,19],
 [-50,10,17.5],[-64,11,12],[-65,9,-2],[-65,7,-17],[-63,4.4,-24],
 [-61,2.6,-28],[-61,2.6,-31]
] as const
const at=(i:number)=>knots[(i+knots.length)%knots.length]!
function curve(u:number){
 const i=Math.floor(u),t=u-i
 function axis(k:number){
  const a=at(i-1)[k]!,b=at(i)[k]!,c=at(i+1)[k]!,d=at(i+2)[k]!
  return b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
 }
 return {x:axis(0),y:axis(1),z:axis(2)}
}
const resolution=48,peakIndex=6*resolution
const samples=[{...curve(0),d:0,t:0,speed:0}]
const ease=(q:number)=>Math.max(0,Math.min(1,q))
for(let i=1;i<=knots.length*resolution;i++){
 const p=curve(i/resolution),a=samples[i-1]!
 const step=Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)
 samples.push({...p,d:a.d+step,t:0,speed:0})
}
export const length=samples[samples.length-1]!.d
export const coasterTieCount=Math.ceil(length/1.12),coasterSupportStep=10
export const liftFrom=7,liftTo=samples[peakIndex]!.d,brakeFrom=length-38,brakeTo=length-5
for(let i=1;i<samples.length;i++){
 const p=samples[i]!,a=samples[i-1]!,u=i/resolution,step=p.d-a.d
 const free=Math.min(22,Math.sqrt(36+2*9.81*Math.max(0,24-p.y)))
 const launch=Math.sqrt(4.9*p.d),chain=4.45+1.55*ease(u-5)
 const brake=Math.sqrt(2*6.2*Math.max(0,length-p.d))
 p.speed=Math.min(u<=6?Math.min(launch,chain):free,brake)
 p.t=a.t+2*step/(a.speed+p.speed)
}
export const lap=samples[samples.length-1]!.t
function sample(k:'t'|'d',v:number){
 let i=0,j=samples.length-1
 while(j-i>1){
  const mid=(i+j)>>1
  if(samples[mid]![k]<=v)i=mid
  else j=mid
 }
 const a=samples[i]!,b=samples[j]!,s=ease((v-a[k])/(b[k]-a[k]))
 const lerp=(key:keyof typeof a)=>a[key]+(b[key]-a[key])*s
 return {x:lerp('x'),y:lerp('y'),z:lerp('z'),speed:lerp('speed'),distance:lerp('d')}
}
export function run(t:number){
 const {distance,speed}=sample('t',t)
 return {distance,speed,done:t>=lap}
}
function position(d:number){return sample('d',((d%length)+length)%length)}
export function rail(distance:number){
 const p=position(distance),a=position(p.distance-1.22),b=position(p.distance+1.22)
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
 const curve=(p.z-a.z)*(b.x-p.x)-(p.x-a.x)*(b.z-p.z)
 const roll=Math.atan(curve*Math.min(12,p.speed*p.speed/17.9))*.50
 return {x:p.x,y:p.y,z:p.z,dx,dy,dz,roll}
}


// Every support footing is kept beyond the public walkable footprint or
// outside the garden peninsula. Supports at the station itself are omitted.
// The footing radius corresponds to the rendered concrete base and braces.
export function coasterFoot(distance:number){
 const p=rail(distance);let {x,z}=p
 if(Math.abs(x-coasterStation.x)<3.8&&z>coasterStation.z-9&&z<coasterStation.z+12)return null
 if(x<=66&&Math.abs(x)<65.2&&z>-72.2&&z<16.8){
  const west=65.2+x,east=65.2-x,north=z+72.2,south=16.8-z
  const nearest=Math.min(west,east,north,south)
  if(nearest===west)x=-65.2;else if(nearest===east)x=65.2;else if(nearest===north)z=-72.2;else z=16.8
 }
 if(x>63&&(gardenConnectorArea(x,z,2)||gardenLandRadius(x,z)<1.04))return null
 if(Math.abs(x)<11&&z>14)return null // open ferry channel
 const mainLand=((x/67.67)**14+((z+28)/45.78)**14)**(1/14)<.98
 const gardenLand=x>63&&gardenLandRadius(x,z)<.98
 return {x,z,y:mainLand||gardenLand?-.1:-1.38,top:p.y-.4,line:z<-70?'north':z>16?'south':x<0?'west':'east'}
}
