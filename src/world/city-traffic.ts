// 미래도시 traffic. Right-hand lanes, two signalled junctions on the spine
// road, a bus stop at the avenue shelter, and tunnels at both ends where
// vehicles enter and leave out of sight.
// Every vehicle is driven once, ahead of time, by a small physical model:
// it accelerates and brakes within tyre limits, slows for corners so the
// sideways pull stays gentle, keeps a gap to the car in front, stops for red
// and for yellow when it can, and the bus waits at its stop. The run is
// periodic (a whole number of signal cycles), so any moment can be looked up.
import {cityRoads} from './city-district.ts'

const {sin,cos,abs,hypot,sqrt,min,max,PI}=Math
export type VehicleKind='compact'|'suv'|'sports'|'taxi'|'police'|'fire'|'ambulance'|'courier'|'moto'|'tank'|'bus'
// Shared by the traffic, the player's rides and the models.
export const vehicleSize:Record<VehicleKind,readonly [length:number,width:number]>={
 compact:[3.3,1.66],suv:[4.3,1.94],sports:[4.3,1.9],taxi:[4.3,1.84],police:[4.3,1.84],fire:[6.3,2.3],ambulance:[4.8,2],courier:[2.05,.8],moto:[2.05,.8],tank:[2.7,1.6],bus:[10.95,2.49]
}
export {signalAt,walkAt,signalCycle,junctions,crosswalks,type Junction,type SignalGroup,type Signal} from './city-signals.ts'
import {signalAt,signalCycle,crosswalks,onCrosswalk,type Junction,type SignalGroup} from './city-signals.ts'
import {walkerAt,cityWalkers} from './city-walkers.ts'

// Lane centres: 1.5 m either side of each centre line; the south street is
// a single eastbound lane.
export function laneOf(road:'avenue'|'spine',dir:1|-1){
 return road==='avenue'?cityRoads.avenue+1.5*dir:cityRoads.spine-1.5*dir
}
export const tunnelX=79.5
// The westbound bus stops with its middle here, clear of the crossings.
export const busStopX=-24
const far=92,turnR=4

type Sample={x:number,z:number,yaw:number,k:number}
type Stop={s:number,kind:'signal',junction:Junction,group:SignalGroup}|{s:number,kind:'dwell',time:number}
type Route={pts:Sample[],len:number,stops:Stop[]}
const STEP=.25
function turtle(x:number,z:number,yaw:number){
 const pts:Sample[]=[{x,z,yaw,k:0}],marks:Record<string,number>={}
 const forward=(d:number)=>{
  const n=max(1,Math.round(abs(d)/STEP))
  for(let i=1;i<=n;i++)pts.push({x:x+=sin(yaw)*d/n,z:z+=cos(yaw)*d/n,yaw,k:0})
 }
 return {
  // Drive straight until the given coordinate is reached.
  to(axis:'x'|'z',v:number){forward(axis==='x'?(v-x)/sin(yaw):(v-z)/cos(yaw))},
  // Positive angle turns left (yaw grows), on a circle of radius r.
  turn(angle:number,r=turnR){
   const s=Math.sign(angle),cx=x+cos(yaw)*r*s,cz=z-sin(yaw)*r*s,n=max(2,Math.round(abs(angle)*r/STEP))
   for(let i=1;i<=n;i++){
    const y=yaw+angle*i/n
    pts.push({x:cx-cos(y)*r*s,z:cz+sin(y)*r*s,yaw:y,k:s/r})
   }
   yaw+=angle;x=cx-cos(yaw)*r*s;z=cz+sin(yaw)*r*s
  },
  mark(name:string){marks[name]=pts.length-1},
  done(stops:(at:(name:string)=>number)=>Stop[]):Route{
   const s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]!+hypot(pts[i]!.x-pts[i-1]!.x,pts[i]!.z-pts[i-1]!.z))
   const route={pts,len:s[s.length-1]!,stops:[] as Stop[],s}
   route.stops=stops(name=>s[marks[name]!]!).sort((a,b)=>a.s-b.s)
   return route
  }
 }
}
// Stop lines sit just before each crosswalk.
const stopAt={eastAvenue:-9.2,westAvenue:9.2,northSpine:-10.8,eastStreet:-8.2,southSpine:7.2}
type RouteId='east'|'west'|'south'|'north'
function routes():Record<RouteId,Route&{s:number[]}>{
 const {avenue,street}=cityRoads
 const east=turtle(-far,laneOf('avenue',1),PI/2)
 east.to('x',stopAt.eastAvenue);east.mark('stop');east.to('x',far)
 const west=turtle(far,laneOf('avenue',-1),-PI/2)
 west.to('x',stopAt.westAvenue);west.mark('stop');west.to('x',busStopX);west.mark('bus');west.to('x',-far)
 // Avenue east, right onto the spine south, left onto the street east.
 const south=turtle(-far,laneOf('avenue',1),PI/2)
 south.to('x',stopAt.eastAvenue);south.mark('stop1');south.to('x',laneOf('spine',1)-turnR);south.turn(-PI/2)
 south.to('z',stopAt.southSpine);south.mark('stop2');south.to('z',street-turnR);south.turn(PI/2);south.to('x',far)
 // Street east, left onto the spine north, right onto the avenue east.
 const north=turtle(-far,street,PI/2)
 north.to('x',stopAt.eastStreet);north.mark('stop1');north.to('x',laneOf('spine',-1)-turnR);north.turn(PI/2)
 north.to('z',stopAt.northSpine);north.mark('stop2');north.to('z',laneOf('avenue',1)+turnR);north.turn(-PI/2);north.to('x',far)
 void avenue
 return {
  east:east.done(at=>[{s:at('stop'),kind:'signal',junction:'avenue',group:'main'}]),
  west:west.done(at=>[{s:at('stop'),kind:'signal',junction:'avenue',group:'main'},{s:at('bus'),kind:'dwell',time:8}]),
  south:south.done(at=>[{s:at('stop1'),kind:'signal',junction:'avenue',group:'main'},{s:at('stop2'),kind:'signal',junction:'street',group:'side'}]),
  north:north.done(at=>[{s:at('stop1'),kind:'signal',junction:'street',group:'main'},{s:at('stop2'),kind:'signal',junction:'avenue',group:'side'}])
 } as Record<RouteId,Route&{s:number[]}>
}

type Spec={kind:VehicleKind,route:RouteId,enter:number,length:number,width:number,cruise:number,accel:number,brake:number,grip:number}
const car=(kind:VehicleKind,route:RouteId,enter:number,cruise=11):Spec=>({kind,route,enter,length:vehicleSize[kind][0],width:vehicleSize[kind][1],cruise,accel:2.3,brake:2.6,grip:2.4})
const bus:Spec={...car('bus','west',31,9.5),accel:1.2,brake:1.8,grip:1.5}
// Entries on the same tunnel lane are at least six seconds apart.
const fleetSpecs:Spec[]=[
 car('suv','east',83),car('taxi','west',10,11.5),bus,car('compact','south',22,10),car('courier','east',47,10.5),
 car('compact','north',40),car('suv','west',63,10.5),car('courier','south',68,10),car('taxi','east',5,11.5),car('police','east',30,10.5),
 car('compact','west',48,10),car('taxi','west',78),car('suv','north',15,10.5),car('compact','north',85,10)
]
export const cityFleet=fleetSpecs.map(({kind,length,width})=>({kind,length,width}))
// Six signal cycles, the same as the walkers' lap, so drivers can wait for them.
export const trafficLap=signalCycle*6
const spawnEvery=signalCycle*3

export type VehicleState=State
type State={x:number,z:number,yaw:number,speed:number,accel:number,curve:number,s:number,active:boolean,visible:boolean}
const dt=.05,maxBrake=6,minGap=2.4
let table:{route:Route&{s:number[]},rows:Float32Array}[]|undefined
const COLS=8
function locate(r:Route&{s:number[]},s:number):Sample{
 const S=r.s;let lo=0,hi=S.length-1
 if(s<=0)return r.pts[0]!
 if(s>=r.len)return r.pts[hi]!
 while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]!<=s)lo=m;else hi=m}
 const a=r.pts[lo]!,b=r.pts[hi]!,u=(s-S[lo]!)/(S[hi]!-S[lo]!||1)
 return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,yaw:a.yaw+(b.yaw-a.yaw)*u,k:u<.5?a.k:b.k}
}
function simulate(){
 const R=routes()
 // Corner speed caps, then a backward pass so drivers brake before a bend.
 const caps=fleetSpecs.map(v=>{
  const r=R[v.route],cap=r.pts.map(p=>p.k?min(v.cruise,sqrt(v.grip/abs(p.k))):v.cruise)
  for(let i=cap.length-2;i>=0;i--)cap[i]=min(cap[i]!,sqrt(cap[i+1]!**2+2*v.brake*(r.s[i+1]!-r.s[i]!)))
  return cap
 })
 const capAt=(i:number,s:number)=>{const r=R[fleetSpecs[i]!.route],S=r.s;let lo=0,hi=S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]!<=s)lo=m;else hi=m}return caps[i]![lo]!}
 type Car={spec:number,s:number,v:number,a:number,stopGo:Map<number,boolean>,served:Set<number>,wait:number}
 const laps=4,steps=Math.round(trafficLap*laps/dt),perLap=Math.round(trafficLap/dt)
 const rows=fleetSpecs.map(()=>new Float32Array(perLap*COLS))
 const live:(Car|undefined)[]=fleetSpecs.map(()=>undefined)
 const spawned=fleetSpecs.map(()=>-1)
 for(let n=0;n<steps;n++){
  const t=n*dt,lap=Math.floor(t/trafficLap),inLap=t-lap*trafficLap
  // Each vehicle sets off every three signal cycles, twice a lap.
  const round=Math.floor(t/spawnEvery),inRound=t-round*spawnEvery
  fleetSpecs.forEach((v,i)=>{if(!live[i]&&spawned[i]!<round&&inRound>=v.enter){live[i]={spec:i,s:0,v:v.cruise*.8,a:0,stopGo:new Map(),served:new Set(),wait:0};spawned[i]=round}})
  const at=live.map((c,i)=>c?locate(R[fleetSpecs[i]!.route],c.s):undefined)
  // Crossings someone is on now or will step onto within 3 s.
  const busy=crosswalks.filter(cw=>cityWalkers.some((_,w)=>[0,1,2,3].some(ahead=>{const p=walkerAt(t+ahead,w);return p.crossing&&onCrosswalk(cw,p.x,p.z,.4)})))
  const next=live.map((c,i)=>{
   if(!c)return undefined
   const v=fleetSpecs[i]!,r=R[v.route],here=at[i]!,front=c.s+v.length/2
   let want=capAt(i,c.s)
   const hold=(d:number)=>{want=min(want,sqrt(2*v.brake*max(0,d)))}
   r.stops.forEach((st,k)=>{
    const d=st.s-front
    if(st.kind==='dwell'){
     const centre=st.s-c.s
     if(c.served.has(k)||centre<-1)return
     if(centre<60)want=min(want,sqrt(2*v.brake*max(0,centre)))
     if(centre<.6&&c.v<.05){c.wait+=dt;if(c.wait>=st.time){c.served.add(k);c.wait=0}}
     return
    }
    if(d<-.5||d>70)return
    const light=signalAt(t,st.junction,st.group)
    if(light==='green'){c.stopGo.delete(k);return}
    // On yellow, stop if it can be done comfortably; otherwise carry on through.
    // A car held at the line (say for people crossing) decides afresh.
    if(c.v<.5&&d>-.3)c.stopGo.delete(k)
    if(!c.stopGo.has(k))c.stopGo.set(k,light==='red'||d>c.v*c.v/(2*v.brake)-.5)
    if(c.stopGo.get(k))hold(d-.3)
   })
   // Stop short of a zebra crossing while anyone is on it.
   // Walk the road ahead (turns included) and stop before the first busy
   // crossing, but never with the body left standing on another crossing.
   crosswalks.forEach((cw,k)=>{if(!busy.includes(cw))c.stopGo.delete(1000+k)})
   if(busy.length){
    const spans:[number,number][]=[];let open=-1,stopAt=Infinity,key=-1
    for(let ds=0;ds<44;ds+=.5){
     const p=locate(r,front+ds),on=crosswalks.filter(cw=>onCrosswalk(cw,p.x,p.z,v.width/2+.3))
     if(on.length&&open<0)open=ds
     if(!on.length&&open>=0){spans.push([open,ds]);open=-1}
     const hit=on.find(cw=>busy.includes(cw))
     if(stopAt===Infinity&&hit){stopAt=ds-1.5;key=1000+crosswalks.indexOf(hit)}
    }
    if(stopAt<Infinity){
     const reach=c.v*c.v/(2*v.brake)-.5,first=stopAt
     for(let moved=true;moved;){moved=false;for(const [a,b] of spans)if(a>0&&a-1.5<stopAt&&b>stopAt-v.length){stopAt=a-1.5;moved=true}}
     // Too close to stop comfortably even for the busy crossing: clear it
     // before people step out. Decided once per crossing, like a yellow light.
     if(stopAt<=reach)stopAt=first
     if(!c.stopGo.has(key))c.stopGo.set(key,first>reach||c.v<1)
     if(c.stopGo.get(key))hold(stopAt)
    }
   }
   // Keep a gap to whoever is ahead in the same direction.
   live.forEach((o,j)=>{
    if(!o||j===i)return
    const p=at[j]!,dx=p.x-here.x,dz=p.z-here.z,f=dx*sin(here.yaw)+dz*cos(here.yaw),l=dx*cos(here.yaw)-dz*sin(here.yaw)
    if(f<=0||f>60||abs(l)>1.7||cos(p.yaw-here.yaw)<.3)return
    const gap=f-(v.length+fleetSpecs[j]!.length)/2-minGap
    want=min(want,sqrt(o.v*o.v+2*v.brake*max(0,gap)),gap<=0?0:Infinity)
   })
   const a=c.v<want?min(v.accel,(want-c.v)/dt):-min(maxBrake,(c.v-want)/dt)
   return {a,v:max(0,c.v+a*dt)}
  })
  live.forEach((c,i)=>{
   if(!c)return
   const q=next[i]!;c.a=q.a;c.v=q.v;c.s+=c.v*dt
   if(c.s>=R[fleetSpecs[i]!.route].len)live[i]=undefined
  })
  if(lap===2){
   const row=Math.round(inLap/dt)
   if(row<perLap)live.forEach((c,i)=>{
    const out=rows[i]!,o=row*COLS
    if(!c)return
    const p=locate(R[fleetSpecs[i]!.route],c.s)
    out.set([p.x,p.z,p.yaw,c.v,c.a,p.k,c.s,1],o)
   })
  }
 }
 return fleetSpecs.map((v,i)=>({route:R[v.route],rows:rows[i]!}))
}
const parked=(r:Route):State=>{const p=r.pts[0]!;return {x:p.x,z:p.z,yaw:p.yaw,speed:0,accel:0,curve:0,s:0,active:false,visible:false}}
export function vehicleAt(t:number,i:number):State{
 table??=simulate()
 const {route,rows}=table[i]!,n=rows.length/COLS
 const u=((t%trafficLap+trafficLap)%trafficLap)/dt,a=Math.floor(u)%n,b=(a+1)%n,f=u-Math.floor(u)
 const A=a*COLS,B=b*COLS
 if(!rows[A+7]&&!rows[B+7])return parked(route)
 const row=!rows[B+7]||f<.5&&rows[A+7]?A:B
 const mix=(c:number)=>rows[A+7]&&rows[B+7]&&rows[B+6]!>=rows[A+6]!?rows[A+c]!+(rows[B+c]!-rows[A+c]!)*f:rows[row+c]!
 const x=mix(0),z=mix(1)
 return {x,z,yaw:mix(2),speed:mix(3),accel:rows[row+4]!,curve:rows[row+5]!,s:mix(6),active:true,visible:abs(x)<tunnelX}
}
// Where each vehicle's route crosses a signalled stop line (for tests and road paint).
export function stopLines(i:number){
 table??=simulate()
 return table[i]!.route.stops.filter(s=>s.kind==='signal') as {s:number,junction:Junction,group:SignalGroup}[]
}
export const stopLineAt=stopAt

// Live traffic over the timetable: each car plays its recorded run on its own
// clock, which slows (braking within the tyres) when someone stands in its
// lane, a held car is ahead, or (while it runs late) the light ahead is not
// green. A late car rejoins the timetable once it is out of sight.
export type Obstacle={x:number,z:number}
export class CityTrafficFlow{
 private lag=new Float64Array(fleetSpecs.length)
 private rate=new Float64Array(fleetSpecs.length).fill(1)
 private last:State[]=[]
 step(t:number,dt:number,people:readonly Obstacle[]):State[]{
  const step=Math.max(1e-3,Math.min(.2,dt)),prev=this.last
  const out=fleetSpecs.map((v,i)=>{
   let rec=vehicleAt(t-this.lag[i]!,i)
   if(!rec.visible&&this.lag[i]!>0){this.lag[i]=0;this.rate[i]=1;rec=vehicleAt(t,i)}
   if(!rec.active)return rec
   let gap=Infinity
   const ahead=(x:number,z:number,w:number)=>{const dx=x-rec.x,dz=z-rec.z,f=dx*sin(rec.yaw)+dz*cos(rec.yaw),l=dx*cos(rec.yaw)-dz*sin(rec.yaw);return abs(l)<v.width/2+w&&f>0?f:Infinity}
   for(const p of people){const f=ahead(p.x,p.z,.5);if(f<60)gap=min(gap,f-v.length/2-.45-1.2)}
   prev.forEach((o,j)=>{
    if(j===i||!o.active||cos(o.yaw-rec.yaw)<.3||this.lag[j]!<=this.lag[i]!)return
    const f=ahead(o.x,o.z,fleetSpecs[j]!.width/2-.3);if(f<60)gap=min(gap,f-(v.length+fleetSpecs[j]!.length)/2-1.2)
   })
   if(this.lag[i]!>.05)for(const st of stopLines(i)){
    const d=st.s-(rec.s+v.length/2)
    if(d<-.5||d>60)continue
    const light=signalAt(t,st.junction,st.group)
    if(light==='red'||light==='yellow'&&d>rec.speed*rec.speed/(2*v.brake)-.5)gap=min(gap,d-.3)
   }
   const allowed=gap<=0?0:sqrt(2*v.brake*gap),want=rec.speed>.1?min(1,allowed/rec.speed):allowed>.5?1:this.rate[i]!
   const r0=this.rate[i]!,span=max(rec.speed,1),r=want<r0?max(want,r0-maxBrake/span*step):min(want,r0+v.accel/span*step)
   this.rate[i]=r;this.lag[i]=this.lag[i]!+(1-r)*step
   return {...rec,speed:rec.speed*r,accel:rec.accel*r+rec.speed*(r-r0)/step}
  })
  this.last=out
  return out
 }
}
