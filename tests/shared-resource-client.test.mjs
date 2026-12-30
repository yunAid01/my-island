import test from 'node:test'
import assert from 'node:assert/strict'
import {forageControls} from '../src/render/workshop/forage-controls.ts'
import {resourceSync} from '../src/render/online/resource-sync.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {readSpot} from '../src/world/talk/resume.ts'
import {catalog,fresh,propose,redeem} from '../server/resource-rules.js'
import {previewCatalogue} from '../server/resource-preview.js'
const start=1700000000000
const choose=kind=>[...previewCatalogue.sites.values()].find(s=>s.region==='home'&&s.kind===kind&&readSpot({zone:'home',seed:0,x:s.x,z:s.z+1.7,yaw:0}))
const tree=choose('tree'),flower=choose('flower'),mushroom=choose('mushroom')
const position=s=>({x:s.x,z:s.z+1.7,yaw:0})
async function fixture(){
 const sites=catalog([tree,flower,mushroom]),world=fresh(4,sites)
 let ledger=world,now=start,drop=false,stop=false
 const rows=Array.from({length:4},(_,seat)=>{
  const home=settlement(null);home.axe=true;home.cut[0]=start+500000;home.forage={flower:1,mushroom:0,picked:{7:start+500000},timber:Array(8).fill(0)}
  return {revision:1,state:{version:1,role:seat%2,home,fish:{},gifts:[],tool:'axe',spot:{zone:'home',seed:0,...position(tree)}}}
 })
 const transport=seat=>async command=>{
  const r=rows[seat]
  if(command.op==='load')return structuredClone(r)
  if(stop)throw Error('offline')
  if(command.revision!==r.revision)return {conflict:true,revision:r.revision}
  rows[seat]={revision:r.revision+1,state:structuredClone(command.state)};return {revision:rows[seat].revision}
 }
 const profiles=await Promise.all(rows.map(async(_,i)=>openProfile(i%2,transport(i),{getItem:()=>null,setItem(){}},()=>{})))
 const clients=profiles.map((p,i)=>resourceSync(p,async cmd=>{
  const r=rows[i],spot=r.state.spot
  let changed=false
  if(cmd.op==='take'){
   const next=propose(ledger,sites,i,cmd,{home:r.state.home,pose:{region:spot.zone,seed:spot.seed,x:spot.x,z:spot.z}},now)
   if(!next)return undefined
   const award=redeem(r.state.home,ledger.receipts[i],next.receipts[i]);r.state.home=award.home;r.revision++;ledger=next;changed=true
   if(drop){drop=false;throw Error('reply lost after commit')}
  }
  return {now,availableAt:start,revision:ledger.revision,resources:structuredClone(ledger.resources),profileRevision:r.revision,home:structuredClone(r.state.home),changed}
 },()=>now))
 return {profiles,clients,rows,advance:n=>now=n,drop:()=>drop=true,offline:()=>stop=true,transport}
}
test('four real client sync controllers expose shared tree and flower cooldowns without mutating personal cooldown fields',async()=>{
 const {profiles,clients,rows,advance}=await fixture()
 const before=profiles.map(p=>structuredClone(p.state.home)),ref=profiles[0].state.home
 await Promise.all(clients.map(c=>c.refresh()))
 assert.ok(clients.every(c=>c.can('home',0,'tree',tree.slot)))
 const results=await Promise.all(clients.map(c=>c.claim('home',0,'tree',tree.slot,position(tree))))
 assert.equal(results.filter(Boolean).length,1)
 await Promise.all(clients.map(c=>c.refresh()))
 assert.equal(profiles.reduce((n,p)=>n+p.state.home.wood,0),3)
 for(const [i,p] of profiles.entries()){
  assert.deepEqual(p.state.home.cut,before[i].cut)
  assert.deepEqual(p.state.home.forage.picked,before[i].forage.picked)
  assert.equal(clients[i].cuts('home',0,10)[tree.slot],start+3600000)
  assert.equal(clients[i].can('home',0,'tree',tree.slot),false)
 }
 assert.equal(profiles[0].state.home,ref)
 assert.equal(await clients[2].claim('home',0,'flower',flower.slot,position(flower)),true)
 await Promise.all(clients.map(c=>c.refresh()))
 assert.ok(clients.every(c=>c.forage(undefined).picked[flower.slot]===start+900000))
 assert.equal(rows[2].state.home.forage.flower,2)
 assert.equal(await clients[3].claim('home',0,'flower',flower.slot,position(flower)),false)
 advance(start+3600000);await Promise.all(clients.map(c=>c.refresh()))
 assert.ok(clients.every(c=>c.can('home',0,'tree',tree.slot)))
 assert.ok(clients.every(c=>c.can('home',0,'flower',flower.slot)))
})
test('lost commit response locks stale profile and reload sees exactly one authoritative receipt; no local fallback',async()=>{
 const {profiles,clients,rows,drop,transport}=await fixture()
 await clients[0].refresh();drop()
 assert.equal(await clients[0].claim('home',0,'mushroom',mushroom.slot,position(mushroom)),false)
 assert.equal(profiles[0].locked(),true);assert.equal(profiles[0].state.home.forage.mushroom,0)
 assert.equal(rows[0].state.home.forage.mushroom,1)
 await profiles[0].flush()
 const reload=await openProfile(0,transport(0),{getItem:()=>null,setItem(){}},()=>{})
 assert.equal(reload.state.home.forage.mushroom,1)
 assert.equal(await clients[0].claim('home',0,'mushroom',mushroom.slot,position(mushroom)),false)
})
test('stale snapshots, unregistered seed and unconfirmed profile saves refuse claims',async()=>{
 const {clients,profiles,rows,advance,offline}=await fixture()
 assert.equal(clients[0].can('home',0,'tree',tree.slot),false)
 await clients[0].refresh()
 assert.equal(clients[0].can('home',1,'tree',tree.slot),false)
 advance(start+46000);assert.equal(clients[0].can('home',0,'tree',tree.slot),false)
 await clients[0].refresh();offline()
 assert.equal(await clients[0].claim('home',0,'tree',tree.slot,position(tree)),false)
 assert.equal(rows[0].state.home.wood,0);assert.equal(profiles[0].state.home.wood,0)
})

test('actual forage controls start the visible action only; no personal reward before the shared claim',async()=>{
 const {clients,profiles}=await fixture(),p=profiles[0],sync=clients[0]
 await sync.refresh()
 const actor={position:position(flower),rotation:{y:0}},home=p.state.home
 let started
 const ctx={resources:sync,onHome:()=>true,profile:p,player:()=>actor,notice:()=>{},walk:()=>{}}
 const controls=forageControls({ctx,s:home,panel:{open:false},working:()=>false,resourceState:()=>({...home,forage:sync.forage(home.forage)}),
  save:()=>{throw Error('private save must not run')},temporary:()=>false,distance:(x,z)=>Math.hypot(actor.position.x-x,actor.position.z-z),blocked:()=>false,begin:(kind,slot)=>{started={kind,slot}}})
 const before=structuredClone(home)
 controls.gather().run()
 assert.deepEqual(started,{kind:'flower',slot:flower.slot});assert.deepEqual(home,before)
 assert.equal(await sync.claim('home',0,started.kind,started.slot,position(flower)),true)
 assert.equal(home.forage.flower,before.forage.flower+1)
})

test('farm and resource use one profile lock, preserving one receipt through pending cross-feature actions',async()=>{
 const {profiles,clients,rows}=await fixture(),profile=profiles[0],sync=clients[0]
 await sync.refresh()
 let release,entered;const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r)
 const farm=profile.externalFarm(async revision=>{
  entered();await gate
  assert.equal(rows[0].revision,revision)
  rows[0].state.home.wood+=1;rows[0].revision++
  return {changed:true,profileRevision:rows[0].revision,home:structuredClone(rows[0].state.home)}
 })
 await started
 assert.equal(profile.locked(),true)
 assert.equal(await sync.claim('home',0,'tree',tree.slot,position(tree)),false)
 assert.equal(rows[0].state.home.wood,0)
 release();await farm
 assert.equal(profile.locked(),false);assert.equal(profile.state.home.wood,1)
 assert.equal(await sync.claim('home',0,'tree',tree.slot,position(tree)),true)
 assert.equal(profile.state.home.wood,4);assert.equal(rows[0].state.home.wood,4)
})
