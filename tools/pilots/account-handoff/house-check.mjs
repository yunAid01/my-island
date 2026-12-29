import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareLaunch} from '../account-launch/exercise.mjs'
import {localHouse} from './local-house.mjs'

const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,housePilot:true,launchPilot:prepareLaunch})
const house=localHouse(f,{VERCEL_ENV:'preview',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1'})
const active=new Set()
const login=async (index,worldId)=>{
 const {login,password}=f.credentials[index]
 const r=await f.adapter.login({op:'account-login',worldId,loginId:login,password},'127.0.0.1')
 assert.equal(r.status,200)
 const h='Bearer '+r.data.token;active.add(h);return h
}
const release=async h=>{await f.adapter.session({op:'account-release'},h);active.delete(h)}
try{
 const viewer=await login(0,'dkrc'),owner=await login(4,'dkrc'),other=await login(7,'healing')
 const view={op:'visit',peer:4,after:0}
 assert.equal((await house(viewer,view)).status,403)
 assert.equal((await house(viewer,{op:'knock',peer:4})).status,200)
 assert.equal((await house(other,{op:'accept',peer:0})).status,403)
 assert.equal((await house(viewer,view)).status,403)
 assert.equal((await house(owner,{op:'accept',peer:0})).status,200)
 const initial=(await house(viewer,view)).data.snapshot
 const finish={wall:1,floor:1,quilt:1,rug:1,bedside:1,cabinet:1,desk:1}
 const edit={op:'edit',room:0,revision:initial.revision,finish,pieces:[]}
 assert.equal((await house(viewer,{...edit,peer:4})).status,400)
 assert.equal((await house(owner,edit)).status,200)
 assert.ok((await house(owner,edit)).data.replayed)
 const changed=(await house(viewer,view)).data.snapshot
 assert.equal(changed.revision,initial.revision+1)
 assert.deepEqual(changed.rooms[0].finish,finish)
 assert.equal((await house(owner,{op:'revoke',peer:0})).status,200)
 assert.equal((await house(viewer,view)).status,403)
 assert.equal((await house(viewer,{op:'knock',peer:4})).status,200)
 assert.equal((await house(owner,{op:'accept',peer:0})).status,200)
 await release(owner)
 assert.notEqual((await house(viewer,view)).status,200)
 const again=await login(4,'dkrc')
 assert.deepEqual((await house(again,{op:'load',room:0})).data.finish,finish)
 assert.notEqual((await house(viewer,view)).status,200)
 console.log('PASS fifth home, visit consent, isolation, replay, revoke, session replacement, persistence')
}finally{
 for(const h of active)await release(h)
 const counts=await f.counts();await f.close()
 assert.deepEqual(counts,{leases:0,assets:9,estates:15})
}
