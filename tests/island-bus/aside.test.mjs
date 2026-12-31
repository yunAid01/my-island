import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {busHalf,busLength} from '../../src/world/island-bus/lane.ts'
import {busOn,courseBy,courseCount} from '../../src/world/island-bus/lines/course.ts'
import {aside,setRuns} from '../../src/world/residents/life/aside.ts'
import {wanderPass} from '../../src/world/residents/life/resident-ground.ts'
import {residentCanRest} from '../../src/world/residents/life/resident-rail.ts'
setWestStationLayout(true)
const tick=1/20,at=(c,d)=>c.pace[Math.round(Math.min(d,c.total)*2)]??6
/** A bus comes from thirty metres off and drives on past somebody on its way. */
function meet(c,d,off,seen){
 const p=busOn(c,d),now={x:p.x+off*Math.cos(p.yaw),z:p.z-off*Math.sin(p.yaw),yaw:0,speed:0,kind:'observe'}
 if(!wanderPass(now.x,now.z)||!residentCanRest(now.x,now.z))return false
 const step=aside();let b=Math.max(0,d-30),q=now
 for(let t=50;t<68;t+=tick){
  b+=at(c,b)*tick;setRuns(b<Math.min(c.total,d+39)?[{course:c,d:b,v:at(c,b),lean:0}]:[])
  const last=q;q=step(now,t);seen(q,last,busOn(c,Math.min(b,c.total)),now)
 }
 setRuns([]);assert.equal(q,now,'back to what they were doing')
 return true
}
test('whoever is on the road is beside it before the bus comes, on foot and on firm ground',()=>{
 let all=0,brushed=0
 for(let k=0;k<courseCount;k++){
  const c=courseBy(k)
  for(let d=24;d<c.total-10;d+=23){
   let near=9
   if(!meet(c,d,.4,(q,last,bus,now)=>{
    assert.ok(q===now||wanderPass(q.x,q.z),`${k} ${d} walks into something`)
    assert.ok(Math.hypot(q.x-last.x,q.z-last.z)<2.5*tick+.06,`${k} ${d} jumps`)
    const s=Math.sin(bus.yaw),e=Math.cos(bus.yaw),x=q.x-bus.x,z=q.z-bus.z;if(Math.abs(x*s+z*e)<busLength/2)near=Math.min(near,Math.abs(x*e-z*s))
   }))continue
   all++;if(near<busHalf+.35)brushed++
  }
 }
 // In the tightest turns the bus itself waits the moment it takes.
 assert.ok(all>120,'met '+all);assert.ok(brushed<=all*.03,brushed+' of '+all)
})
test('nobody moves for a bus on another road, and talking people stay with each other',()=>{
 const c=courseBy(0),p=busOn(c,60),now={x:p.x+9*Math.cos(p.yaw),z:p.z-9*Math.sin(p.yaw),yaw:0,speed:0,kind:'observe'},step=aside()
 setRuns([{course:c,d:55,v:8,lean:0}]);assert.equal(step(now,1),now)
 const inWay={...now,x:p.x,z:p.z};assert.equal(aside()(inWay,1,true),inWay);setRuns([])
})
