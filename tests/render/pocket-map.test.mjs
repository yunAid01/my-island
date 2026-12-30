import test from 'node:test'
import assert from 'node:assert/strict'
import {livePins,mainHomeGuide} from '../../src/render/isle-map.ts'
import {mainHomes} from '../../src/world/homes/main-homes.ts'
const actor=(x,z)=>({root:{position:{x,z},visible:true}})
const players=[actor(1,2),actor(3,4)]
const ctx={players,active:()=>1,region:()=>'home',seed:()=>0}

test('local map follows the controlled player and only a visible companion',()=>{
 const a=livePins(ctx)
 assert.deepEqual(a.map(p=>p.role),[1,0])
 assert.equal(a[0].point,players[1].root.position)
 players[0].root.visible=false
 assert.deepEqual(livePins(ctx).map(p=>p.role),[1])
 players[0].root.visible=true
 assert.deepEqual(livePins({...ctx,active:()=>0}).map(p=>p.role),[0,1])
})
test('live pins use the four real roles and never borrow an absent remote position',()=>{
 const others=[0,1,2].map(role=>({role,x:role+60,z:-80,zone:'home',seed:0}))
 const online={...ctx,role:3,others:()=>others,peer:()=>others[2]}
 assert.deepEqual(livePins(online).map(p=>p.role),[3,2,0,1])
 assert.equal(livePins(online)[1].point,others[2])
 assert.deepEqual(livePins({...online,peer:()=>null}).map(p=>p.role),[3,0,1])
 others[1].zone='room'
 others[2].zone='travel'
 assert.deepEqual(livePins(online).map(p=>p.role),[3,0])
 others[0].zone='ice'
 const abroad={...online,region:()=>'ice',seed:()=>4}
 assert.deepEqual(livePins(abroad).map(p=>p.role),[3])
 others[0].seed=4
 assert.deepEqual(livePins(abroad).map(p=>p.role),[3,0])
})
test('the personal map button leads to each main character’s own doorway',()=>{
 for(const [role,home] of mainHomes.entries()){
  const guide=mainHomeGuide(role)
  assert.equal(guide.key,'myHome')
  assert.deepEqual(guide.goal,home.door)
  assert.equal(guide.marker.x,home.x)
  assert.equal(guide.marker.z,home.z)
 }
})
