import test from 'node:test'
import assert from 'node:assert/strict'
import {piggybackObserver} from './client.mjs'
import {peerBatchAck} from './ack.mjs'
test('absolute request deadline, duplicates, fresh short lease and stale display never confer authority',()=>{
 let now=10000
 const ticket={worldId:'dkrc',role:0,generation:1,expires:50000},lease={...ticket,until:30000,capacity:5}
 const observer=piggybackObserver({ticket,lease:()=>lease,clock:()=>now})
 const body={zone:'home',seed:0,x:4,y:0,z:2,yaw:0,wave:false,action:'',age:0}
 const view=(until=now+2000,serial=1)=>({worldId:'dkrc',role:0,generation:1,capacity:5,until,peers:[{role:1,generation:2,serial,body}]})
 const reply=(observation,nextSequence=2)=>({status:200,data:{nextSequence,replayed:false},observation})
 const first=observer.begin('batch',1)
 now+=1700
 assert.equal(observer.settle(first,reply(view())),true)
 assert.equal(observer.current().until,12000)
 assert.equal(observer.settle(first,reply(view())),false)
 now=11800
 assert.equal(observer.shouldRead(),true)
 const slow=observer.begin('read'),next=observer.begin('batch',2)
 assert.equal(observer.settle(next,reply(view(11900),3)),true)
 assert.equal(observer.current().until,11900,'new shorter expiry supersedes old')
 assert.equal(observer.settle(slow,{status:200,data:view()}),false)
 now=11900
 assert.equal(observer.current(),null)
 assert.deepEqual(observer.display(),{kind:'stale',visual:[{role:1,zone:'home',x:4,y:0,z:2,yaw:0}]})
 const delayed=observer.begin('batch',3)
 now+=2000
 assert.equal(observer.settle(delayed,reply(view(),4)),false)
 assert.equal(observer.current(),null)
 const recover=observer.begin('batch',4)
 assert.equal(observer.settle(recover,reply(view(now+1000,2),5)),true)
 const invalid=observer.begin('batch',5)
 assert.equal(observer.settle(invalid,reply(view(now+1000,1),6)),false)
 assert.equal(observer.current(),null,'rollback cannot keep old authority open')
 now=30000
 assert.equal(observer.display().kind,'unavailable');assert.equal(observer.begin('read'),null)
 observer.stop()
})
test('committed ACK keeps movement outcome if observation fails; exact nonce and replay prevent peer read',async()=>{
 const a={accountId:'a',worldId:'dkrc',role:0,nonce:'n',generation:1,expires:20000}
 const command={op:'batch',sequence:3}
 const ack={status:200,data:{nextSequence:4,replayed:false}}
 let reads=0,verifyCount=0
 const make=(movement=async()=>ack,verify=()=>a)=>peerBatchAck({movement,verify,clock:()=>10000,peers:async()=>{reads++;throw Error('read failure')}})
 assert.deepEqual(await make()('signed',command),{...ack,observation:null})
 assert.deepEqual(await make(async()=>({...ack,data:{...ack.data,replayed:true}}))('signed',command),{...ack,data:{...ack.data,replayed:true}})
 assert.deepEqual(await make(undefined,()=>++verifyCount===1?a:{...a,nonce:'other'})('signed',command),ack)
 assert.equal(reads,1)
})
