import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/profile.ts'
import {settlement} from '../src/world/settlement.ts'
function rig(){
 const rows=new Map(),cache=new Map(),states=[]
 let online=true
 function open(role=0,storage=cache){
  return openProfile(role,async body=>{
   if(!online)throw Error('offline')
   const row=rows.get(role)??{revision:0,state:null}
   if(body.op==='load')return structuredClone(row)
   if(body.revision!==row.revision)return {conflict:true}
   const revision=row.revision+1
   rows.set(role,{revision,state:structuredClone(body.state)})
   return {revision}
  },{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},s=>states.push(s))
 }
 return {open,cache,rows,states,online:v=>online=v}
}
test('migrate once, keep original solo save, restore on a new browser by role',async()=>{
 const r=rig()
 const old=settlement(null);old.miles=450
 r.cache.set('kkuik.homestead.v1',JSON.stringify(old))
 r.cache.set('kkuik.fishing.v1.yun',JSON.stringify({귤빛돔:{count:1,total:1,best:35}}))
 const p=await r.open()
 assert.equal(p.state.home.miles,450)
 p.state.looks[1]=1;p.state.gifts=[1,2];p.state.tool='rod';p.state.home.miles+=10
 p.change();await p.flush()
 const phone=await r.open(0,new Map())
 assert.equal(phone.state.home.miles,460)
 assert.equal(phone.state.fish.귤빛돔.best,35)
 assert.equal(phone.state.tool,'rod')
 assert.deepEqual(phone.state.gifts,[1,2])
 assert.deepEqual(phone.state.looks,[0,1,0,0,0])
 assert.equal((await r.open(1,new Map())).state.home.miles,130)
 assert.equal((await r.open(1)).state.fish.귤빛돔,undefined)
 assert.equal(JSON.parse(r.cache.get('kkuik.homestead.v1')).miles,450)
})
test('two concurrent tabs cannot overwrite newer progress',async()=>{
 const r=rig(),a=await r.open(),b=await r.open()
 a.state.tool='hammer';a.change();await a.flush()
 b.state.tool='shovel';b.change();await b.flush()
 assert.equal(r.rows.get(0).state.tool,'hammer')
 assert.equal(r.states.at(-1),'conflict')
 assert.equal((await r.open()).state.tool,'hammer')
})
test('retain an unsent change on reconnect without storing credentials or chat',async()=>{
 const r=rig(),p=await r.open()
 r.online(false);p.state.gifts=[2];p.change();await p.flush()
 assert.equal(r.rows.size,0)
 r.online(true)
 const resumed=await r.open()
 await resumed.flush()
 assert.deepEqual(r.rows.get(0).state.gifts,[2])
 assert.deepEqual(Object.keys(r.rows.get(0).state).sort(),['fish','gifts','home','looks','role','spot','tool','version'])
})
test('a load failure on a new device never seeds a blank profile over the cloud',async()=>{
 const r=rig(),p=await r.open()
 p.state.home.miles=640;p.change();await p.flush()
 r.online(false)
 const phone=await r.open(0,new Map())
 phone.state.home.miles=140;phone.change()
 r.online(true);await phone.flush()
 assert.equal(r.rows.get(0).state.home.miles,640)
 assert.equal(r.states.at(-1),'conflict')
})
test('edits arriving during a save are serialized at the next revision',async()=>{
 const r=rig(),p=await r.open()
 p.state.home.miles=65;p.change()
 const sent=p.flush()
 p.state.home.miles=100;p.change()
 await sent;await p.flush()
 assert.equal(r.rows.get(0).state.home.miles,100)
})
