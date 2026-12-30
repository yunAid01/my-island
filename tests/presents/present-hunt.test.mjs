import test from 'node:test'
import assert from 'node:assert/strict'
import {presentHunt} from '../../src/app/present-hunt.ts'
import {span} from '../../src/world/travel/journey.ts'
import {emptyRounds,presentCommand,presentMiles,presentRest} from '../../src/world/presents/present-round.js'

const settle=()=>new Promise(setImmediate)
function island({found=[],presents,store=emptyRounds()}={}){
 const world={now:1.8e12,store,home:{miles:0,...(presents===undefined?{}:{presents})},state:{gifts:found},saves:0,news:[],fail:false,lose:false,locked:false}
 world.open=()=>{
  const gifts=Array.from({length:5},(_,i)=>({visible:true,position:{x:i*10,y:0,z:0},rotation:{y:0}})),score={textContent:''}
  const hunt=presentHunt({gifts,score,profile:{state:world.state,locked:()=>world.locked,change:()=>true},home:()=>world.home,save:()=>world.saves++,greet(){},
   notice:text=>world.news.push(text),clock:()=>world.now,ask:async command=>{
    if(world.fail)throw Error('offline')
    const {result}=presentCommand(world.store,0,command,world.now)
    if(world.lose)throw Error('answer lost')
    return result
   }})
  return {hunt,score,seen:()=>gifts.filter(g=>g.visible).length,find:i=>hunt.walk(0,{x:i*10*span,z:0})}
 }
 return world
}
test('finding five pays once; the next five come after eight hours, also over a reload',async()=>{
 const w=island(),a=w.open();await settle()
 assert.equal(a.seen(),5);assert.equal(a.score.textContent,'선물  0 / 5')
 for(let i=0;i<5;i++)a.find(i)
 await settle();a.hunt.tick()
 assert.equal(w.home.miles,presentMiles);assert.deepEqual(w.state.gifts,[]);assert.equal(a.seen(),0)
 assert.equal(a.score.textContent,'선물  8시간 뒤')
 w.now+=presentRest-60000
 const b=w.open();assert.equal(b.seen(),0);await settle();b.hunt.tick();assert.equal(b.seen(),0)
 assert.equal(b.score.textContent,'선물  1분 뒤')
 w.now+=60000;b.hunt.tick();await settle();b.hunt.tick()
 assert.equal(b.seen(),5);assert.equal(b.score.textContent,'선물  0 / 5');assert.equal(w.home.miles,presentMiles)
})
test('without a connection the pay waits, and a lost answer still pays exactly once',async()=>{
 const w=island({found:[0,1,2,3],presents:0}),a=w.open();await settle()
 w.lose=true;a.find(4);await settle();a.hunt.tick()
 assert.equal(w.home.miles,0);assert.equal(a.score.textContent,'선물  확인 중');assert.deepEqual(w.state.gifts,[0,1,2,3,4])
 w.lose=false
 const b=w.open();await settle();assert.equal(w.home.miles,presentMiles);assert.equal(b.seen(),0)
 w.now+=1e6;b.hunt.wake();b.hunt.tick();await settle();assert.equal(w.home.miles,presentMiles)
})
test('a locked save is never paid into; it is paid once it opens',async()=>{
 const w=island({found:[0,1,2,3,4],presents:0});w.locked=true
 const a=w.open();await settle();assert.equal(w.home.miles,0)
 w.locked=false;a.hunt.tick();await settle();assert.equal(w.home.miles,presentMiles)
})
test('a full set from before the reward starts over unpaid; a half set is kept',async()=>{
 const full=island({found:[0,1,2,3,4]}),a=full.open();await settle()
 assert.equal(a.seen(),5);assert.equal(full.home.miles,0);assert.equal(full.home.presents,0)
 const half=island({found:[1,3]}),b=half.open();await settle();assert.equal(b.seen(),3)
})
