import test from 'node:test'
import assert from 'node:assert/strict'
import {cityFleet,vehicleAt,signalAt,walkAt,trafficLap,signalCycle,junctions,laneOf,stopLines,busStopX} from '../src/world/city/city-traffic.ts'
import {cityRoads} from '../src/world/city/city-district.ts'
const dt=.1
const samples=(fn)=>{for(let t=0;t<trafficLap;t+=dt)fn(t)}
const states=t=>cityFleet.map((_,i)=>vehicleAt(t,i))

test('vehicles keep honest sizes: small to large cars, a slim scooter, a 11 m city bus',()=>{
 for(const v of cityFleet){
  if(v.kind==='bus'){assert.ok(v.length>10&&v.length<12);assert.ok(v.width>2.3&&v.width<2.6)}
  else if(v.kind==='courier')assert.ok(v.length<2.3&&v.width<1)
  else{assert.ok(v.length>3.2&&v.length<4.5,v.kind);assert.ok(v.width>1.6&&v.width<2.05,v.kind)}
 }
 assert.ok(cityFleet.some(v=>v.kind==='bus')&&cityFleet.some(v=>v.kind==='taxi')&&cityFleet.some(v=>v.kind==='courier')&&cityFleet.some(v=>v.kind==='police'))
})

test('traffic keeps to the right-hand lane of each road',()=>{
 const {avenue,street,spine}=cityRoads
 samples(t=>states(t).forEach((q,i)=>{
  if(!q.visible||q.speed<.5)return
  const heading=Math.round(q.yaw/(Math.PI/2))*(Math.PI/2),straight=Math.abs(q.yaw-heading)<.01
  if(!straight)return
  const dir=((Math.round(q.yaw/(Math.PI/2))%4)+4)%4
  if(dir===1&&Math.abs(q.z-avenue)<3)assert.ok(q.z>avenue,'eastbound on the south side '+i+' t'+t)
  if(dir===3&&Math.abs(q.z-avenue)<3)assert.ok(q.z<avenue,'westbound on the north side '+i)
  if(dir===0&&Math.abs(q.x-spine)<3)assert.ok(q.x<spine,'southbound on the west side '+i)
  if(dir===2&&Math.abs(q.x-spine)<3)assert.ok(q.x>spine,'northbound on the east side '+i)
  if(Math.abs(q.z-street)<2&&dir%2===1)assert.equal(dir,1,'the narrow south street is one-way east')
 }))
 assert.equal(laneOf('avenue',1),cityRoads.avenue+1.5)
})

test('signals never show green both ways and always pass through yellow to red',()=>{
 for(const j of Object.keys(junctions))for(let t=0;t<signalCycle*2;t+=.05){
  const a=signalAt(t,j,'main'),b=signalAt(t,j,'side')
  assert.ok(a==='red'||b==='red','one road holds red at '+j+' t'+t)
  for(const g of ['main','side']){
   const now=signalAt(t,j,g),next=signalAt(t+.05,j,g)
   if(now==='green'&&next!=='green')assert.equal(next,'yellow')
   if(next==='green'&&now!=='green')assert.equal(now,'red')
  }
  // People cross the road whose cars are held.
  assert.ok(walkAt(t,j,'main')==='stop'||signalAt(t,j,'main')==='red')
 }
})

test('no vehicle crosses a stop line on red; cars really wait at lights',()=>{
 let waited=0
 for(let i=0;i<cityFleet.length;i++){
  for(const line of stopLines(i)){
   let prev=vehicleAt(0,i)
   for(let t=dt;t<trafficLap;t+=dt){
    const q=vehicleAt(t,i)
    const before=(prev.s-line.s),after=(q.s-line.s)
    if(prev.active&&q.active&&before<0&&after>=0){
     const light=signalAt(t,line.junction,line.group)
     assert.notEqual(light,'red','vehicle '+i+' ran a red at '+line.junction+' t'+t.toFixed(1))
    }
    if(q.active&&q.speed<.05&&line.s-q.s>0&&line.s-q.s<cityFleet[i].length/2+3)waited++
    prev=q
   }
  }
 }
 assert.ok(waited>50,'someone queues at a red light')
})

test('vehicles never overlap one another',()=>{
 samples(t=>{
  const q=states(t)
  for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){
   if(!q[i].active||!q[j].active)continue
   const a=q[i],b=q[j],dx=b.x-a.x,dz=b.z-a.z
   const f=Math.abs(dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw)),l=Math.abs(dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw))
   const parallel=Math.abs(Math.cos(a.yaw-b.yaw))>.9
   if(parallel)assert.ok(f>(cityFleet[i].length+cityFleet[j].length)/2+.5||l>(cityFleet[i].width+cityFleet[j].width)/2+.2,'vehicles '+i+','+j+' overlap at t'+t.toFixed(1))
   else assert.ok(Math.hypot(dx,dz)>2.4,'crossing vehicles '+i+','+j+' collide at t'+t.toFixed(1))
  }
 })
})

test('motion is physical: bounded speed, braking, cornering grip, no jumps',()=>{
 for(let i=0;i<cityFleet.length;i++){
  let p=vehicleAt(0,i)
  for(let t=dt;t<=trafficLap+dt;t+=dt){
   const q=vehicleAt(t,i)
   if(q.active&&p.active){
    assert.ok(q.speed<=14.5,'under 52 km/h')
    assert.ok(Math.abs(q.speed-p.speed)/dt<=6.6,'braking within tyre limits '+i+' t'+t.toFixed(1))
    assert.ok(q.speed*q.speed*Math.abs(q.curve)<=3.6,'cornering under 0.37 g '+i)
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<=14.5*dt+.15,'no teleport while driving '+i+' t'+t.toFixed(1))
   }
   if(q.visible!==p.visible&&(q.active||p.active))assert.ok(Math.abs(q.x)>78||Math.abs(p.x)>78,'vehicles appear and vanish only inside the tunnels')
   p=q
  }
  const a=vehicleAt(3.3,i),b=vehicleAt(3.3+trafficLap,i)
  assert.ok(Math.abs(a.x-b.x)<1e-6&&Math.abs(a.z-b.z)<1e-6,'traffic repeats every lap')
 }
})

test('the city bus pulls up at the avenue shelter and waits for passengers',()=>{
 const bus=cityFleet.findIndex(v=>v.kind==='bus')
 let still=0
 samples(t=>{const q=vehicleAt(t,bus);if(q.active&&q.speed<.05&&Math.abs(q.x-busStopX)<1&&q.z<cityRoads.avenue)still+=dt})
 assert.ok(still>=6,'dwells '+still.toFixed(1)+' s')
})

test('the commuter train brakes into the central station, dwells with doors open, then pulls away',async()=>{
 const {railMotion,railAt}=await import('../src/world/city/city.ts')
 let dwell=0,open=0,prev=railMotion(0),stoppedAt=[]
 for(let t=.1;t<200;t+=.1){
  const m=railMotion(t)
  if(Math.abs(m.x-prev.x)<50){
   assert.ok(Math.abs(m.speed-prev.speed)/.1<=1.25,'gentle traction and braking at t'+t.toFixed(1))
   assert.ok(Math.abs((m.x-prev.x)/.1-(m.speed+prev.speed)/2)<.5,'position follows speed')
  }
  if(m.speed===0){dwell+=.1;stoppedAt.push(m.x)}
  if(m.doorsOpen){open+=.1;assert.equal(m.speed,0,'doors open only at a standstill')}
  assert.equal(railAt(t),m.x)
  prev=m
 }
 assert.ok(dwell>=30,'stops twice in 200 s for about 20 s each')
 assert.ok(open>=25,'doors open for most of each stop')
 assert.ok(stoppedAt.every(x=>Math.abs(x)<.01),'stops with the train centred on the platform')
})

test('walkers keep to the sidewalks and start across a signalled crossing only on a steady walk light',async()=>{
 const {walkerAt,cityWalkers,walkerLap,walkerRoundTime}=await import('../src/world/city/city-walkers.ts')
 const {crosswalks,onCrosswalk,onRoadway}=await import('../src/world/city/city-signals.ts')
 assert.ok(cityWalkers.length>=10)
 cityWalkers.forEach((_,i)=>{
  assert.ok(walkerRoundTime(i)<walkerLap-2,'walker '+i+' finishes its round inside a lap')
  let prev=walkerAt(0,i)
  for(let t=.1;t<walkerLap+.05;t+=.1){
   const w=walkerAt(t,i)
   assert.ok(Math.hypot(w.x-prev.x,w.z-prev.z)<=1.5*.1+1e-3,'walks, never jumps: walker '+i+' t'+t.toFixed(1))
   if(onRoadway(w.x,w.z))assert.ok(crosswalks.some(c=>onCrosswalk(c,w.x,w.z,.4)),'only on a zebra in the road: walker '+i+' at '+w.x.toFixed(1)+','+w.z.toFixed(1))
   if(w.crossing&&!prev.crossing){
    const c=crosswalks.find(c=>onCrosswalk(c,w.x,w.z,1.5))
    assert.ok(c,'a crossing starts at the kerb of a zebra')
    if(c.signal)assert.equal(walkAt(Math.round(t*10)/10,c.signal[0],c.signal[1]),'walk','steps off the kerb on a steady walk light')
   }
   prev=w
  }
 })
})

test('drivers stop for anyone on a zebra crossing',async()=>{
 const {walkerAt,cityWalkers}=await import('../src/world/city/city-walkers.ts')
 let crossings=0
 for(let t=0;t<trafficLap;t+=.1){
  const cars=states(t)
  cityWalkers.forEach((_,i)=>{
   const w=walkerAt(t,i)
   if(!w.crossing)return
   crossings++
   cars.forEach((c,j)=>{
    if(!c.active)return
    const dx=w.x-c.x,dz=w.z-c.z,f=dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw),l=dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw)
    const out=Math.max(Math.abs(f)-cityFleet[j].length/2,Math.abs(l)-cityFleet[j].width/2)
    assert.ok(out>.6,'vehicle '+j+' clears walker '+i+' at t'+t.toFixed(1))
   })
  })
 }
 assert.ok(crossings>500,'people do cross the roads')
})

test('a car brakes short of a player standing in its lane and drives on once they step aside',async()=>{
 const {CityTrafficFlow,laneOf:lane}=await import('../src/world/city/city-traffic.ts')
 let t0=-1,car=-1
 for(let t=0;t<trafficLap&&car<0;t+=.05)states(t).forEach((s,i)=>{if(car<0&&Math.abs(s.x+62)<1&&Math.abs(s.z-lane('avenue',1))<.2&&s.speed>6){car=i;t0=t}})
 assert.ok(car>=0,'an eastbound car on the avenue')
 const flow=new CityTrafficFlow(),me={x:-40,z:lane('avenue',1)},len=cityFleet[car].length
 let prev,stopped=0
 for(let t=t0;t<t0+40;t+=.05){
  const here=t<t0+25?[me]:[],live=flow.step(t,.05,here),s=live[car]
  if(here.length){
   assert.ok(s.x+len/2<me.x-.8,'stops short of the player at t'+(t-t0).toFixed(2))
   if(s.speed<.01)stopped+=.05
  }
  if(prev&&s.visible&&prev.visible){assert.ok(Math.abs(s.speed-prev.speed)/.05<=6.6,'brakes within the tyres at t'+(t-t0).toFixed(2)+' '+prev.speed.toFixed(2)+'→'+s.speed.toFixed(2));assert.ok(Math.hypot(s.x-prev.x,s.z-prev.z)<1.2||!s.visible||!prev.visible)}
  live.forEach((a,i)=>live.forEach((b,j)=>{
   if(i>=j||!a.visible||!b.visible)return
   const d=Math.hypot(a.x-b.x,a.z-b.z),reach=(cityFleet[i].length+cityFleet[j].length)/2
   if(d<reach&&Math.abs(Math.cos(a.yaw-b.yaw))>.9){
    const f=Math.abs((b.x-a.x)*Math.sin(a.yaw)+(b.z-a.z)*Math.cos(a.yaw)),l=Math.abs((b.x-a.x)*Math.cos(a.yaw)-(b.z-a.z)*Math.sin(a.yaw))
    assert.ok(f>reach-.05||l>(cityFleet[i].width+cityFleet[j].width)/2,'live cars never overlap at t'+(t-t0).toFixed(2))
   }
  }))
  prev=s
 }
 assert.ok(stopped>10,'waits while the player stands there')
 assert.ok(prev.x>me.x||!prev.visible,'drives on afterwards')
 // Once out of sight a held car rejoins its timetable.
 for(let t=t0+40;t<t0+200;t+=.05)flow.step(t,.05,[])
 const t1=t0+200,s=flow.step(t1,.05,[])[car],r=vehicleAt(t1,car)
 assert.ok(Math.abs(s.x-r.x)<.01&&Math.abs(s.z-r.z)<.01)
})
