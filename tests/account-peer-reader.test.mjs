import test from 'node:test'
import assert from 'node:assert/strict'
import {accountPeerReader} from '../src/app/network/account-peer-reader.mjs'
test('authoritative peer reader is sparse, stale/forged/rollback closed and never uses broadcast',async()=>{
 let now=10000,calls=0
 const ticket={token:'aw1.fake.'+'x'.repeat(43),worldId:'dkrc',role:0,generation:1,expires:50000,gameReady:false}
 const lease={worldId:'dkrc',role:0,generation:1,capacity:5,until:30000}
 const body={zone:'home',seed:0,x:4,y:0,z:2,yaw:0,wave:false,action:'',age:0}
 let peer={role:4,generation:4,serial:7,body},bad=false,until=12000
 const reader=accountPeerReader(ticket,{lease:()=>lease,clock:()=>now,send:async(url,opts)=>{
  calls++;assert.equal(url,'/api/world');assert.deepEqual(JSON.parse(opts.body),{op:'account-peers'})
  return Response.json({...lease,until,peers:[peer],...(bad?{worldId:'healing'}:{})})
 }})
 assert.equal((await reader.read()).peers[0].role,4);assert.equal(calls,1)
 await reader.read();await reader.read();assert.equal(calls,1)
 now=11000;until=13000;peer={...peer,serial:6};assert.equal(await reader.read(),null);assert.equal(reader.current(),null)
 now=12000;until=14000;peer={...peer,generation:5,serial:1};assert.equal((await reader.read()).peers[0].generation,5)
 now=13000;until=15000;bad=true;assert.equal(await reader.read(),null);assert.equal(reader.current(),null)
 now=14000;until=16000;bad=false;assert.ok(await reader.read());now=16000;assert.equal(reader.current(),null)
 reader.stop();assert.equal(await reader.read(),null)
})
test('farm projection baseline/reappearing lease silent; exact revision once, malformed and stale ignored',async()=>{
 let now=10000,serial=2,generation=3,revision=1,present=true,bad=false
 const ticket={token:'aw1.fake.'+'x'.repeat(43),worldId:'dkrc',role:0,generation:1,expires:50000,gameReady:false}
 const lease={worldId:'dkrc',role:0,generation:1,capacity:5,until:30000}
 const body={zone:'home',seed:0,x:4,y:0,z:2,yaw:0,wave:false,action:'',age:0}
 const reader=accountPeerReader(ticket,{farmEvents:true,lease:()=>lease,clock:()=>now,send:async()=>Response.json({...lease,until:now+2000,
  peers:present?[{role:4,generation,serial,body}]:[],farmField:{revision,plots:Array.from({length:4},()=>({crop:-1,watered:-1,dug:false})),phases:[-1,-1,-1,-1],now},farmEvents:present?[{role:4,generation,serial,revision,action:'dig',crop:null,ageMs:20,...(bad?{accountId:'private'}:{})}]:[]})})
 assert.ok(await reader.read());assert.deepEqual(reader.drainFarmEvents(),[],'baseline old receipt silent')
 now+=1000;revision++;assert.ok(await reader.read())
 const once=reader.drainFarmEvents();assert.equal(once.length,1);assert.equal(once[0].body.action,'dig');assert.equal(once[0].serial,2)
 assert.deepEqual(reader.drainFarmEvents(),[])
 now+=1000;await reader.read();assert.deepEqual(reader.drainFarmEvents(),[],'same receipt cannot replay')
 now+=1000;present=false;await reader.read()
 now+=1000;present=true;revision++;await reader.read();assert.deepEqual(reader.drainFarmEvents(),[],'reappearance baseline silent')
 now+=1000;generation++;serial=1;revision++;await reader.read();assert.deepEqual(reader.drainFarmEvents(),[],'new lease baseline silent')
 now+=1000;revision++;bad=true;assert.equal(await reader.read(),null);assert.deepEqual(reader.drainFarmEvents(),[])
 now+=1000;bad=false;await reader.read();assert.deepEqual(reader.drainFarmEvents(),[],'recover baseline silent')
 now+=3000;revision++;await reader.read();assert.deepEqual(reader.drainFarmEvents(),[],'expired observation resets baseline')
 reader.stop()
})
