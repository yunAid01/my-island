import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {issueProfile} from '../server/profile-token.js'
import {issueVisitor} from '../server/guest-ticket.js'
import {issueWorldSession} from '../server/world-membership.js'
import {settlement} from '../src/world/land/settlement.ts'
import {ids} from '../src/world/land/terrain.ts'
import {fieldSpawns} from '../src/world/monsters/field-spawns.ts'
import {monsterCatalog,locatedMonster} from '../server/shared-monster-catalog.mjs'
import {createHuntState,strikeHunt} from '../server/shared-monster-state.mjs'
import {localHuntPilot} from '../server/shared-monster-pilot.mjs'

const secret=randomBytes(32).toString('hex'),now0=Date.now(),world='kkuik',region='lava'
const env={VERCEL_ENV:'test',ISLAND_SAVE_PREVIEW_KEY:secret,ISLAND_SAVE_KEY:randomBytes(32).toString('hex'),ISLAND_PASS:'synthetic-preview-only-abcdef',ISLAND_GUEST_PASS:'synthetic-guest-only-xyz',ISLAND_WORLD_PILOT:'1'}
for(const [k,v] of Object.entries(env))process.env[k]=v
const headers=[...['0','1'].map(issueProfile),...['2','3'].map(issueVisitor)].map(v=>'Bearer '+v)
const target=monsterCatalog(region,0).find(m=>m.hp>=8).slot
const base=()=>Array.from({length:4},()=>settlement(null))
function memoryStore(rows){
 let data=structuredClone(rows)
 return {load:w=>data[w]?structuredClone(data[w]):null,
  commit(w,revision,state){if(data[w]?.revision!==revision)return false;data[w]={revision:revision+1,state:structuredClone(state)};return true},
  serialize:()=>JSON.stringify(data)}
}
function setup(profiles=base(),provided){
 let now=now0,mode='field',tool='sword',poseRole,poseWorld,poseAge=0,far=false
 const store=provided??memoryStore({[world]:{revision:0,state:createHuntState(world,profiles)},'gang-park-park-min':{revision:0,state:createHuntState('gang-park-park-min',base())}})
 const position=(actor,at)=>{
  const m=locatedMonster(region,0,target,at)
  return {world:poseWorld??actor.world,role:poseRole??actor.role,region,seed:0,tool,mode,at:at-poseAge,x:m.x+(far?80:0),z:m.z}
 }
 const pilot=localHuntPilot({store,secret,position,clock:()=>now})
 return {store,pilot,position,at:()=>now,advance:n=>now+=n,settings(v){({mode=mode,tool=tool,poseRole=poseRole,poseWorld=poseWorld,poseAge=poseAge,far=far}=v)},
  attack:(role,sequence,generation=0,extra={})=>pilot.attack(headers[role],{region,seed:0,slot:target,sequence,generation,...extra})}
}

test('real canonical field spawn catalog retains precise slot indices and excludes peaceful home and rare animals',()=>{
 for(const id of ids){const entries=monsterCatalog(id,0);assert.equal(entries.length,fieldSpawns(id,0).filter(s=>!s.rare).length);assert.ok(entries.every(m=>fieldSpawns(id,0)[m.slot].name===m.name))}
 assert.deepEqual(monsterCatalog('home',0),[]);assert.deepEqual(monsterCatalog('lava',4),[])
})
test('four authentic roles see the same HP, deaths and reconnect state; one automatic private reward per actual contributor',()=>{
 const x=setup(),max=monsterCatalog(region,0).find(m=>m.slot===target).hp
 const seq=[0,0,0,0],original=x.store.load(world).state
 for(let i=0;i<max;i++){
  const role=i%4,r=x.attack(role,++seq[role]);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.monster.hp,max-i-1)
  for(const header of headers)assert.equal(x.pilot.read(header,region,0).monsters.find(m=>m.slot===target).hp,max-i-1)
  x.advance(800)
 }
 const dead=x.store.load(world).state
 for(let role=0;role<4;role++){assert.ok(dead.profiles[role].miles>original.profiles[role].miles);const receipt=x.pilot.read(headers[role],region,0).receipt
  assert.ok(receipt.id.endsWith('/'+role));assert.equal(receipt.miles,dead.profiles[role].miles-original.profiles[role].miles)}
 const reopened=memoryStore(JSON.parse(x.store.serialize())),y=setup(undefined,reopened)
 assert.equal(y.pilot.read(headers[0],region,0).monsters.find(m=>m.slot===target).hp,0)
 // The last successful request is replayable after reconnect but cannot re-credit.
 const killer=(max-1)%4,before=reopened.serialize()
 assert.ok(y.attack(killer,seq[killer]).ok);assert.equal(reopened.serialize(),before)
 assert.equal(y.attack(killer,seq[killer]+1).error,'generation')
 y.advance(65_000);assert.equal(y.pilot.read(headers[0],region,0).monsters.find(m=>m.slot===target).generation,1)
 assert.equal(y.attack(killer,seq[killer]+1).error,'generation')
 assert.ok(y.attack(killer,seq[killer]+1,1).ok)
})
test('forged damage, wrong world, missing admission, stale pose, out-of-range and peaceful island fail closed',()=>{
 const x=setup(),before=x.store.serialize()
 assert.equal(x.pilot.attack('Bearer broken',{}).error,'auth')
 assert.equal(x.attack(0,1,0,{power:99}).error,'invalid')
 assert.equal(x.attack(0,1,0,{region:'home'}).error,'target')
 assert.equal(x.attack(0,1,0,{seed:5}).error,'invalid')
 x.settings({far:true});assert.equal(x.attack(0,1).error,'position')
 x.settings({far:false,poseAge:4001});assert.equal(x.attack(0,1).error,'position')
 x.settings({poseAge:0,mode:'duel'});assert.equal(x.attack(0,1).error,'position')
 x.settings({mode:'field',tool:'hammer'});assert.equal(x.attack(0,1).error,'position')
 x.settings({tool:'sword',poseRole:1});assert.equal(x.attack(0,1).error,'position')
 x.settings({poseRole:0,poseWorld:'gang-park-park-min'});assert.equal(x.attack(0,1).error,'position')
 assert.equal(x.store.serialize(),before)
})
test('power comes from committed gear rather than client; cooldown, sequence ordering and world isolation persist',()=>{
 const profiles=base();profiles[0].gear[1]=1;profiles[0].forged=['sword'];profiles[0].relics={owned:['lava'],sword:'lava',spear:null}
 const x=setup(profiles),max=monsterCatalog(region,0).find(m=>m.slot===target).hp,r=x.attack(0,1);assert.equal(r.monster.hp,max-4)
 assert.equal(x.attack(0,2).error,'cooldown');assert.equal(x.attack(0,3).error,'sequence')
 const t='Bearer '+issueWorldSession(secret,'test','gang-park-park-min',0)
 assert.equal(x.pilot.read(t,region,0).monsters.find(m=>m.slot===target).hp,max)
 assert.ok(x.pilot.attack(t,{sequence:1,seed:0,slot:target,region,generation:0}).ok)
 assert.equal(x.pilot.read(headers[0],region,0).monsters.find(m=>m.slot===target).hp,max-4)
})
test('CAS conflict retries against competing hit and failed transaction publishes no partial reward',()=>{
 const x=setup(),s=x.store,original=s.commit.bind(s);let injected=false
 s.commit=(w,v,next)=>{if(!injected){injected=true;const row=s.load(w);const actor={world,role:1};assert.ok(strikeHunt(row.state,actor,{region,seed:0,slot:target,sequence:1,generation:0},x.position(actor,x.at()),x.at(),secret).ok);assert.ok(original(w,v,row.state));return false}return original(w,v,next)}
 const max=monsterCatalog(region,0).find(m=>m.slot===target).hp
 assert.equal(x.attack(0,1).monster.hp,max-2)
 const y=setup();const bad=y.store.load(world);bad.state.profiles[0].miles=Number.MAX_SAFE_INTEGER
 assert.ok(y.store.commit(world,bad.revision,bad.state))
 for(let i=0;i<max-1;i++){assert.ok(y.attack(0,i+1).ok);y.advance(800)}
 const before=y.store.serialize();assert.equal(y.attack(0,max).error,'rollback');assert.equal(y.store.serialize(),before)
})
test('production switch fails closed; no API route can enable this pilot',()=>{
 const x=setup(),before=process.env.VERCEL_ENV
 try{process.env.VERCEL_ENV='production';assert.equal(x.pilot.read(headers[0],region,0),null);assert.equal(x.attack(0,1).error,'auth')}finally{process.env.VERCEL_ENV=before}
})

test('spectators never receive loot; old replay cannot present a new-generation monster as dead',()=>{
 const x=setup(),max=monsterCatalog(region,0).find(m=>m.slot===target).hp
 for(let i=0;i<max;i++){assert.ok(x.attack(0,i+1).ok);x.advance(800)}
 for(let role=1;role<4;role++){assert.equal(x.store.load(world).state.profiles[role].miles,130);assert.equal(x.pilot.read(headers[role],region,0).receipt,null)}
 x.advance(60000);const before=x.store.serialize(),replay=x.attack(0,max);assert.equal(replay.replayed,true);assert.equal(replay.monster.generation,1);assert.equal(replay.monster.hp,max);assert.equal(x.store.serialize(),before)
})

test('synthetic on-disk SQLite closes and reopens with durable HP, private credits and stale CAS refusal',()=>{
 const dir=mkdtempSync(join(tmpdir(),'island-hunt-fixture-')),file=join(dir,'synthetic.db')
 let a,b
 const adapter=db=>({load(world){const row=db.prepare('SELECT revision,state FROM hunt WHERE world=?').get(world);return row?{revision:row.revision,state:JSON.parse(row.state)}:null},
  commit(world,revision,state){return db.prepare('UPDATE hunt SET revision=revision+1,state=? WHERE world=? AND revision=?').run(JSON.stringify(state),world,revision).changes===1}})
 try{
  a=new DatabaseSync(file);a.exec('CREATE TABLE hunt(world TEXT PRIMARY KEY,revision INTEGER NOT NULL,state TEXT NOT NULL)')
  a.prepare('INSERT INTO hunt VALUES(?,0,?)').run(world,JSON.stringify(createHuntState(world,base())))
  b=new DatabaseSync(file)
  const xa=setup(undefined,adapter(a)),xb=setup(undefined,adapter(b)),stale=xb.store.load(world),max=monsterCatalog(region,0).find(m=>m.slot===target).hp
  assert.ok(xa.attack(0,1).ok);assert.equal(xb.store.commit(world,stale.revision,stale.state),false)
  for(let i=1;i<max;i++){xa.advance(800);assert.ok(xa.attack(0,i+1).ok)}
  const after=xa.store.load(world);assert.equal(xb.pilot.read(headers[1],region,0).monsters.find(m=>m.slot===target).hp,0)
  a.close();a=undefined;b.close();b=undefined
  a=new DatabaseSync(file);const resumed=setup(undefined,adapter(a))
  assert.deepEqual(resumed.store.load(world),after);assert.ok(resumed.attack(0,max).replayed)
  assert.deepEqual(resumed.store.load(world),after)
  assert.equal(resumed.pilot.read(headers[1],region,0).receipt,null)
 }finally{a?.close();b?.close();unlinkSync(file);rmdirSync(dir)}
})
