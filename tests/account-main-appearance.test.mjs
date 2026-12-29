import test from 'node:test'
import assert from 'node:assert/strict'
import {appearanceRegistry} from '../tools/pilots/account-handoff/appearance.mjs'
import {readPeerLooks} from '../src/app/network/account-main-looks.ts'
test('only the current same-world peer gets its public look, never holdings or account fields',()=>{
 const reg=appearanceRegistry()
 const member={worldId:'dkrc',role:1,generation:9}
 const profile={worldId:'dkrc',state:{home:{miles:2000},wardrobe:{owned:[1,2],wearing:1,hat:2}},character:{avatar:'jinju',hair:'bob-ocean'}}
 const row={worldId:'dkrc',role:0,peers:[{role:1,generation:9}]}
 reg.add(member,profile)
 const expected=[{role:1,generation:9,avatar:'jinju',hair:'bob-ocean',wearing:1,hat:2}]
 const looks=reg.project(row)
 assert.deepEqual(looks,expected)
 assert.deepEqual(readPeerLooks(looks,row.peers),expected)
 for(const bad of [[{...looks[0],miles:0}],[{...looks[0],generation:10}],[...looks,...looks],[{...looks[0],avatar:'unknown'}]])
  assert.throws(()=>readPeerLooks(bad,row.peers))
 assert.deepEqual(reg.project({...row,worldId:'healing'}),[])
 assert.deepEqual(reg.project({...row,peers:[{role:1,generation:10}]}),[])
 assert.deepEqual(reg.project({...row,peers:[]}),[])
 reg.leave(member);assert.deepEqual(reg.project(row),[])
})
