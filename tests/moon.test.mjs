import {spanFor} from '../src/world/land/scale.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {airtime,jumpHeight} from '../src/world/land/moon.ts'
import {chart} from '../src/world/travel/chart.ts'
import {ground} from '../src/world/travel/journey.ts'
import {mode} from '../src/world/harbor/harbor.ts'
test('moon rail, rival powers and a walkable crater with a symmetric jump',()=>{
 assert.equal(mode('moon'),'rail')
 assert.equal(chart.moon.rival,'sky')
 assert.equal(chart.sky.rival,'moon')
 assert.equal(jumpHeight(0),0)
 assert.equal(jumpHeight(airtime),0)
 assert.ok(jumpHeight(airtime/2)>2)
 assert.ok(Math.abs(jumpHeight(.3)-jumpHeight(airtime-.3))<1e-7)
 const span=spanFor('moon')
 for(let i=0;i<=100;i++){
  const low=ground('moon',i,0,-2*span)
  assert.ok(low!==null&&ground('moon',i,3.3*span,-2*span)>low+3)
 }
})
