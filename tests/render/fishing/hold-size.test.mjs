import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
import {holdRoom,holdScale} from '../../../src/render/fishing/angling/hold-size.ts'
test('a landed fish is held up larger the longer it is, within what a palm and a portrait can show',()=>{
 for(const f of fish){const s=holdScale(f.name);assert.ok(s>=.36&&s<=2.6,f.name);assert.ok(holdScale(f.name,f.size*1.4)>=s&&holdScale(f.name,f.size*.65)<=s)}
 const [tiny,mackerel,salmon,marlin]=['네온테트라','고등어','연어','청새치'].map(n=>holdScale(n))
 assert.ok(mackerel>tiny*1.5&&salmon>mackerel*1.3&&marlin>salmon*1.8)
 assert.equal(holdRoom(mackerel),1);assert.ok(holdRoom(marlin)>1.2)
})
