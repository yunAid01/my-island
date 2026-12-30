import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountHousePilot} from '../../../server/account-house/adapter.mjs'
import {accountHouseEditor} from '../../../server/account-house/editor.mjs'
import {firstSpace} from '../../../src/world/furniture/furniture.ts'
import {housePlan} from '../../../src/world/homes/house-plan.ts'
import {accountProfileTransaction} from '../../../server/account-profile-store.js'
const fixture=await passwordFixture(process.argv[2],{housePilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_HOUSE_PILOT:'1'}
const editor=accountHouseEditor({verify:fixture.verify,rpc:fixture.rpc,env})
const key=randomBytes(32).toString('hex')
const view=accountHousePilot({verify:fixture.verify,rpc:fixture.houseRpc,key,env})
const tickets=[]
async function login(i,worldId){
 const {login,password}=fixture.credentials[i],r=await fixture.adapter.login({op:'account-login',loginId:login,password,worldId},'127.0.0.1')
 assert.equal(r.status,200);tickets.push(r.data)
 const header='Bearer '+r.data.token,actor=fixture.verify(header)
 assert.equal((await fixture.load(actor)).status,200)
 return {header,actor}
}
const row=a=>fixture.rpc('read',{p_nonce:a.actor.nonce})
const release=a=>fixture.adapter.session({op:'account-release'},a.header)
const save=(a,revision,estate)=>fixture.rpc('commit',{p_nonce:a.actor.nonce,p_operation:randomUUID(),p_asset_rev:null,p_assets:null,p_estate_rev:revision,p_estate:estate,p_world_rev:null,p_world:null})
const piece=firstSpace(housePlan(1,0),[],2)
const finish={wall:1,floor:1,quilt:1,rug:1,bedside:1,cabinet:1,desk:1}
try{
 const viewer=await login(1,'dkrc'),owner=await login(4,'dkrc'),foreign=await login(7,'healing')
 const initial=await row(owner),estate=structuredClone(initial.estate.state)
 estate.home.levels[0]=1;estate.home.furniture=[2];estate.home.furnitureRooms={'0.0':[piece]}
 estate.home.roomFinishes={0:finish}
 // Deliberately poison fixture with extra private members; SQL must never
 // return arbitrary nested content even when invoked directly by service.
 estate.home.secret='PRIVATE_SENTINEL';estate.home.furnitureRooms['0.0'][0]={...piece,note:'PRIVATE_SENTINEL'}
 estate.home.roomFinishes[0]={...finish,note:'PRIVATE_SENTINEL'}
 const inserted=await save(owner,initial.estate.revision,estate)
 assert.equal(inserted.estateRevision,initial.estate.revision+1)
 assert.equal((await view(viewer.header,{op:'read',grant:'fake',after:0})).status,403)
 const c=await view(viewer.header,{op:'challenge',owner:4});assert.equal(c.status,200)
 const challenge=c.data.challenge
 assert.equal((await view(viewer.header,{op:'approve',challenge})).status,403)
 assert.equal((await view(foreign.header,{op:'approve',challenge})).status,403)
 assert.equal((await view(owner.header,{op:'approve',challenge:challenge.slice(0,-1)+(challenge.endsWith('A')?'B':'A')})).status,403)
 const approved=await view(owner.header,{op:'approve',challenge});assert.equal(approved.status,200)
 const grant=approved.data.grant,read=(a,after=0)=>view(a.header,{op:'read',grant,after})
 assert.equal((await read(foreign)).status,403);assert.equal((await read(owner)).status,403)
 assert.equal((await view(viewer.header,{op:'read',grant,after:0,worldId:'healing'})).status,400)
 const first=await read(viewer);assert.equal(first.status,200)
 assert.deepEqual(first.data.snapshot,{owner:4,revision:inserted.estateRevision,level:1,rooms:[{room:0,finish,pieces:[piece]},{room:1,finish:null,pieces:[]}]})
 assert.ok(!JSON.stringify(first).includes('PRIVATE_SENTINEL')&&!JSON.stringify(first).includes(owner.actor.accountId))
 assert.deepEqual((await read(viewer,inserted.estateRevision)).data,{snapshot:null})
 const expired=accountHousePilot({verify:fixture.verify,rpc:fixture.houseRpc,key,env,clock:()=>Date.now()+301000})
 assert.equal((await expired(viewer.header,{op:'read',grant,after:0})).status,403)
 delete estate.home.secret;estate.home.furnitureRooms['0.0'][0]=piece;estate.home.roomFinishes[0]=finish
 const cleaned=await save(owner,inserted.estateRevision,estate)
 const oldProfile=(await fixture.load(owner.actor)).data
 const draft=await editor(owner.header,{op:'load',room:0});assert.equal(draft.status,200)
 const nextFinish={...finish,wall:2}
 const command={op:'edit',room:0,revision:draft.data.revision,finish:nextFinish,pieces:[piece]}
 assert.equal((await editor(owner.header,{...command,owner:1})).status,400)
 assert.equal((await editor(owner.header,{...command,pieces:[{...piece,index:3}]})).status,409)
 assert.equal((await editor(owner.header,{...command,pieces:[{...piece,x:11,z:8}]})).status,409)
 const edited=await editor(owner.header,command);assert.equal(edited.status,200)
 assert.equal(edited.data.revision,cleaned.estateRevision+1)
 assert.equal((await editor(owner.header,command)).data.replayed,true)
 assert.equal((await accountProfileTransaction(owner.actor,{op:'save',revision:oldProfile.revision,state:oldProfile.state},fixture.rpc)).status,409)
 const changed={estateRevision:edited.data.revision}
 estate.home.roomFinishes[0]=nextFinish
 const second=await read(viewer,inserted.estateRevision);assert.equal(second.data.snapshot.rooms[0].finish.wall,2)
 assert.equal(second.data.snapshot.revision,changed.estateRevision)
 const after=await row(owner);assert.deepEqual(after.assets.state,initial.assets.state);assert.equal(after.assets.revision,initial.assets.revision+1);assert.deepEqual(after.world,initial.world)
 assert.equal(after.estate.revision,changed.estateRevision)
 const bad=structuredClone(estate);bad.home.furnitureRooms['0.0'][0].x={private:'PRIVATE_SENTINEL'}
 const damaged=await save(owner,changed.estateRevision,bad);assert.equal((await read(viewer)).status,503)
 delete estate.home.secret
 await save(owner,damaged.estateRevision,estate)
 assert.equal((await release(owner)).status,200);assert.equal((await read(viewer)).status,403)
 const newOwner=await login(4,'dkrc');assert.equal((await read(viewer)).status,403)
 assert.equal((await view(newOwner.header,{op:'approve',challenge})).status,403)
 const c2=await view(viewer.header,{op:'challenge',owner:4})
 assert.equal(c2.status,200)
 const fresh=await view(newOwner.header,{op:'approve',challenge:c2.data.challenge});assert.equal(fresh.status,200)
 assert.equal((await release(viewer)).status,200)
 assert.equal((await view(viewer.header,{op:'read',grant:fresh.data.grant,after:0})).status,403)
 const newViewer=await login(1,'dkrc')
 assert.equal((await view(newViewer.header,{op:'read',grant:fresh.data.grant,after:0})).status,403)
 console.log('PASS password-authenticated seat4 room approval and live revision refresh; private data stripped, cross-world/forged/released/rejoin denied')
}finally{
 for(const t of tickets)await fixture.adapter.session({op:'account-release'},'Bearer '+t.token).catch(()=>{})
 await fixture.close()
}
