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
export type VehicleKind='hatch'|'sedan'|'taxi'|'van'|'bus'
export type Junction='avenue'|'street'
export type SignalGroup='main'|'side'
export type Signal='green'|'yellow'|'red'

// One cycle: main road green, yellow, all-red, side road green, yellow, all-red.
export const signalCycle=30
const phase={mainGreen:15,yellow:3,clear:1,sideGreen:7}
export const junctions:Record<Junction,{x:number,z:number,offset:number}>={
 avenue:{x:cityRoads.spine,z:cityRoads.avenue,offset:0},
 street:{x:cityRoads.spine,z:cityRoads.street,offset:9}
}
export function signalAt(t:number,j:Junction,g:SignalGroup):Signal{
 const c=((t-junctions[j].offset)%signalCycle+signalCycle)%signalCycle
 const {mainGreen,yellow,clear,sideGreen}=phase
 const side0=mainGreen+yellow+clear
 const u=g==='main'?c:c-side0,green=g==='main'?mainGreen:sideGreen
 if(u>=0&&u<green)return 'green'
 if(u>=green&&u<green+yellow)return 'yellow'
 return 'red'
}
// Pedestrians cross a road while its traffic is held; the walk light
// flashes for the last four seconds of that time.
export function walkAt(t:number,j:Junction,across:SignalGroup):'walk'|'flash'|'stop'{
 const other:SignalGroup=across==='main'?'side':'main'
 if(signalAt(t,j,other)!=='green')return 'stop'
 const c=((t-junctions[j].offset)%signalCycle+signalCycle)%signalCycle
 const end=other==='main'?phase.mainGreen:signalCycle-phase.yellow-phase.clear
 return end-c<=4?'flash':'walk'
}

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
const car=(kind:VehicleKind,route:RouteId,enter:number,length:number,width:number,cruise=11):Spec=>({kind,route,enter,length,width,cruise,accel:2.3,brake:2.6,grip:2.4})
const bus:Spec={kind:'bus',route:'west',enter:31,length:10.95,width:2.49,cruise:9.5,accel:1.2,brake:1.8,grip:1.5}
// Entries on the same tunnel lane are at least six seconds apart.
const fleetSpecs:Spec[]=[
 car('hatch','east',83,4.64,1.89),
 car('taxi','west',10,4.9,1.86,11.5),
 bus,
 car('hatch','south',22,4.64,1.89,10),
 car('van','east',47,5.25,1.99,10.5),
 car('sedan','north',40,4.9,1.86),
 car('hatch','west',63,4.5,1.83,10.5),
 car('sedan','south',68,4.9,1.86,10),
 car('taxi','east',5,4.9,1.86,11.5),
 car('sedan','east',30,4.9,1.86,10.5),
 car('van','west',48,5.25,1.99,10),
 car('taxi','west',78,4.9,1.86,11),
 car('hatch','north',15,4.64,1.89,10.5),
 car('van','north',85,5.25,1.99,10)
]
export const cityFleet=fleetSpecs.map(({kind,length,width})=>({kind,length,width}))
// Three signal cycles: long enough for the slowest trip, red lights included.
export const trafficLap=signalCycle*3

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
  fleetSpecs.forEach((v,i)=>{if(!live[i]&&spawned[i]!<lap&&inLap>=v.enter){live[i]={spec:i,s:0,v:v.cruise*.8,a:0,stopGo:new Map(),served:new Set(),wait:0};spawned[i]=lap}})
  const at=live.map((c,i)=>c?locate(R[fleetSpecs[i]!.route],c.s):undefined)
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
    if(!c.stopGo.has(k))c.stopGo.set(k,light==='red'||d>c.v*c.v/(2*v.brake)-.5)
    if(c.stopGo.get(k))hold(d-.3)
   })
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
