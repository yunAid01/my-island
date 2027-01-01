import test from 'node:test'
import assert from 'node:assert/strict'
import {sharedFarmSync,handoverNote} from '../../src/render/farming/shared-farm-sync.ts'
import {wideFarm,validWide} from '../../server/shared-farm.js'
import {validProfile} from '../../server/profile-state.js'
import {settlement} from '../../src/world/land/settlement.ts'
import {fruitMinutes,groveCounts as serverCounts} from '../../server/shared-orchard.js'
import {fruitTrees} from '../../src/world/farming/orchard.ts'
import {groveCounts} from '../../src/world/farming/orchard-handover.ts'
import {onIslet} from '../../src/world/farming/home-beds.ts'

const bed=(crop,watered=-1)=>({crop,watered,dug:true})
function world(){
 const data={};let clock=Date.now(),lost=false
 const send=seat=>async cmd=>{
  assert.ok(validWide(cmd),JSON.stringify(cmd))
  const {write,result}=wideFarm(data,seat,structuredClone(cmd),5,()=>true,clock);if(!write)assert.ok(!result.changed)
  if(lost){lost=false;throw Error('reply lost')}
  return structuredClone(result)
 }
 function member(seat,dress=()=>{}){
  const home=settlement(null);home.can=true;home.miles=100;dress(home)
  const told=[],saved=[],state={home,receipts:[0,0,0]}
  const profile={state,ready:()=>true,locked:()=>false,change(){saved.push(structuredClone(state))},flush:async()=>{}}
  return {home,state,saved,told,farm:sharedFarmSync(profile,send(seat),h=>told.push(h))}
 }
 return {data,member,lose(){lost=true},wait:ms=>{clock+=ms}}
}
test('own crops, ripe or not, and the 350 miles come to the bag once; the islet stays private',async()=>{
 const isle=(()=>{for(let x=-260;x<260;x++)for(let z=-160;z<160;z++)if(onIslet({x,z}))return {x,z}})()
 const {member,data}=world(),free=(p,crop)=>({region:'home',seed:0,...p,crop,watered:-1,dug:true})
 const m=member(1,h=>{h.plots[5]=bed(0);h.plots[6]=bed(3,5);h.plots[7]=bed(-1);h.meadow={beds:Array(24).fill(null),rails:[2,14]};h.meadow.beds[13]=bed(2,1);h.eastFarm=true
  h.freePlots=[free({x:0,z:30},1),free(isle,1),{...free({x:3,z:3},2),region:'ice'}]})
 await m.farm.refresh()
 assert.deepEqual([...m.home.stock],[1,1,1,1]);assert.equal(m.home.miles,450);assert.equal(m.home.eastFarm,undefined)
 assert.deepEqual(m.home.freePlots.map(p=>p.region),['home','ice']);assert.deepEqual(m.home.meadow.rails,[])
 assert.deepEqual(m.told,[{farm:{crops:4,miles:350},grove:{moved:0,seeds:0,miles:0}}]);assert.match(handoverNote(m.told[0]),/4개.*350마일/)
 assert.equal(m.saved.length,1);assert.equal(m.state.receipts.length,33)
 // The save as written is a valid one, and opening it again gives nothing twice.
 const {home,receipts}=m.saved[0]
 assert.ok(validProfile({version:1,role:0,home,receipts,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}},0))
 await m.farm.refresh();assert.equal(m.home.miles,450);assert.equal(m.told.length,1);assert.equal(data.farm,undefined)
})
test('one ripe bed gives one crop, to whoever was first, and everybody sees the same beds',async()=>{
 const {member,wait}=world(),[a,b,c]=[0,1,4].map(i=>member(i));for(const m of [a,b,c])await m.farm.refresh()
 a.home.seeds=[0,1,0]
 for(const [m,type] of [[a,'dig'],[a,'plant'],[b,'water']]){assert.ok(await m.farm.apply({type,i:30,crop:1}),type);for(const o of [a,b,c])await o.farm.refresh()}
 assert.equal(a.home.seeds[1],0);assert.equal(a.home.miles,100)
 assert.equal(await c.farm.apply({type:'harvest',i:30}),false)
 wait(80000);const real=Date.now;Date.now=()=>real()+80000
 try{
  for(const m of [a,b,c])await m.farm.refresh()
  const got=await Promise.all([a,b,c].map(m=>m.farm.apply({type:'harvest',i:30})))
  assert.equal(got.filter(Boolean).length,1);assert.equal([a,b,c].reduce((n,m)=>n+m.home.stock[1],0),1)
  for(const m of [a,b,c])await m.farm.refresh()
  assert.deepEqual(a.home.meadow,b.home.meadow);assert.ok(c.home.meadow.beds[18].dug)
 }finally{Date.now=real}
})
test('a lawn bed is everybody\'s, a missing seed is bought, and a lost reply is settled on the next look',async()=>{
 const {member,lose}=world(),a=member(0),b=member(2);await a.farm.refresh();await b.farm.refresh()
 assert.ok(await a.farm.dress('dig',4,30,0));await b.farm.refresh();assert.equal(b.farm.lawn().length,1)
 lose();await assert.rejects(b.farm.dress('plant',4,30,2),/reply lost/);assert.equal(b.home.miles,100)
 await b.farm.refresh();assert.equal(b.farm.lawn()[0].crop,2);assert.equal(b.home.miles,90);await b.farm.refresh();assert.equal(b.home.miles,90)
 await a.farm.refresh();assert.equal(await a.farm.dress('restore',4,30,0),false)
 a.home.miles=0;assert.equal(await a.farm.apply({type:'plant',i:4,crop:0}),false)
 assert.ok(await a.farm.rail(3,true));await b.farm.refresh();assert.deepEqual(b.home.meadow.rails,[3])
})
const tree=(kind,ready=1,grown=1)=>({kind,ready,grown,felled:false}),twelve=(...t)=>Object.assign(Array(12).fill(null),t)
test('own trees move to the shared places; where one stands already the seed, its fruit and the 180 miles come back once',async()=>{
 const {member,lose,data}=world(),later=Date.now()+60000
 const a=member(0,h=>{h.orchard={seeds:[1,0,0,0,0,0,0,0],trees:twelve(tree(0),null,null,null,null,null,tree(2,later,later))};h.miles=0})
 const b=member(3,h=>{h.orchard={seeds:[0,0,0],trees:twelve(tree(4),null,null,null,null,null,tree(1,later),tree(5)).slice(0,12)};h.miles=0})
 const c=member(4,h=>{h.orchard={seeds:[0,0,0],trees:[tree(7),null,tree(3),null,null,null]};h.miles=5})
 await a.farm.refresh();assert.deepEqual(a.told[0].grove,{moved:2,seeds:0,miles:180})
 lose();await assert.rejects(b.farm.refresh(),/reply lost/);assert.equal(b.home.orchard.trees[7].kind,5)
 await b.farm.refresh();assert.deepEqual(b.told[0].grove,{moved:1,seeds:2,miles:180})
 assert.deepEqual(b.home.orchard.seeds,[0,1,0,0,1,0,0,0]);assert.deepEqual(b.home.fruit,[0,0,0,0,1,0,0,0]);assert.equal(b.home.miles,180)
 await c.farm.refresh();assert.equal(c.home.miles,5);assert.equal(c.home.orchard.seeds[7],1)
 for(const m of [a,b,c])await m.farm.refresh()
 assert.deepEqual(a.home.orchard.trees.map(t=>t?.kind??-1),[0,-1,3,-1,-1,-1,2,5,-1,-1,-1,-1])
 assert.deepEqual(a.home.orchard.trees,b.home.orchard.trees);assert.deepEqual(b.home.orchard.trees,c.home.orchard.trees)
 assert.equal(b.home.miles,180);assert.equal(b.told.length,1);assert.equal(data.farm.receipts.length,5)
 const s=b.state;assert.ok(validProfile({version:1,role:0,home:s.home,receipts:s.receipts,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}},0))
})
test('a fence touched before the first look still brings one\'s own trees along',async()=>{
 const {member,lose}=world(),m=member(1,h=>{h.orchard={seeds:Array(8).fill(0),trees:twelve(tree(3))};h.miles=0})
 lose();await assert.rejects(m.farm.rail(4,true),/reply lost/);assert.equal(m.state.receipts.length,3)
 assert.ok(await m.farm.rail(4,true));assert.deepEqual(m.told.map(t=>t.grove),[{moved:1,seeds:0,miles:180}])
 assert.equal(m.home.orchard.trees[0].kind,3);assert.equal(m.home.orchard.seeds[3],0);assert.deepEqual(m.home.meadow.rails,[4])
})
test('trees that open the shared farm do not cost the crops of the first four beds',async()=>{
 const {member}=world(),m=member(0,h=>{h.plots[0]=bed(1);h.orchard={seeds:Array(8).fill(0),trees:twelve(tree(2))}})
 await m.farm.refresh();assert.equal(m.home.stock[1],1);assert.equal(m.told[0].farm.crops,1);assert.equal(m.home.orchard.trees[0].kind,2)
})
test('places 7 to 12 grow for everybody, and one ripe tree gives to one hand only',async()=>{
 const {member,wait,lose}=world(),[a,b]=[0,2].map(i=>member(i,h=>{h.axe=true;h.orchard={seeds:[0,0,1,0,0,0,0,0],trees:Array(6).fill(null)}}))
 await a.farm.refresh();await b.farm.refresh()
 const both=await Promise.all([a,b].map(m=>m.farm.tree('plant',8,2)));assert.equal(both.filter(Boolean).length,1)
 await a.farm.refresh();await b.farm.refresh();assert.equal(a.home.orchard.seeds[2]+b.home.orchard.seeds[2],1)
 assert.equal(a.home.orchard.trees[8].kind,2);assert.deepEqual(a.home.orchard.trees,b.home.orchard.trees)
 assert.equal(await b.farm.tree('store',8,0),false)
 wait(301000);const real=Date.now;Date.now=()=>real()+301000
 try{
  await a.farm.refresh();await b.farm.refresh()
  const got=await Promise.all([a.farm.tree('store',8,0),b.farm.tree('pick',8,0)]);assert.equal(got.filter(Boolean).length,1)
  await a.farm.refresh();await b.farm.refresh();assert.equal((a.home.fruit?.[2]??0)+(b.home.miles-100)/40,1)
  const {wood,miles}=b.home;lose();await assert.rejects(b.farm.tree('chop',8,0));await b.farm.refresh();await b.farm.refresh()
  assert.deepEqual([b.home.wood-wood,b.home.miles-miles],[3,30]);assert.equal(b.home.orchard.trees[8].felled,true)
 }finally{Date.now=real}
})
test('the server grows each fruit as long as the page says',()=>{
 assert.deepEqual(fruitMinutes,fruitTrees.map(f=>f.minutes));assert.equal(serverCounts,groveCounts)
})
