import assert from 'node:assert/strict'
import {bufferedRoute} from '../../../src/world/footpath.ts'
import {dockSpawn,pass} from '../../../server/account-movement/ground.mjs'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Client-side route planner only. The authority sees direction inputs, never
// target coordinates, elapsed time, or the synthetic test's destination.
export async function guideFive({actors,move,header,tick,region,goals}){
 const current=await Promise.all(actors.map(a=>move(header(a),{op:'read'})))
 assert.ok(current.every(r=>r.status===200),JSON.stringify(current))
 const points=current.map(r=>r.data),routes=points.map((p,i)=>bufferedRoute(p,goals[i],(x,z)=>pass(region,x,z)))
 assert.ok(routes.every(r=>r.length>0))
 for(let step=0;step<600;step++){
  const controls=routes.map((path,i)=>{
   const p=points[i]
   while(path.length&&distance(p,path[0])<.12)path.shift()
   if(!path.length)return null
   const q=path[0],scale=Math.max(1.4,distance(p,q))
   return {op:'move',sequence:p.nextSequence,dx:(q.x-p.x)/scale,dz:(q.z-p.z)/scale}
  })
  if(!controls.some(Boolean))return points
  tick(250)
  const next=await Promise.all(actors.map((a,i)=>controls[i]?move(header(a),controls[i]):null))
  for(let i=0;i<next.length;i++){
   if(!next[i])continue
   assert.equal(next[i].status,200,JSON.stringify(next[i]))
   assert.ok(distance(points[i],next[i].data)<=1.400001)
   const stuck=distance(points[i],next[i].data)<.001
   points[i]=next[i].data
   if(stuck&&routes[i].length){
    routes[i]=bufferedRoute(points[i],goals[i],(x,z)=>pass(region,x,z))
    assert.ok(routes[i].length,'replan must reach target')
   }
  }
  if(points.every((p,i)=>distance(p,goals[i])<.12))return points
 }
 throw Error('Unable to reach all actual endpoints with bounded input')
}
export async function reachField({actors,move,header,tick,target}){
 const before=await Promise.all(actors.map(a=>move(header(a),{op:'read'})))
 assert.ok(before.every(r=>r.data.region==='home'&&r.data.nextSequence===1))
 for(let i=0;i<actors.length;i++){
  assert.equal((await move(header(actors[i]),{op:'board',sequence:1,to:target.region})).data.error,'dock')
  assert.equal((await move(header(actors[i]),{op:'move',sequence:1,dx:0,dz:1,x:999})).status,400)
 }
 const dock=await guideFive({actors,move,header,tick,region:'home',goals:actors.map(a=>dockSpawn('home',a.role))})
 const board=await Promise.all(actors.map((a,i)=>move(header(a),{op:'board',sequence:dock[i].nextSequence,to:target.region})))
 assert.ok(board.every(r=>r.status===200&&r.data.mode==='travel'),JSON.stringify(board))
 const duplicate=await Promise.all(actors.map((a,i)=>move(header(a),{op:'board',sequence:dock[i].nextSequence,to:target.region})))
 assert.ok(duplicate.every(r=>r.data.replayed===true))
 tick(19999)
 assert.ok((await Promise.all(actors.map(a=>move(header(a),{op:'read'})))).every(r=>r.data.mode==='travel'))
 tick(1)
 const landed=await Promise.all(actors.map(a=>move(header(a),{op:'read'})))
 assert.ok(landed.every((r,i)=>r.data.region===target.region&&distance(r.data,dockSpawn(target.region,actors[i].role))<.001))
 await guideFive({actors,move,header,tick,region:target.region,goals:actors.map(()=>target)})
}
