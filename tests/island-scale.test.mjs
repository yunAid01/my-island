import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {spanFor} from '../src/world/land/scale.ts'
import {span,ground} from '../src/world/travel/journey.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {pond} from '../src/world/waterpark/waters.ts'

test('the eight expeditions cover twice the area at unchanged avatar and home scale',()=>{
 assert.equal(spanFor('home'),2*Math.sqrt(10))
 for(const id of ids.slice(1))assert.ok(Math.abs((spanFor(id)/span)**2-2)<1e-12,id)
 const sky=spanFor('sky'),deep=spanFor('deep')
 assert.equal(harbor('sky',0).x,7*sky)
 assert.equal(pond('sky').x,8.22*sky)
 assert.notEqual(ground('deep',0,0,11*deep),null)
 assert.equal(ground('deep',0,0,12*deep),null)
})
