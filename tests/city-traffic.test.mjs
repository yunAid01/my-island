import test from 'node:test'
import assert from 'node:assert/strict'
import {cityFleet,vehicleAt,signalAt,walkAt,trafficLap,signalCycle,junctions,laneOf,stopLines,busStopX} from '../src/world/city-traffic.ts'
import {cityRoads} from '../src/world/city-district.ts'

const dt=.1
const samples=(fn)=>{for(let t=0;t<trafficLap;t+=dt)fn(t)}
const states=t=>cityFleet.map((_,i)=>vehicleAt(t,i))

test('vehicles are built to real size: cars about 4.6-5.3 m, a 11 m city bus',()=>{
 for(const v of cityFleet){
  if(v.kind==='bus'){assert.ok(v.length>10&&v.length<12);assert.ok(v.width>2.3&&v.width<2.6)}
  else{assert.ok(v.length>4.4&&v.length<5.4,v.kind);assert.ok(v.width>1.75&&v.width<2.05,v.kind)}
 }
 assert.ok(cityFleet.some(v=>v.kind==='bus')&&cityFleet.some(v=>v.kind==='taxi'))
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
