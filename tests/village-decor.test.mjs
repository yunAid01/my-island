import test from 'node:test'
import assert from 'node:assert/strict'
import {blocksDecor,buyDecor,changeDecor,decorShop,freeGround,validDecor} from '../src/world/plaza/village-decor.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {readPose,publicPose} from '../src/world/talk/pair.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'

test('buy duplicate village pieces, move, rotate, stow, reload without affecting the yard',()=>{
 const s=settlement(null)
 assert.equal(buyDecor(s,0),'')
 assert.equal(buyDecor(s,0),'')
 assert.equal(s.miles,130-2*decorShop[0].price)
 assert.deepEqual(s.decor,[['bench'],['bench']])
 assert.equal(changeDecor(s,0,[-12,44,0]),'')
 assert.equal(blocksDecor(s.decor,-11,44),true)
 assert.ok(changeDecor(s,1,[-12,44,0]))
 assert.ok(changeDecor(s,1,[-13,43,0]))
 assert.ok(changeDecor(s,1,[-12,41,0],[['mill',-12,41,0]]))
 assert.ok(changeDecor(s,1,[-12,41,0],[],[{x:-12,z:41}]))
 assert.equal(changeDecor(s,0,[-12,44,1]),'')
 assert.equal(blocksDecor(s.decor,-11,44),false)
 assert.equal(changeDecor(s,1,[-12,41,2]),'')
 assert.equal(changeDecor(s,0,'bag'),'')
 assert.deepEqual(settlement(JSON.stringify(s)).decor,[['bench'],['bench',-12,41,2]])
 assert.equal(blocksDecor(s.decor,-12,44),false)
})
test('village placement spans all quadrants and excludes water, crops, houses and venues',()=>{
 for(const [x,z] of [[28,1],[15,21],[-32,6],[-16,13],[-28,18],[-16,20],[15,69],[-19,58],[-38,29],[14,30],[-11,70],[-6,30],[8,13],[-9.5,-49],[11,55],[-8,-3],[0,0],[10,7],[26,37],[140,140]])assert.equal(freeGround(x,z),false)
 for(const sx of [-1,1])for(const sz of [-1,1]){
  let allowed=0
  for(let i=5;i<=55;i+=5)for(let j=5;j<=55;j+=5)if(freeGround(sx*i,sz*j))allowed++
  assert.ok(allowed>30)
 }
})
test('reject untrusted decor and failed purchases without resetting other progress',()=>{
 const s=settlement(null)
 s.miles=0
 assert.ok(buyDecor(s,0))
 assert.equal(s.decor,undefined)
 for(const bad of [[['brazier']],[['chair']],[['bench',1,2,4]],[['cane',1,2.5,2]],[['fir',229,0,1]],[['gifts',1,2,1],['cane',1,2,2]],Array(121).fill(['wreath'])]){
  assert.equal(validDecor(bad),false)
  const loaded=settlement(JSON.stringify({...s,decor:bad}))
  assert.equal(loaded.decor,undefined)
  assert.equal(loaded.miles,0)
 }
 s.miles=999;s.decor=Array(60).fill(['wreath'])
 assert.ok(buyDecor(s,0))
 assert.equal(s.miles,999)
 assert.ok(validDecor(s.decor))
})
test('profile saves every style, friends see placements only, guests receive no inventory',async()=>{
 const cache=new Map(),store={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)}
 const p=await openProfile(1,null,store,()=>{})
 const s=p.state.home
 s.miles=4000
 assert.equal(decorShop.length,27)
 for(let i=0;i<decorShop.length;i++)assert.equal(buyDecor(s,i),'')
 changeDecor(s,0,[-12,44,0])
 assert.ok(validProfile(p.state,1))
 p.change()
 const restored=await openProfile(1,null,store,()=>{})
 assert.deepEqual(restored.state.home.decor,s.decor)
 const pose={role:1,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
 assert.equal(readPose({...pose,decor:s.decor},0),null)
 const sent={...pose,decor:s.decor.slice(0,1)}
 assert.ok(readPose(sent,0))
 assert.equal(publicPose(sent).decor,undefined)
})
test('one barrel of each kind per person, never shared through the live pose',()=>{
 const s=settlement(null),tub=decorShop.findIndex(o=>o.kind==='fishtub');s.miles=1000
 assert.equal(buyDecor(s,tub),'');assert.ok(buyDecor(s,tub));assert.equal(s.miles,1000-decorShop[tub].price);assert.equal(s.decor.length,1)
 assert.equal(changeDecor(s,0,[-12,44,0]),'');assert.equal(blocksDecor(s.decor,-12,44),true)
})
