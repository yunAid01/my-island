import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../src/world/settlement.ts'
import {donate,record,release,fish} from '../src/world/fishing.ts'
import {supplies,toolShortcut,catalog,findCatch} from '../src/world/bag.ts'

test('bag items reflect gameplay, local market prices and the most valuable real port',()=>{
 const home=settlement(null)
 home.wood=12;home.worms=1;home.stock=[3,0,4]
 assert.deepEqual(supplies(home).map(row=>[row.id,row.count]),
  [['wood',12],['worm',1],['carrot',3],['tomato',0],['pumpkin',4],['rice',0]])
 assert.deepEqual(supplies(home,true).map(row=>row.id),['wood','worm','carrot','pumpkin'])
 const pumpkin=supplies(home).find(i=>i.id==='pumpkin')
 assert.match(pumpkin.hint,/50마일/)
 assert.match(pumpkin.hint,/다람쥐섬.*68마일/)
 assert.equal(supplies(settlement(null),true).length,0)
})
test('numeric hotkeys cannot equip an unowned tool and zero reliably stows it',()=>{
 const home=settlement(null)
 assert.deepEqual(['1','2','3','4','5','6','7','8','9','0',' '].map(key=>toolShortcut(key,home)),
  ['rod','net','shovel','hammer',undefined,undefined,'sword','spear',undefined,'',undefined])
 home.can=true
 assert.equal(toolShortcut('6',home),'can')
 assert.equal(toolShortcut('5',home),undefined)
})
test('catch filters combine island, time and discovery with counts staying distinct from donations',()=>{
 const book={},other={}
 const [f,g,h]=fish
 record(book,f.name,24);record(book,f.name,31)
 record(book,g.name,17);record(other,h.name,20);donate(other,h.name)
 assert.equal(catalog(book,[book,other],'guide').length,144)
 const guide=catalog(book,[book,other],'guide')
 assert.equal(guide.filter(row=>findCatch(row,'home','rare')).length,2)
 assert.equal(guide.filter(row=>findCatch(row,'','found')).length,2)
 assert.equal(catalog(book,[book,other],'tank')[0].donor,1)
 assert.deepEqual(catalog(book,[book,other],'catch').map(row=>row.entry.count),[2,1])
 donate(book,f.name);release(book,f.name)
 assert.deepEqual(catalog(book,[book,other],'catch').map(row=>row.f.name),[g.name])
 assert.equal(catalog(book,[book,other],'tank').length,2)
 assert.equal(guide[0].entry.best,31)
})
test('quantity order keeps tied crops in catalog order and never changes saved stacks',()=>{
 const home=settlement(null)
 home.wood=11;home.worms=0;home.stock=[2,30,2]
 const before=structuredClone(home)
 assert.deepEqual(supplies(home,false,true).map(r=>r.id),['tomato','wood','carrot','pumpkin','worm','rice'])
 assert.deepEqual(supplies(home,true,true).map(r=>r.id),['tomato','wood','carrot','pumpkin'])
 assert.deepEqual(home,before)
})
test('search combines with filters and respects undiscovered fish silhouettes',()=>{
 const book={},other={}
 record(book,fish[0].name,22)
 record(other,fish[1].name,16);donate(other,fish[1].name)
 const guide=catalog(book,[book,other],'guide')
 assert.ok(findCatch(guide[0],'home','day',' 귤 빛 '))
 assert.ok(findCatch(guide[0],'home','day','귤빛'.normalize('NFD')))
 assert.equal(findCatch(guide[0],'home','night','귤빛'),false)
 assert.equal(findCatch(guide[1],'home','night','달점'),false)
 assert.equal(findCatch(guide[1],'home','missing','002'),true)
 assert.equal(guide.filter(row=>findCatch(row,'','','1')).length,1)
 assert.equal(guide.filter(row=>findCatch(row,'','','108')).length,1)
 assert.equal(guide.filter(row=>findCatch(row,'','','   ')).length,144)
})

test('warehouse groups combine with stock and quantity filters without changing the save',()=>{
 const home=settlement(null)
 home.wood=1;home.worms=3;home.stock=[2,0,6]
 const before=structuredClone(home)
 assert.deepEqual(supplies(home,false,true,'materials').map(i=>i.id),['worm','wood'])
 assert.deepEqual(supplies(home,true,true,'crops').map(i=>i.id),['pumpkin','carrot'])
 assert.deepEqual(supplies(home,false,false,'crops').map(i=>i.id),['carrot','tomato','pumpkin','rice'])
 assert.deepEqual(supplies(home,true,false,'all').map(i=>i.id),['wood','worm','carrot','pumpkin'])
 assert.deepEqual(home,before)
})

test('item details use the whole stack, distinguish completed houses and retain unit prices',()=>{
 const home=settlement(null)
 home.wood=7;home.worms=3;home.stock=[0,0,4]
 const [wood,worm,carrot,,pumpkin]=supplies(home)
 assert.match(wood.detail,/2개 부족/)
 assert.match(worm.detail,/3번/)
 assert.equal(carrot.detail,'')
 assert.match(pumpkin.hint,/68마일/)
 assert.match(pumpkin.detail,/4개.*200마일.*다람쥐섬.*272마일/)
 home.wood=11
 assert.match(supplies(home)[0].detail,/2개 남/)
 home.built=true
 assert.match(supplies(home)[0].detail,/완공/)
})
