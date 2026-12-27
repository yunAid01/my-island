import test from 'node:test'
import assert from 'node:assert/strict'
import {livePins,locatePartner} from '../../src/render/isle-map/live-map.ts'
test('neither the buddy nor extra hiders are revealed on the map',()=>{
 const buddy={visible:true,position:{x:0,z:0}}
 const hidden={role:1,zone:'home',game:{kind:'hide',host:0,round:10000},x:4,z:4}
 const ctx={players:[{root:buddy},{root:buddy}],active:()=>0,region:()=>'home',seed:()=>0,
  peer:()=>hidden,others:()=>[{...hidden,role:2},{...hidden,game:undefined,role:3}]}
 assert.equal(locatePartner(buddy,'home',0,ctx.peer).point,undefined)
 assert.deepEqual(livePins(ctx).map(p=>p.role),[0,3])
 assert.deepEqual(livePins({...ctx,peer:undefined,hidden:role=>role===1}).map(p=>p.role),[0,3])
})
