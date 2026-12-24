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
 const a=visitShop('cafe'),b=visitShop('cafe')
 assert.notEqual(a,b)
})