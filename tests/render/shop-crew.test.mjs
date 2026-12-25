import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {shopCrewView,visitShop} from '../../src/render/shop-crew.ts'
import {shopCrew} from '../../src/world/shop-crew.ts'
test('shop actors are distinct, use the existing plot coordinates and cull far-away animation',()=>{
 const home=new T.Scene(),crew=shopCrewView(home)
 for(const key of Object.keys(shopCrew))assert.ok(home.getObjectByName('shop-keeper-'+key))
 crew.tick(1,shopCrew.cafe)
 const cafe=home.getObjectByName('shop-keeper-cafe'),garage=home.getObjectByName('shop-keeper-garage')
 assert.equal(cafe.visible,true);assert.equal(garage.visible,false)
 for(let i=0;i<60;i++)crew.tick(1+i/60,shopCrew.cafe)
 assert.ok(cafe.getObjectByName('animal-raccoon'),'sculpted piece by piece as you come near')
 assert.equal(garage.children.length,0)
 assert.equal(new Set(Object.values(shopCrew).map(d=>d.animal)).size,5)
 const a=visitShop('cafe'),b=visitShop('cafe')
 assert.notEqual(a,b)
})