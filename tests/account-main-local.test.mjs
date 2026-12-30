import test from 'node:test'
import assert from 'node:assert/strict'
import {requireLocalGame,mirrorWindmill} from '../src/app/session/account-main-port.ts'
import {selectGuestStorage,selectLocalAccount,seatRole,storageKey,legacyHouseRole,islandStorage} from '../src/render/online/island-storage.ts'
import {isRole} from '../src/world/talk/pair.ts'

test('loopback admission preserves the fifth seat, never extends legacy authorization or storage',t=>{
 const port={role:4,capacity:5,worldId:'dkrc',profile:{ready:()=>true},live:{ready:()=>true}}
 const body={dataset:{}}
 const saved=Object.getOwnPropertyDescriptor(globalThis,'location')
 t.after(()=>{if(saved)Object.defineProperty(globalThis,'location',saved);else delete globalThis.location})
 globalThis.location={hostname:'127.0.0.1',search:''}
 requireLocalGame(port,body)
 for(const bad of [{capacity:4},{worldId:'healing'},{role:5},{role:-1},{live:{ready:()=>false}}])
  assert.throws(()=>requireLocalGame({...port,...bad},body))
 for(const dataset of [{role:'0'},{channel:'old'}])assert.throws(()=>requireLocalGame(port,{dataset}))
 selectLocalAccount(4,'dkrc',5,{avatar:'lava-0',hair:'bob-ocean'})
 assert.equal(islandStorage.getItem('kkuik.avatar.v1.0'),'lava-0')
 assert.deepEqual(JSON.parse(islandStorage.getItem('kkuik.hair.v1.0')),{'lava-0':'bob-ocean'})
 islandStorage.setItem('private','must not carry over')
 assert.equal(seatRole(0),4);assert.equal(isRole(4),false)
 assert.equal(legacyHouseRole(0),-1);assert.equal(legacyHouseRole(1),-1)
 const key=storageKey('look')
 selectLocalAccount(0,'dkrc',5);assert.notEqual(storageKey('look'),key)
 assert.equal(islandStorage.getItem('private'),null)
 assert.equal(islandStorage.getItem('kkuik.avatar.v1.0'),null)
 assert.equal(legacyHouseRole(0),-1)
 selectGuestStorage(0);assert.equal(storageKey('look'),'look');assert.equal(seatRole(0),0)
 assert.equal(legacyHouseRole(0),0)
 globalThis.location.hostname='example.org'
 assert.throws(()=>requireLocalGame(port,body))
})
test('four shared plots never replace the twelve-bed home or leak into another world',()=>{
 const home={plots:Array.from({length:12},(_,i)=>({crop:i,dug:false})),miles:2000}
 const tail=home.plots.slice(4)
 const v={worldId:'dkrc',plots:Array.from({length:4},()=>({crop:-1,watered:-1,dug:true})),seeds:[1,0,0],stock:[0,0,0],hasCan:true,miles:1955}
 assert.throws(()=>mirrorWindmill(home,v,'healing'))
 assert.equal(home.miles,2000)
 mirrorWindmill(home,v,'dkrc')
 assert.equal(home.plots.length,12)
 assert.deepEqual(home.plots.slice(4),tail)
 assert.equal(home.miles,1955);assert.equal(home.plots[0].dug,true)
 home.plots[0].dug=false;assert.ok(v.plots[0].dug)
})
