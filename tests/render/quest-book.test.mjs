import assert from 'node:assert/strict'
import test from 'node:test'
import {questBook} from '../../src/render/quests/quest-book.ts'
import {settlement} from '../../src/world/land/settlement.ts'

test('switching characters before the quest pages arrive cancels the pending dialog',async()=>{
 let owner=0
 const book=questBook(null,()=>owner,settlement(null),()=>{},assert.fail)
 const pending=book.show()
 owner=1
 await pending
 assert.equal(book.open(),false)
})

function device(t){
 const old=globalThis.localStorage,cache=new Map()
 t.after(()=>{if(old)globalThis.localStorage=old;else delete globalThis.localStorage})
 globalThis.localStorage={getItem:key=>cache.get(key)??null,setItem:(key,value)=>cache.set(key,value)}
 return cache
}

test('two open copies cannot hand in the same local letter twice',t=>{
 const cache=device(t),home=settlement(null)
 let saves=0
 const open=()=>questBook(null,()=>0,home,()=>saves++,()=>{})
 const a=open()
 assert.equal(typeof a.show,'function')
 assert.equal(a.open(),false)
 a(0,'경민').run()
 const b=open(),duplicate=b(1,'수빈')
 assert.equal(duplicate.text,'편지 전달')
 a(1,'수빈').run()
 duplicate.run()
 assert.equal(saves,2)
 assert.equal(home.miles,160)
 assert.ok(cache.has('kkuik.quests.v1.0'))
 assert.equal(open()(1,'수빈').text,'부탁 받기')
})

test('a migrated fishing request pays the original resident only, respecting profile conflicts',()=>{
 const home=settlement(null)
 const daily={day:Math.floor((Date.now()+9*3600000)/86400000),kind:1,from:2,topic:1,base:0,done:1}
 const profile={state:{daily},locked:()=>locked}
 let locked=true,saved=0
 const quest=questBook(profile,()=>0,home,()=>saved++,()=>{})
 home.caught++
 assert.notEqual(quest(0,'경민')?.text,'보상 받기')
 const claim=quest(2,'서영')
 assert.equal(claim.text,'보상 받기')
 claim.run()
 assert.equal(saved,0)
 locked=false
 claim.run()
 claim.run()
 assert.equal(saved,1)
 assert.equal(home.miles,160)
 assert.ok(profile.state.quests)
 assert.equal(profile.state.daily,undefined)
})

test('a local request survives storage failure and a late double click',t=>{
 device(t)
 globalThis.localStorage.setItem=()=>{throw Error('device full')}
 const home=settlement(null)
 let writes=0
 const quests=questBook(null,()=>0,home,()=>writes++,()=>{})
 quests(4,'혜린').run()
 const letter=quests(21,'바람')
 letter.run()
 letter.run()
 assert.equal(home.miles,160)
 assert.equal(writes,2)
 assert.equal(quests(4,'혜린'),undefined)
 assert.equal(quests(21,'바람').text,'부탁 받기')
})

test('turning in one request leaves a second ready reward on its own island',()=>{
 const home=settlement(null)
 const quests=[3,81].map(from=>({from,kind:1,topic:0,accepted:Date.now(),base:0,done:false}))
 const profile={state:{quests},locked:()=>false}
 const talk=questBook(profile,()=>0,home,()=>{},()=>{})
 home.caught++
 const stale=talk(81,'보름')
 talk(3,'효선').run()
 stale.run()
 assert.equal(home.miles,160)
 assert.equal(talk(81,'보름').text,'보상 받기')
 talk(81,'보름').run()
 assert.equal(home.miles,190)
})
