import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {validDecor} from '../src/world/plaza/village-decor.ts'
import {fish,record,donate,restore} from '../src/world/fishing/catalog/fishing.ts'
import {fishPrice,sellFish} from '../src/world/fishing/market/fish-sale.ts'
import {forageSites,nearFind,gather,regrow,finds,sellFind,logBook,takeLog,buildKeepsake} from '../src/world/nature/forage.ts'
import {islands} from '../src/world/land/islands.ts'
import {chopTree} from '../src/world/land/island-trees.ts'

test('only a nearby, visible, grown plant can be picked, even after saving and selling',()=>{
 const sites=forageSites()
 assert.ok(new Set(sites.map(p=>p.slot)).size===sites.length)
 for(const kind of ['flower','mushroom']){
  let home=settlement(null)
  const list=sites.filter(p=>p.kind===kind)
  assert.ok(list.length>20)
  const spot=list[0],now=10000
  assert.equal(gather(home,spot,{x:spot.x+4,z:spot.z},now),false)
  assert.equal(nearFind(sites,home,spot,now),spot)
  assert.ok(gather(home,spot,spot,now))
  assert.equal(home.forage[kind],1)
  assert.equal(nearFind(sites,home,spot,now),undefined)
  assert.equal(gather(home,spot,spot,now+regrow-1),false)
  home=settlement(JSON.stringify(home))
  assert.equal(gather(home,spot,spot,now+regrow-1),false)
  const miles=home.miles
  assert.equal(sellFind(home,kind,2),0)
  assert.equal(sellFind(home,kind,-1),0)
  assert.equal(sellFind(home,kind,1),finds[kind].price)
  assert.equal(home.miles,miles+finds[kind].price)
  assert.equal(gather(home,spot,spot,now+1),false)
  assert.ok(gather(home,spot,spot,now+regrow))
  assert.ok(gather(home,list[1],list[1],now+regrow))
  assert.equal(sellFind(home,kind,2),2*finds[kind].price)
  assert.equal(home.forage[kind],0)
 }
})

test('each island grants unique timber and its own craftable decoration alongside common construction wood',()=>{
 assert.equal(new Set(logBook.map(p=>p.name)).size,8)
 assert.equal(new Set(logBook.map(p=>p.kind)).size,8)
 for(const id of Object.keys(islands)){
  const home=settlement(null),cuts=[0],plan=logBook.findIndex(p=>p.id===id)
  assert.equal(chopTree(home,cuts,0,100,id),false)
  assert.equal(home.forage,undefined)
  assert.ok(perform(home,{type:'axe',i:0},100))
  assert.ok(chopTree(home,cuts,0,100,id))
  assert.equal(chopTree(home,cuts,0,100,id),false)
  assert.equal(home.wood,3)
  assert.equal(home.forage.timber[plan],1)
  const flower=forageSites().find(p=>p.kind==='flower')
  assert.ok(buildKeepsake(home,plan))
  gather(home,flower,flower,101)
  assert.equal(buildKeepsake(home,plan),'')
  assert.deepEqual(home.decor,[[logBook[plan].kind]])
  assert.ok(validDecor(home.decor))
  assert.equal(home.forage.timber[plan],0)
  assert.equal(home.forage.flower,0)
  assert.ok(buildKeepsake(home,plan))
  assert.equal(home.decor.length,1)
 }
})
test('new pouches survive online validation, malformed pouches do not discard old resources',()=>{
 const home=settlement(null)
 takeLog(home,'ice')
 const spot=forageSites()[0]
 gather(home,spot,spot,100)
 const state={version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}}
 assert.ok(validProfile(state,0))
 assert.deepEqual(settlement(JSON.stringify(home)),home)
 home.forage.mushroom=-1
 assert.equal(validProfile(state,0),false)
 home.wood=12
 const restored=settlement(JSON.stringify(home))
 assert.equal(restored.forage,undefined)
 assert.equal(restored.wood,12)
})

test('fish prices vary by species and rarity, partial and mixed sales keep museum and record data intact',()=>{
 const home=settlement(null),book={},a=fish[0],b=fish[1],r=fish.find(f=>f.period==='rare')
 assert.notEqual(fishPrice(a),fishPrice(b))
 assert.ok(Math.min(...fish.filter(f=>f.period==='rare').map(fishPrice))>Math.max(...fish.filter(f=>f.period!=='rare').map(fishPrice)))
 for(let i=1;i<=4;i++)record(book,a.name,i*10)
 donate(book,a.name)
 record(book,r.name,80)
 const initial=home.miles
 assert.equal(sellFish(home,book,new Map([[a.name,1]])),fishPrice(a))
 assert.equal(home.miles,initial+fishPrice(a))
 assert.equal(sellFish(home,book,new Map([[a.name,2],[r.name,1]])),fishPrice(a)*2+fishPrice(r))
 assert.equal(home.miles,initial+fishPrice(a)*3+fishPrice(r))
 assert.deepEqual(restore(JSON.stringify(book))[a.name],{count:0,total:4,best:40,donated:true})
 assert.equal(book[r.name].count,0)
 assert.equal(home.caught,0)
})
test('sale validates the full selection before spending any fish, even with stale quantities or integer overflow',()=>{
 const home=settlement(null),book={},name=fish[0].name
 record(book,name,5)
 for(const selection of [[],[[name,0]],[[name,-1]],[[name,1.1]],[[name,2]],[[name,1],['bad',1]]]){
  assert.equal(sellFish(home,book,new Map(selection)),0)
  assert.equal(book[name].count,1)
  assert.equal(home.miles,130)
 }
 home.miles=Number.MAX_SAFE_INTEGER
 assert.equal(sellFish(home,book,new Map([[name,1]])),0)
 assert.equal(book[name].count,1)
})
