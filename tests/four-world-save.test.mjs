import test from 'node:test'
import assert from 'node:assert/strict'
import {capes} from '../src/world/homestead/capes.ts'
import {initialAccountProfile} from '../server/account-profile-fields.js'
import {isletMiddles,joinSave,splitSave} from '../server/four-worlds/save.js'
const docs=p=>({account:{state:p.account},estate:{state:p.estate}})
function full(role){
 const p=initialAccountProfile(role)
 Object.assign(p,{wardrobe:{owned:[0,3],wearing:3},petOutfits:{dragon:'star'},receipts:[1,2,3],looks:[0,0,0,0,0],daily:{day:1,done:1,kind:1,from:-1,base:0,topic:0},
  quests:[{from:1,accepted:5,kind:4,topic:7,base:2,done:false},{from:2,accepted:5,kind:6,topic:0,base:1,done:false},{from:3,accepted:5,kind:1,topic:0,base:9,done:false}]})
 Object.assign(p.home,{wood:7,caught:10,aquarium:1,seeds:[1,2,3],insects:{counts:[3,0,0,0,0,0],total:[3,0,0,0,0,0],donated:[],ready:Array(6).fill(0)},
  forage:{flower:0,mushroom:2,timber:Array(8).fill(0),picked:{}},decor:[['light',-145,100,0],['light',144,100,0],['bench',5,5,0],['fishtub',9,9,0],['fir']]})
 return p
}
test('a save survives the split exactly, whichever half is written first',()=>{
 for(const role of [0,1]){
  const p=full(role),back=joinSave(docs(splitSave(p)),role)
  assert.deepEqual(new Set(back.home.decor.map(String)),new Set(p.home.decor.map(String)))
  back.home.decor=p.home.decor;assert.deepEqual(back,p)
 }
})
test('another world gets the house, islet, pets, clothes, miles, tools and quests, and nothing else',()=>{
 const {account}=splitSave(full(0)),{estate}=splitSave(initialAccountProfile(0)),there=joinSave(docs({account,estate}),0)
 assert.deepEqual(there.home.decor,[['light',-145,100,0],['fishtub',9,9,0],['fir']])
 assert.equal(there.home.wood,0);assert.equal(there.home.seeds,undefined);assert.equal(there.home.insects,undefined);assert.deepEqual(there.fish,{})
 assert.equal(there.home.caught,10);assert.equal(there.home.aquarium,1);assert.equal(there.wardrobe.wearing,3);assert.deepEqual(there.receipts,[0,0,0])
 assert.deepEqual(there.quests.map(q=>q.base),[0,0,9])
})
test('two full worlds still open, and the islet circle is the real one',()=>{
 const a=initialAccountProfile(0),b=initialAccountProfile(0),shelf=(x0,z0)=>Array.from({length:60},(_,i)=>['light',x0+i%10,z0+Math.floor(i/10),0])
 a.home.decor=shelf(-150,98);b.home.decor=shelf(0,0)
 assert.equal(joinSave(docs({account:splitSave(a).account,estate:splitSave(b).estate}),0).home.decor.length,120)
 assert.deepEqual(isletMiddles,capes.slice(0,2).map(({x,z})=>({x,z})))
})
