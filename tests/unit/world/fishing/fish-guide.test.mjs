import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../../../../src/world/wardrobe/bag.ts'
import {record,donate} from '../../../../src/world/fishing/catalog/fishing.ts'
import {fishGuide} from '../../../../src/world/fishing/catalog/fish-guide.ts'
import {fishPrice} from '../../../../src/world/fishing/market/fish-sale.ts'

test('a silhouette hints at actual hours, island and lengths without disclosing its name',()=>{
 const entries=catalog({},[{}],'guide')
 assert.equal(entries.length,302)
 for(const row of entries){
  const card=fishGuide(row,false)
  assert.equal(card.known,false)
  assert.ok(card.island)
  assert.equal(card.sale,fishPrice(row.f))
  assert.ok(!JSON.stringify(card).includes(row.f.name))
  assert.equal(card.range,Math.round(row.f.size*.65)+'–'+Math.round(row.f.size*1.45)+' cm')
  if(row.index<162)assert.equal(card.hours,{day:'06–18시',night:'18–06시',rare:'종일'}[row.f.period])
 }
})
test('donation preserves the personal record, and the aquarium shows a neighbour donation without credit for catching it',()=>{
 const mine={},other={}
 record(mine,'귤빛돔',17)
 record(mine,'귤빛돔',18)
 donate(mine,'귤빛돔')
 const entry=fishGuide(catalog(mine,[mine,other],'guide')[0],false)
 assert.deepEqual([entry.title,entry.best,entry.total,entry.kept],['귤빛돔','18 cm',2,1])
 const row=catalog(other,[mine,other],'tank')[0]
 assert.equal(fishGuide(row,false).known,false)
 assert.equal(fishGuide(row,true).title,'귤빛돔')
 assert.equal(fishGuide(row,true).total,0)
})
