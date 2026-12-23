// The platform is on the west straight. Positive distance heads north, then
// climbs above the palace, drops along the east garden and crosses the pier.
const knots=[
 [-33,2.6,-13],[-33,2.6,-19],[-33,4,-25],[-30,7.5,-31],[-23,12.8,-34],
 [-14,18.9,-35],[-6,21.1,-35.5],[1,19,-36],[10,10,-36],[17,6.6,-36],
 [26,9,-35],[34,13.6,-30],[36,11,-22],[34,5.8,-12],[34,4.9,-5],
 [36,8.2,4],[33,11,12],[26,9,17],[18,9.2,18],[9,15.4,18.5],
 [0,17.4,18.7],[-10,13.6,18.4],[-21,6,18],[-29,6.7,16],
 [-34,9.2,10],[-34,6.5,4],[-33,3,-2],[-33,2.6,-8]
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
const samples=[{...curve(0),d:0,t:0,speed:0}]
const ease=(q:number)=>Math.max(0,Math.min(1,q))
for(let i=1;i<=knots.length*48;i++){
 const u=i/48,p=curve(u),a=samples[i-1]!
 const step=Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)
 const d=a.d+step
 // Chain lift, then v²=v0²+2gh. Trim brakes precede the station.
 const free=Math.sqrt(36+2*9.81*Math.max(0,21.1-p.y))
 const takeoff=Math.sqrt(4.9*d)
 const speed=u<=6?Math.min(takeoff,4.45+1.55*ease(u-5)):
  Math.min(free,Math.sqrt(2*6.2*(knots.length-u)*5.3))
 samples.push({...p,d,t:a.t+2*step/(a.speed+speed),speed})
}
export const {d:length,t:lap}=samples[samples.length-1]!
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
 const roll=Math.atan(curve*Math.min(12,p.speed*p.speed/17.9))*.61
 return {x:p.x,y:p.y,z:p.z,dx,dy,dz,roll}
}
