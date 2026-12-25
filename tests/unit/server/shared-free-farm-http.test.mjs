import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {issueWorldSession} from '../../../server/world-membership.js'
import {localFarmStore} from '../../../tools/pilots/shared-free-farm/store.mjs'
import {localFarmServer} from '../../../tools/pilots/shared-free-farm/http.mjs'
test('local authenticated HTTP + durable CAS: two clients, one crop, receipt once, isolated world and private plots',async()=>{
 const key=randomBytes(32).toString('hex'),tokens=[0,1].map(seat=>issueWorldSession(key,'test','gang-park-park-min',seat))
 const outsider=issueWorldSession(key,'test','hyoseon-hyerin',0)
 const file=join(mkdtempSync(join(tmpdir(),'shared-farm-pilot-')),'synthetic.sqlite')
 let store=localFarmStore(file),now=1,server=await localFarmServer(store,key,()=>now)
 const call=async(token,cmd)=>{
  const res=await fetch(server.url+'/field',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(cmd)})
  return {status:res.status,...await res.json()}
 }
 const read=token=>call(token,{op:'read'})
 const cmd=(op,revision,crop=3)=>({op,revision,region:'home',seed:0,spot:{x:-30,z:-39},crop})
 try{
  assert.equal((await read('invalid')).status,401)
  const [a,b]=await Promise.all(tokens.map(read))
  assert.equal(a.privatePlots[0].crop,0);assert.equal(b.privatePlots[0].crop,1)
  assert.deepEqual(a.plots,[]);assert.deepEqual(b.plots,[])
  const dig=await Promise.all(tokens.map(token=>call(token,cmd('dig',0))))
  assert.deepEqual(dig.map(r=>r.status).sort(),[200,409])
  assert.equal((await call(tokens[1],cmd('plant',1))).seeds[3],1)
  assert.equal((await read(tokens[0])).plots[0].crop,3)
  assert.equal((await call(tokens[1],cmd('plant',1))).status,409)
  assert.equal((await read(tokens[1])).seeds[3],1)
  assert.equal((await call(tokens[0],cmd('water',2))).status,200)
  assert.equal((await call(tokens[1],cmd('harvest',3))).status,409)
  now=151000
  const picks=await Promise.all(tokens.map(token=>call(token,cmd('harvest',3))))
  assert.deepEqual(picks.map(r=>r.status).sort(),[200,409])
  const winner=picks.findIndex(r=>r.status===200)
  assert.equal((await read(tokens[winner])).stock[3],1)
  assert.equal((await read(tokens[1-winner])).stock[3]??0,0)
  assert.equal((await read(outsider)).plots.length,0)
  await server.close();store.close()
  store=localFarmStore(file);server=await localFarmServer(store,key,()=>now)
  const rejoined=await read(tokens[winner])
  assert.equal(rejoined.revision,4);assert.equal(rejoined.stock[3],1);assert.equal(rejoined.miles,150)
  assert.equal((await call(tokens[winner],cmd('harvest',3))).status,409)
  assert.equal((await read(tokens[winner])).stock[3],1)
  assert.equal((await read(tokens[1])).seeds[3],1)
  assert.deepEqual((await read(tokens[0])).privatePlots,a.privatePlots)
  assert.deepEqual((await read(tokens[1])).privatePlots,b.privatePlots)
 }finally{await server.close();store.close()}
})
