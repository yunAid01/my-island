import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {villageView} from '../../src/render/plaza/village-view.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'

test('village props batch both owners and a reversible draft in world units',()=>{
 const home=new T.Scene()
 home.scale.set(span,rise,span)
 const view=villageView(home)
 const mine=[['bench'],['bench',8,17,0]],peer=[['bench',8,14,1]]
 view.draw(0,mine,peer)
 home.updateMatrixWorld()
 const batch=home.getObjectByName('village-bench')
 assert.equal(batch.count,2)
 const m=new T.Matrix4()
 batch.getMatrixAt(0,m)
 assert.equal(Math.round(m.elements[12]),8)
 assert.equal(Math.round(m.elements[14]),17)
 view.draw(.4,mine,peer,{i:1,at:[11,18,1],valid:true})
 assert.equal(batch.count,2)
 assert.equal(home.getObjectByName('village-target').visible,true)
 assert.deepEqual(mine[1],['bench',8,17,0])
 view.draw(.5,mine,[])
 assert.equal(batch.count,1)
 assert.equal(home.getObjectByName('village-target').visible,false)
 view.draw(.6,[],[])
 assert.equal(batch.visible,false)
})
