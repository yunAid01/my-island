import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,duration,rice} from '../../src/world/land/settlement.ts'
import {stockRows,formula,orders,refusal,states} from '../../src/world/office/ledger.ts'
import {plainRows,plainHeads} from '../../src/world/office/plain.ts'
import {workQueue} from '../../src/world/office/queue.ts'

const now=10_000_000
test('each bed is one row whose state is the job it waits for',()=>{
 const s=settlement(null)
 s.plots[1]={crop:-1,watered:-1,dug:true}
 s.plots[2]={crop:0,watered:-1,dug:true}
 s.plots[3]={crop:1,watered:now-duration[1]/2,dug:true}
 s.plots[4]={crop:3,watered:now-duration[3],dug:true}
 const rows=stockRows(s,now)
 assert.equal(rows.length,s.plots.length)
 assert.deepEqual(rows.slice(0,5).map(r=>r.job),['dig','plant','water',undefined,'harvest'])
 assert.deepEqual(rows.slice(0,5).map(r=>r.percent),[undefined,undefined,0,50,100])
 assert.equal(rows[3].state,states.grow)
 assert.equal(rows[3].due,now+duration[1]/2)
 assert.equal(formula(rows[4]),'=수확(쌀, 연못밭 1번)')
 assert.equal(new Set(rows.map(r=>r.key)).size,rows.length)
})
test('meadow and own beds appear once dug, and only those on the home island',()=>{
 const s=settlement(null),soil={crop:-1,watered:-1,dug:true}
 s.meadow={beds:Array.from({length:24},(_,i)=>i===13?{...soil}:null),rails:[]}
 s.freePlots=[{region:'home',seed:0,x:4,z:8,...soil},{region:'snow',seed:1,x:4,z:8,...soil}]
 const extra=stockRows(s,now).slice(s.plots.length)
 assert.deepEqual(extra.map(r=>r.target),[{kind:'grass',i:13},{kind:'free',x:4,z:8}])
 assert.equal(extra[0].place,'동쪽 들판 2번')
})
test('the crop list follows the rules of the bed',()=>{
 const s=settlement(null)
 assert.ok(!orders(s,{kind:'bed',i:0}).some(o=>o.crop===rice))
 assert.ok(orders(s,{kind:'bed',i:4}).some(o=>o.crop===rice))
 assert.deepEqual(orders(s,{kind:'grass',i:0}),[])
 s.seeds=[0,2,0]
 assert.deepEqual(orders(s,{kind:'grass',i:0}).map(o=>o.crop),[1])
 s.plots[0]={crop:0,watered:-1,dug:true}
 assert.match(refusal(s,stockRows(s,now)[0]),/물뿌리개/)
 s.can=true
 assert.equal(refusal(s,stockRows(s,now)[0]),'')
})
test('the plain sheet adds up and says nothing about the island',()=>{
 const rows=plainRows(),last=rows.at(-1)
 for(const r of rows)assert.equal(r.length,plainHeads.length)
 assert.equal(last[9],rows.slice(0,-1).reduce((n,r)=>n+r[7]*r[8],0))
 assert.doesNotMatch(JSON.stringify(rows),/꾸익|섬|밭|당근|마일/)
})
test('jobs run one at a time and stop when the farm is out of reach',()=>{
 let busy=false,free=true,refused=0
 const ran=[],q=workQueue({busy:()=>busy,free:()=>free,refused:()=>refused++})
 for(const k of ['a','b','a','c'])q.add(k,()=>{ran.push(k);busy=true})
 q.tick();q.tick()
 assert.deepEqual(ran,['a'])
 assert.deepEqual(['a','b','c','d'].map(q.place),[0,1,2,undefined])
 q.add('a',()=>ran.push('again'));q.drop('b')
 busy=false;q.tick()
 assert.deepEqual(ran,['a','c'])
 q.add('d',()=>ran.push('d'));busy=false;free=false;q.tick()
 assert.deepEqual([ran,refused,q.place('d')],[['a','c'],1,undefined])
})
