import test from 'node:test'
import assert from 'node:assert/strict'
import {gardenSync} from '../src/render/farming/garden-sync.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {settlement,stage,duration} from '../src/world/land/settlement.ts'

test('two clocks and a late arrival agree on four shared plots and private rice at all growth thresholds',async t=>{
 const start=1800000000000
 let clock=start,skew=0
 t.mock.method(Date,'now',()=>clock+skew)
 const plots=settlement(null).plots.slice(0,4)
 plots[0]={dug:true,crop:0,watered:start}
 plots[1]={dug:true,crop:1,watered:start}
 plots[2]={dug:true,crop:2,watered:start}
 plots[3]={dug:true,crop:2,watered:-1}
 const send=async()=>({plots:structuredClone(plots),revision:6,changed:false,now:clock,receipts:[0,0,0]})
 async function join(role){
  const profile=await openProfile(role,async()=>({revision:0,state:null}),{getItem:()=>null,setItem(){}},()=>{})
  profile.state.home.plots[4]={dug:true,crop:3,watered:start}
  const garden=gardenSync(profile,send)
  await garden.refresh()
  return ()=>profile.state.home.plots.slice(0,5).map(p=>stage(p,garden.now()))
 }
 const yun=await join(0)
 skew=240000
 const park=await join(1)
 for(const ms of [0,22499,22500,37499,37500,44999,45000,59999,60000,74999,75000,119999,120000,149999,150000]){
  clock=start+ms
  const expected=duration.map(d=>ms>=d?3:2*ms>=d?2:1)
  expected.splice(3,0,0) // Shared bed four has not been watered.
  skew=0
  assert.deepEqual(yun(),expected)
  skew=240000
  assert.deepEqual(park(),expected)
  skew=-120000
  assert.deepEqual((await join(0))(),expected)
 }
})
