import {test} from 'node:test'
import assert from 'node:assert/strict'
import {harbor,mode} from '../src/world/harbor/harbor.ts'
import {ground,landing} from '../src/world/travel/journey.ts'
import {ids} from '../src/world/land/terrain.ts'
test('each pier joins the shore and both berths have an uninterrupted walk inland',()=>{
 for(const id of ids)for(let seed=0;seed<100;seed++){
  const port=harbor(id,seed)
  for(const p of landing(id,seed)){
   assert.equal(ground(id,seed,p.x,p.z),p.y)
   for(let z=p.z;z>=port.start-.55;z-=.15)
    assert.notEqual(ground(id,seed,p.x,z),null,id+' '+seed+' '+z)
  }
  assert.equal(ground(id,seed,port.x,port.end+.5),null,id+' '+seed)
 }
})
test('water routes separate surface sailing and diving from airborne crossings',()=>{
 assert.equal(mode('amazon'),'sail')
 assert.equal(mode('deep'),'dive')
 for(const id of ['sky','ice','lava','desert','squirrel'])assert.equal(mode(id),'fly')
})
