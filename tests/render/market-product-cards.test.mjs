import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {marketOffers} from '../../src/world/shops/market-trade.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {productGroups,productModel} from '../../src/render/market-square/product-model.ts'

test('one model card per product retains every original offer and prices',()=>{
 const stock=settlement(null)
 for(const [kind,count] of [['produce',8],['fruit',8],['flowers',12]]){
  const offers=marketOffers(kind,stock),groups=productGroups(offers)
  assert.equal(groups.length,count)
  assert.deepEqual(groups.flatMap(g=>g.offers).map(o=>o.id).sort(),offers.map(o=>o.id).sort())
  for(const {key,offers} of groups){
   if(/^(crop|fruit)-/.test(key))assert.deepEqual(offers.map(o=>!!o.sell),[false,true])
   const p=productModel(key);assert.ok(p,key)
   const box=new Box3().setFromObject(p.model),size=box.getSize(new Vector3())
   assert.ok(size.toArray().every(v=>Number.isFinite(v)&&v>0),key)
   p.dispose()
  }
 }
 assert.equal(productModel('seed-99'),undefined)
 assert.equal(productModel('flower-missing'),undefined)
})
