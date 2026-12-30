import assert from 'node:assert/strict'
import {bufferedRoute} from '../../../src/world/land/footpath.ts'
import {pass} from '../../../server/account-movement/ground.mjs'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export async function walkTo(move,goal,p){
 let path=bufferedRoute(p,goal,(x,z)=>pass('home',x,z))
 assert.ok(path.length)
 for(let i=0;i<80;i++){
  while(path.length&&dist(p,path[0])<.07)path.shift()
  if(!path.length)return p
  const q=path[0],scale=Math.max(5.6,dist(p,q))
  await new Promise(r=>setTimeout(r,1020))
  const next=await move({op:'move',sequence:p.nextSequence,dx:(q.x-p.x)/scale,dz:(q.z-p.z)/scale})
  assert.equal(next.status,200,JSON.stringify(next));assert.ok(dist(p,next.data)<=5.60001)
  if(dist(p,next.data)<.001){path=bufferedRoute(next.data,goal,(x,z)=>pass('home',x,z));assert.ok(path.length)}
  p=next.data
 }
 throw Error('Unable to approach field')
}
