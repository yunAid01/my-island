import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {script,layTime,windUp} from '../../../src/render/cards/table/table-acts.ts'
import {hwatu} from '../../../src/world/cards/rules/hwatu.ts'
import {lastMove} from '../../../src/render/cards/rooms/last-move.ts'

const at=(x,z)=>({x,z,up:true}),pose=(x,z)=>({p:new T.Vector3(x,.02,z),q:new T.Quaternion(),s:1})
const lying=(x,z,held=false)=>({mesh:new T.Object3D(),from:pose(x,z),to:pose(x,z),start:0,time:0,hop:0,held})
const pair=hwatu.map((c,i)=>i).filter(i=>hwatu[i].month===7),other=hwatu.findIndex(c=>c.month===2)
const flower=(id,x,z)=>({key:'h'+id,deck:'hwatu',face:String(id),at:at(x,z)})

test('a flower card meets its month on the floor, the pack turns, then both go home',()=>{
 const bodies=new Map([['c/h'+pair[0],lying(1,-.5)],['c/h'+pair[1],lying(0,2,true)]])
 const cards=[flower(pair[0],0,.4),flower(pair[1],.1,.4),flower(other,-1,-.5)]
 const s=script({game:'g',seats:[],cards},bodies,-1,false),mine=s.steps.get('h'+pair[1]),turned=s.steps.get('h'+other),swept=s.steps.get('h'+pair[0])
 assert.equal(mine.wait,0);assert.equal(mine.via.p.x,1)
 assert.ok(turned.pack&&turned.wait>=layTime);assert.ok(swept.wait>turned.wait+layTime);assert.ok(s.end>swept.wait)
})
test('the card of a friend waits a breath before it glides over, and nobody acts on a fresh deal',()=>{
 const card={key:'S7',deck:'boksul',face:'S7',at:at(.4,-.3)},model={game:'g',seats:[],cards:[card],from:{seat:0}}
 assert.equal(script(model,new Map([['s/stock',lying(0,0)]]),0,false).steps.get('S7').wait,windUp)
 assert.equal(script(model,new Map(),0,false).steps.size,0);assert.equal(script({...model,snap:true},new Map([['s/stock',lying(0,0)]]),0,false).end,0)
})
test('the last move is told from public facts only',()=>{
 const base={kind:'standard',mode:'one',turn:1,finished:false,handCounts:[7,7]}
 const played=lastMove(base,{...base,turn:0,handCounts:[7,6],discardTop:{rank:7,suit:'C'}})
 assert.equal(played.seat,1);assert.match(played.text,/7/);assert.match(lastMove(base,{...base,handCounts:[7,9]}).text,/2장 가져갔어요/)
 assert.equal(lastMove({...base,finished:true},base),undefined)
})
