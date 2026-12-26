import test from 'node:test'
import assert from 'node:assert/strict'
import {authoritativeMovement} from '../../src/app/network/account-authoritative-movement.ts'
const foot=(n=1,x=6)=>({status:200,data:{region:'home',seed:0,x,y:0,z:1.6,yaw:0,mode:'field',trip:null,nextSequence:n}})
test('authority client sends only input, retains exact lost-ACK retries and displays accepted server coordinates',async()=>{
 const commands=[]
 const c=await authoritativeMovement({read:async()=>foot(),move:async cmd=>{commands.push(cmd);if(commands.length===1)throw Error('lost ACK');return foot(2,4.6)}})
 assert.equal(c.initial.x,6)
 assert.equal((await c.step(-1,0)).kind,'retry')
 assert.equal(c.pending(),true)
 const r=await c.step(1,0)
 assert.deepEqual(commands,[{op:'move',sequence:1,dx:-1,dz:0},{op:'move',sequence:1,dx:-1,dz:0}])
 assert.equal(r.kind,'confirmed');assert.equal(r.body.x,4.6)
 assert.equal(c.pending(),false)
 assert.equal((await c.step(0,0)).kind,'idle')
})
test('malformed, stale, different region or unavailable authority fails closed',async()=>{
 for(const reply of [{status:401,data:{}},foot(99),{...foot(2),data:{...foot(2).data,region:'lava'}},{...foot(2),data:{...foot(2).data,x:1e9}}]){
  const c=await authoritativeMovement({read:async()=>foot(),move:async()=>reply})
  assert.equal((await c.step(1,0)).kind,'blocked')
  assert.equal((await c.step(1,0)).kind,'blocked')
 }
 const c=await authoritativeMovement({read:async()=>foot(),move:async()=>({status:503})})
 for(let i=0;i<3;i++)assert.equal((await c.step(1,0)).kind,'retry')
 assert.equal((await c.step(1,0)).kind,'blocked')
})
