import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {lootItems,lootOdds,rollBonusLoot} from '../src/world/monsters/monster-bonus-loot.ts'
import {empty,propose} from '../server/account-hunt/state.mjs'
import {emptyBonusBook,validBonusBook,bonusView,proposeBonusHunt} from '../server/account-hunt/bonus-loot-pilot.mjs'
import {monsterCatalog,locatedMonster} from '../server/shared-monster-catalog.mjs'
const secret='synthetic-monster-bonus-seed-for-local-tests'
const islands=['lava','sky','ice','amazon','deep','desert','squirrel','moon']
test('eight island-specific tables, 32 stable collectibles, distinct tier probabilities, bounded quantity and no home loot',()=>{
 assert.equal(Object.keys(lootItems).length,32)
 for(const r of islands){
  const items=Object.values(lootItems).filter(x=>x.region===r)
  assert.equal(items.length,4)
  for(const tier of ['normal','heavy','chief']){
   let from=0
   for(const [i,odds] of lootOdds[tier].entries()){
    const drop=rollBonusLoot(r,tier,from+odds/2,.99)
    assert.equal(lootItems[drop.id].kind,['material','decoration','blueprint','pet'][i])
    assert.equal(lootItems[drop.id].region,r)
    assert.equal(drop.quantity,i===0?({normal:1,heavy:3,chief:5})[tier]:1)
    from+=odds
   }
   assert.equal(rollBonusLoot(r,tier,.999,.5),null)
  }
 }
 assert.ok(lootOdds.chief[2]>lootOdds.heavy[2]&&lootOdds.heavy[2]>lootOdds.normal[2])
 assert.equal(rollBonusLoot('home','chief',0,0),null)
 for(const roll of [-1,1,Infinity,NaN])assert.equal(rollBonusLoot('lava','normal',roll,0),null)
})
const uuid=i=>'00000000-0000-4000-8000-'+String(i).padStart(12,'0')
function fixture(){
 const world='dkrc',actors=Array.from({length:5},(_,i)=>({accountId:uuid(i+1),nonce:uuid(i+10),worldId:world,role:i,generation:1,expires:1e9}))
 const homes=actors.map(()=>({miles:2000,gear:[0,0,0],wood:3,owned:['legacy-chair'],quests:['existing'],petRack:{}}))
 // Only accepted profile fields are inspected by the existing hunt domain.
 const m=monsterCatalog('lava',0).find(m=>m.tier==='chief')
 let now=5000,hunt=empty(),book=emptyBonusBook(world)
 const sequence=actors.map(()=>0)
 const command=(i,gen=0)=>({op:'attack',region:m.region,seed:m.seed,generation:gen,slot:m.slot,sequence:sequence[i]+1})
 const pose=i=>{const pos=locatedMonster(m.region,m.seed,m.slot,now);return {...actors[i],mode:'field',tool:'sword',region:m.region,seed:m.seed,at:now,x:pos.x,z:pos.z}}
 function run(i,c,commit=true){
  const before=structuredClone({hunt,book,home:homes[i]}),a=actors[i],p=pose(i)
  const out=proposeBonusHunt(hunt,book,a,c,homes[i],p,now,secret)
  assert.deepEqual({hunt,book,home:homes[i]},before)
  if(!out.ok||!commit)return out
  const legacy=propose(before.hunt,a,c,before.home,p,now,secret)
  assert.equal(legacy.ok,true);assert.equal(legacy.replayed,out.replayed)
  assert.deepEqual(out.hunt,before.hunt);assert.deepEqual(out.home,before.home)
  hunt=out.hunt;book=out.bonus;homes[i]=out.home;sequence[i]=hunt.actors[a.accountId].sequence
  return out
 }
 return {actors,homes,m,world,command,run,advance:n=>now+=n,pose,now:()=>now,hunt:()=>hunt,book:()=>book,seq:i=>sequence[i]}
}
test('actual authorized five-account chief combat grants one deterministic drop roll per contributor and redeems once with unchanged base rewards',()=>{
 const f=fixture(),{m,actors}=f
 let last
 for(let i=0;i<m.hp;i++){
  const who=i%5,c=f.command(who)
  last=f.run(who,c);assert.ok(last.ok,JSON.stringify(last))
  if(i===m.hp-1){
   const replay=f.run(who,c);assert.ok(replay.replayed)
   assert.deepEqual(replay.bonus,last.bonus)
  }
  f.advance(800)
 }
 for(let i=0;i<5;i++){
  const a=actors[i],b=createHmac('sha256',secret).update(JSON.stringify(['monster-bonus-v1',f.world,m.region+'/'+m.slot,0,a.accountId])).digest()
  const drop=rollBonusLoot(m.region,m.tier,b.readUInt32BE(0)/0x100000000,b.readUInt32BE(4)/0x100000000)
  const expected=drop?{[drop.id]:drop.quantity}:{}
  assert.deepEqual(bonusView(f.book(),a,f.now()),{pending:expected,owned:{}})
  assert.equal(f.hunt().actors[a.accountId].pending.kills,1)
  const c={op:'redeem',sequence:f.seq(i)+1},paid=f.run(i,c)
  assert.ok(paid.ok);assert.ok(paid.home.miles>2000)
  assert.deepEqual(paid.home.quests,['existing']);assert.deepEqual(paid.home.owned,['legacy-chair'])
  assert.deepEqual(paid.view,{pending:{},owned:expected})
  const replay=f.run(i,c);assert.ok(replay.replayed);assert.deepEqual(replay.view,paid.view)
  assert.equal(JSON.stringify(paid.view).includes(actors[(i+1)%5].accountId),false)
 }
 const before=structuredClone(f.book())
 assert.equal(f.run(0,{op:'redeem',sequence:f.seq(0)+1}).ok,false)
 assert.deepEqual(f.book(),before)
 assert.ok(validBonusBook(f.book(),'dkrc'));assert.equal(validBonusBook(f.book(),'healing'),false)
 assert.equal(bonusView(f.book(),{...actors[0],worldId:'healing'},f.now()),null)
})
test('spectators get nothing, rollback does not consume a sequence, forged command rejected, stale generation and foreign book denied',()=>{
 const f=fixture(),a=f.actors[0],c=f.command(0),start=structuredClone(f.book())
 const pending=f.run(0,c,false);assert.ok(pending.ok)
 assert.deepEqual(f.book(),start);assert.deepEqual(f.hunt(),empty())
 assert.equal(f.run(0,{...c,power:999}).ok,false)
 assert.ok(f.run(0,c).ok);f.advance(800)
 for(let i=1;i<f.m.hp;i++){assert.ok(f.run(0,f.command(0)).ok);f.advance(800)}
 for(const spectator of f.actors.slice(1))assert.deepEqual(bonusView(f.book(),spectator,f.now()),{pending:{},owned:{}})
 const b=f.book(),h=f.hunt()
 assert.equal(proposeBonusHunt(h,emptyBonusBook('healing'),a,f.command(0),f.homes[0],f.pose(0),f.now(),secret).ok,false)
 assert.equal(proposeBonusHunt(h,b,{...a,worldId:'healing'},f.command(0),f.homes[0],f.pose(0),f.now(),secret).ok,false)
 f.advance(60000);assert.equal(f.run(0,f.command(0,0)).ok,false)
 assert.ok(f.run(0,f.command(0,1)).ok)
})