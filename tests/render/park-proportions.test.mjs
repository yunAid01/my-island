import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Group} from 'three'
import {parkIsland} from '../../src/render/park/park-island.ts'
import {bumper} from '../../src/render/vehicles/bumper.ts'
import {rinkScale,rinkTerrace,rinkBlock} from '../../src/render/park/park-rink-terrace.ts'
import {parkClear} from '../../src/world/park/theme-park.ts'
import {parkPeople} from '../../src/render/park/park-scale.ts'

const person=1.86*parkPeople
test('festoon poles stand about two people tall and the lights and flags clear heads',()=>{
 const s=new Scene();parkIsland(s)
 const poles=new Box3().setFromObject(s.getObjectByName('park-lanterns'))
 assert.ok(poles.max.y<2.7*person,'poles '+(poles.max.y/person).toFixed(2))
 const flags=new Box3().setFromObject(s.getObjectByName('park-bunting'))
 assert.ok(flags.min.y>1.3*person,'flags '+(flags.min.y/person).toFixed(2))
})
test('the smaller rink sits inside its blocked area, and the terrace fills the rest up to the edge',()=>{
 const s=new Scene(),g=new Group();g.position.set(0,.05,-5);g.scale.setScalar(rinkScale);s.add(g);bumper(g)
 const rink=new Box3().setFromObject(g.getObjectByName('bumper-rink'))
 const car=new Box3().setFromObject(g.getObjectByName('bumper-car'))
 assert.ok((car.max.x-car.min.x)/person<2.2,'a bumper car is about two people wide')
 const terrace=rinkTerrace(s),deck=new Box3().setFromObject(terrace)
 assert.ok(deck.min.x<=rink.min.x&&deck.max.x>=rink.max.x)
 assert.ok(Math.abs(deck.max.x-rinkBlock.hx)<.25&&Math.abs(deck.min.z-(rinkBlock.z-rinkBlock.hz))<.25,'terrace reaches the blocked edge')
 assert.equal(parkClear(0,rinkBlock.z+rinkBlock.hz-.3),false);assert.equal(parkClear(0,rinkBlock.z+rinkBlock.hz+.3),true)
})
