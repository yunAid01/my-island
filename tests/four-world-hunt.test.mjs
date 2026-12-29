import test from 'node:test'
import assert from 'node:assert/strict'
import {fourHunt} from '../server/four-worlds/hunt.js'
import {huntCatalog} from '../server/hunt-preview.js'
import {initialAccountProfile} from '../server/account-profile-fields.js'
import {huntSync} from '../src/render/hunt-sync.ts'
import {fourWorlds} from '../src/world/four-worlds.js'
const big=huntCatalog.find(m=>m.region==='lava'&&m.hp===12),small=huntCatalog.find(m=>m.region==='lava'&&m.hp===3)
const attack=(sequence,m=big,generation=0)=>({op:'attack',region:m.region,slot:m.slot,generation,sequence})
const hp=(r,m=big)=>r.data.monsters.find(x=>x.region===m.region&&x.slot===m.slot)
function fixture(){
 let now=1e12,lose=false
 const docs=new Map(),stats={conflicts:0,reads:[]}
 const at=(m,n)=>n==='hunt'?m.world+'/hunt':m.world+'/'+m.account
 // Reads and commits are separate turns, so parallel callers truly collide.
 async function transact(_key,m,{read=[],peek=[]},apply){
  for(let i=0;i<20;i++){
   const got={}
   await Promise.resolve()
   for(const r of read){
    const n=r.name??r,doc=structuredClone(docs.get(at(m,n))??{revision:0,state:null})
    got[n]=r.path?{revision:doc.revision,state:doc.state?.[r.path[0]]??null}:doc
   }
   for(const n of peek)got[n]={revision:docs.get(at(m,n))?.revision??0}
   stats.reads.push(read)
   await new Promise(setImmediate)
   const {write,result}=apply(got)
   if(!write)return result
   if(Object.keys(write).some(n=>(docs.get(at(m,n))?.revision??0)!==got[n].revision)){stats.conflicts++;continue}
   for(const [n,state] of Object.entries(write))docs.set(at(m,n),{revision:got[n].revision+1,state:structuredClone(state)})
   if(lose){lose=false;throw Error('reply lost')}
   return result
  }
  throw Error('busy')
 }
 function member(world,role,{near=big,tool='sword',gear=[0,0,0]}={}){
  const m={world,role,account:fourWorlds[world].members[role],session:'s'+role,four:true},p=initialAccountProfile(role%2)
  p.tool=tool;p.home.gear=gear;p.home.miles=2000;p.spot={zone:near.region,seed:0,x:near.x,z:near.z,yaw:0}
  docs.set(at(m,'save'),{revision:1,state:p})
  return m
 }
 const run=(m,c)=>fourHunt('k',m,c,{transact,now:()=>now,random:()=>.5})
 return {docs,stats,member,run,advance:n=>now+=n,lose:()=>{lose=true},at,now:()=>now}
}
const read={op:'read'},redeem={op:'redeem'}
for(const [world,capacity] of [['dkrc',5],['janghowon',4],['boksul',2]])
 test(`${capacity} seats in ${world}: simultaneous hits all count and every contributor is paid once`,async()=>{
  const f=fixture(),all=Array.from({length:capacity},(_,i)=>f.member(world,i)),seq=all.map(()=>0)
  let left=12
  while(left>0){
   const who=all.slice(0,Math.min(left,capacity)),got=await Promise.all(who.map((m,i)=>f.run(m,attack(++seq[i]))))
   assert.ok(got.every(r=>r.status===200&&!r.data.replayed),JSON.stringify(got.map(r=>r.data.error)))
   left-=who.length;assert.equal(hp(await f.run(all[0],read)).hp,left);f.advance(800)
  }
  assert.ok(f.stats.conflicts>0)
  const before=await Promise.all(all.map(m=>f.run(m,read)))
  assert.ok(before.every(r=>r.data.pending[0]>=39&&r.data.pending[0]<=71))
  // Two devices asking for the same reward together: one receives it.
  const paid=await Promise.all(all.flatMap(m=>[f.run(m,redeem),f.run(m,redeem)]))
  assert.equal(paid.filter(r=>r.data.changed).length,capacity)
  all.forEach((m,i)=>{
   const save=f.docs.get(f.at(m,'save'))
   assert.equal(save.state.home.miles,2000+before[i].data.pending[0])
   assert.deepEqual(save.state.home.gear,before[i].data.pending.slice(1))
   assert.equal(save.revision,2)
  })
  assert.deepEqual((await f.run(all[0],read)).data.pending,[0,0,0,0])
 })
test('worlds are isolated even for the same account, and a seat outside the roster is refused',async()=>{
 const f=fixture(),a=f.member('dkrc',0),b=f.member('healing',0)
 await f.run(a,attack(1))
 assert.equal(hp(await f.run(a,read)).hp,11);assert.equal(hp(await f.run(b,read)).hp,12)
 assert.equal((await f.run(b,read)).data.sequence,0)
 // The reward for a monster stays in the world where it fell.
 for(let i=2;i<=12;i++){f.advance(800);await f.run(a,attack(i))}
 const elsewhere=structuredClone(f.docs.get(f.at(b,'save')))
 assert.equal((await f.run(a,redeem)).data.changed,true);assert.equal((await f.run(b,redeem)).data.changed,false)
 assert.ok(f.docs.get(f.at(a,'save')).state.home.miles>2000);assert.deepEqual(f.docs.get(f.at(b,'save')),elsewhere)
 assert.equal((await f.run({...b,role:4},read)).status,403)
 assert.equal((await f.run({...b,world:'kkuik'},read)).status,403)
})
test('a lost strike or reward reply is never applied twice',async()=>{
 const f=fixture(),m=f.member('dkrc',4,{near:small,gear:[0,1,1]})
 f.lose();await assert.rejects(f.run(m,attack(1,small)))
 const again=await f.run(m,attack(1,small))
 assert.equal(again.data.replayed,true);assert.equal(hp(again,small).hp,1)
 f.advance(800);await f.run(m,attack(2,small))
 const due=(await f.run(m,read)).data.pending
 assert.ok(due[0]>=17)
 f.lose();await assert.rejects(f.run(m,redeem))
 const retry=await f.run(m,redeem)
 assert.equal(retry.data.changed,false);assert.equal(retry.data.profileRevision,2);assert.equal(retry.data.home.miles,2000+due[0])
})
test('a fallen monster returns after 50 seconds as a new life that refuses old strikes',async()=>{
 const f=fixture(),m=f.member('boksul',0,{near:small}),other=f.member('boksul',1,{near:small})
 for(let i=1;i<=3;i++){await f.run(m,attack(i,small));f.advance(800)}
 assert.equal((await f.run(other,attack(1,small))).data.error,'generation')
 assert.equal(hp(await f.run(m,read),small).hp,0)
 f.advance(50000)
 const back=hp(await f.run(m,read),small)
 assert.deepEqual([back.hp,back.generation,back.deadUntil],[3,1,0])
 assert.equal((await f.run(other,attack(1,small))).data.error,'generation')
 assert.equal(hp(await f.run(other,attack(1,small,1)),small).hp,2)
 assert.equal((await f.run(other,read)).data.pending[0],0)
})
test('reach, weapon, order and pace are checked without writing',async()=>{
 const f=fixture(),far=f.member('dkrc',0,{near:small}),bare=f.member('dkrc',1,{tool:''}),ok=f.member('dkrc',2)
 assert.equal((await f.run(far,attack(1))).data.error,'position')
 assert.equal((await f.run(bare,attack(1))).data.error,'position')
 assert.equal((await f.run(ok,attack(2))).data.error,'sequence')
 assert.equal((await f.run(ok,{...attack(1),power:9})).status,400)
 assert.equal(f.docs.get('dkrc/hunt'),undefined)
 await f.run(ok,attack(1));f.advance(300)
 assert.equal((await f.run(ok,attack(2))).data.error,'cooldown')
 assert.equal(hp(await f.run(ok,read)).hp,11)
})
test('polling never loads a save and the stored record stays small',async()=>{
 const f=fixture(),m=f.member('dkrc',0);await f.run(m,attack(1))
 f.stats.reads.length=0;await f.run(m,read)
 assert.deepEqual(f.stats.reads,[['hunt']])
 assert.ok(JSON.stringify(f.docs.get('dkrc/hunt').state).length<200)
})
test('the real browser hunt accepts these replies, strikes and is credited',async()=>{
 const f=fixture(),m=f.member('dkrc',4,{near:small,tool:'spear'}),told=[];let fallen=0,credited
 const profile={ready:()=>true,locked:()=>false,transactHome:async(_s,go)=>{await go();return true},externalFarm:async go=>credited=await go(1)}
 const sync=huntSync(profile,async c=>{const r=await f.run(m,c);return r.status===200?r.data:undefined},s=>told.push(s),f.now)
 await sync.refresh()
 for(let i=0;i<3;i++){assert.equal(await sync.attack('lava',0,small.slot,3,{x:small.x,z:small.z,yaw:0},()=>fallen++),true);f.advance(800)}
 assert.equal(fallen,1);assert.equal(credited.changed,true);assert.equal(credited.profileRevision,2);assert.ok(credited.home.miles>2000)
})
