import test from 'node:test'
import assert from 'node:assert/strict'
import {sunlight} from '../src/world/sky/sunlight.ts'

test('Korean clock follows UTC+9 through midnight independently of the device time zone',()=>{
 const at=hour=>sunlight(Date.UTC(2026,11,21,hour-9))
 assert.equal(at(0).hour,0)
 assert.equal(at(6).hour,6)
 assert.equal(at(12).hour,12)
 assert.equal(at(18).hour,18)
 assert.deepEqual(at(24),at(0))
 assert.equal(at(6).from,'morning')
 assert.equal(at(12).from,'day')
 assert.equal(at(18).from,'sunset')
 assert.equal(at(19).from,'dusk')
 assert.equal(at(23).from,'night')
})

test('the light mix is smooth across every minute, including midnight',()=>{
 const weights=ms=>{
  const {from,to,mix}=sunlight(ms)
  assert.ok(mix>=0&&mix<=1)
  return ['morning','day','sunset','dusk','night'].map(key=>(from===key?1-mix:0)+(to===key?mix:0))
 }
 let prev=weights(0)
 for(let i=1;i<=1440;i++){
  const next=weights(i*60_000)
  assert.ok(next.every((v,i)=>Math.abs(v-prev[i])<.03))
  prev=next
 }
})

test('nightfall darkens smoothly from sunset to night and lifts at dawn, on Korean time',async()=>{
 const {nightfall}=await import('../src/world/sky/sunlight.ts')
 const at=h=>Date.UTC(2026,11,25,h-9,(h%1)*60)
 assert.equal(nightfall(at(13)).night,0)
 assert.equal(nightfall(at(23)).night,1)
 assert.equal(nightfall(at(3)).night,1)
 let prev=-1
 for(let h=16;h<=20;h+=.25){const n=nightfall(at(h)).night;assert.ok(n>=prev-1e-9,'darker each quarter hour after 4 pm');prev=n}
 assert.ok(nightfall(at(19.5)).night>.5&&nightfall(at(18)).night<.5,'lamps are half up around dusk')
 assert.ok(nightfall(at(7)).night<.3&&nightfall(at(7)).night>0,'dawn is still a little dim')
})
