import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {pack,unpack} from '../server/village-rows.js'
import {initialAccountProfile} from '../server/account-profile-fields.js'
import {legacyAccountSourceInventory} from '../server/account-profile-migration.js'
import {legacySidecarPlan,legacySidecarSourceFingerprint,legacyMailProjection} from '../server/account-legacy-sidecars.js'
import {emptyGifts} from '../src/world/gifts/gift-store.js'
const beds=()=>Array.from({length:4},()=>({dug:false,crop:-1,watered:-1}))
function fixture(){
 const owners=[initialAccountProfile(0),initialAccountProfile(1)],visitors=[initialAccountProfile(0),initialAccountProfile(1)]
 owners[0].post={letters:[{id:'0-'+randomUUID(),text:'synthetic private letter',time:100}]}
 owners[0].receipts=[1,0,0];visitors[0].receipts=[0,1,0]
 const id='2-'+randomUUID(),gifts=emptyGifts()
 gifts.spots['0-fishtub']=[0,0,0]
 gifts.put[2]=1;gifts.parcels.push({barrel:'0-fishtub',good:'fish:샘플',n:1,from:2,seq:1,time:100})
 const cardRooms=[{id:randomUUID(),host:0,members:[0,2],mode:'one',rev:1,touched:100,game:null}]
 const rows=[0,1].map(i=>({revision:9,state:pack(i,{owner:{revision:5,state:owners[i]},visitor:{revision:4,state:visitors[i]},
  letters:i===0?[{id,role:2,to:1,text:'synthetic village note',time:101}]:[],...(i===0?{letterStyles:{[id]:'cream'},gifts,cardRooms}:{}),
  farm:i===0?{revision:6,plots:beds(),receipts:[[0,2,0],[0,0,0]]}:null},9)}))
 const ownerGarden={revision:3,plots:beds(),receipts:[[2,0,0],[0,0,0]]}
 const mappings=legacyAccountSourceInventory(rows).map((s,i)=>({...s,role:i,accountId:randomUUID(),worldId:'janghowon',confirmed:true,targetEmpty:true}))
 return {source:{rows,ownerGarden,...legacySidecarSourceFingerprint(rows,ownerGarden)},mappings}
}
test('private legacy letters map to explicit canonical people; garden ledgers, gift/card state and receipts preserved',()=>{
 const {source,mappings}=fixture(),before=JSON.stringify(source),p=legacySidecarPlan(source,mappings)
 assert.equal(JSON.stringify(source),before);assert.equal(p.activationReady,false);assert.equal(p.mail.length,2)
 const ids=mappings.map(x=>x.accountId)
 assert.equal(legacyMailProjection(p,ids[0],'janghowon').length,1)
 assert.equal(legacyMailProjection(p,ids[1],'janghowon').length,2)
 assert.equal(legacyMailProjection(p,ids[2],'janghowon').length,1)
 assert.deepEqual(legacyMailProjection(p,ids[3],'janghowon'),[])
 assert.deepEqual(legacyMailProjection(p,ids[1],'dkrc'),[])
 assert.deepEqual(legacyMailProjection(p,randomUUID(),'janghowon'),[])
 assert.deepEqual(p.ledgers.map(x=>x.kind),['owner','guest'])
 assert.deepEqual(p.ledgers[0].paid[0].uncredited,[1,0,0])
 assert.deepEqual(p.ledgers[1].paid[0].uncredited,[0,1,0])
 assert.equal(p.shared.gifts.parcels.length,1);assert.equal(p.shared.cards.length,1)
 assert.equal(p.shared.seatAccountIds[2],ids[2])
 assert.deepEqual(legacySidecarPlan(source,mappings),p)
})
test('missing or changed source garden and incorrect source mapping fail closed',()=>{
 const {source,mappings}=fixture()
 assert.throws(()=>legacySidecarPlan({rows:source.rows},mappings),/snapshot required/)
 assert.throws(()=>legacySidecarPlan({...source,ownerGarden:{...source.ownerGarden,revision:4}},mappings),/digest changed/)
 const changed=structuredClone(source),data=unpack(0,changed.rows[0]);data.letters[0].text='changed sidecar';changed.rows[0].state=pack(0,data,9)
 assert.throws(()=>legacySidecarPlan(changed,mappings),/Physical source row digest changed/)
 assert.throws(()=>legacySidecarPlan(source,mappings.map((m,i)=>i===0?{...m,sourceRevision:m.sourceRevision+1}:m)),/revision or digest/)
})
