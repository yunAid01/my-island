import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
import {keepDrawing} from '../src/app/keep-drawing.ts'
import {packedColumn} from '../tools/fault-where.mjs'
const admin=async(names,world={})=>{const context=vm.createContext({Intl,Date,Math,...world});for(const n of names)vm.runInContext(await readFile(new URL(`../web/admin/${n}.js`,import.meta.url),'utf8'),context);return code=>vm.runInContext(code,context)}

test('one broken frame is told once and the island draws on',()=>{
 const said=[];let bad=0,drawn=0,stops=0
 const frame=keepDrawing(()=>{if(bad-->0)throw Error('bad frame');drawn++},{most:5,say:e=>said.push(e.message),stopped:()=>{stops++}})
 frame();bad=3;for(let i=0;i<4;i++)frame()
 assert.equal(drawn,2);assert.deepEqual(said,['bad frame']);assert.equal(stops,0)
 // Trouble that does not pass ends as before, but is said out loud.
 bad=99;for(let i=0;i<4;i++)frame();assert.throws(frame,/bad frame/);assert.equal(stops,1);assert.equal(said.length,2)
})
test('every fault has words of its own, and the unknown ones admit it',async()=>{
 const run=await admin(['plain']),plain=(message,source='page')=>{return run(`plainFault(${JSON.stringify({message,source})})`)}
 assert.match(plain("Cannot access 'Do' before initialization")[0],/준비/);assert.match(plain("TypeError: Cannot read properties of undefined (reading 'spot')")[1],/'spot'/)
 assert.match(plain('Server answered 502 at /api/profile')[0],/^저장 서버/);assert.match(plain('WebGL context lost')[0],/그리기/);assert.match(plain('Server answered 502 at /api/new')[0],/^게임 서버/)
 assert.match(plain('something odd')[0],/게임 화면/);assert.match(plain('something odd','server')[0],/게임 서버/)
})
test('a failed release check is open until the same branch passes',async()=>{
 const run=await admin(['release','ship-faults'],{AbortSignal}),one=(id,branch,conclusion,status='completed')=>({id,head_branch:branch,event:'pull_request',conclusion,status,created_at:String(id),updated_at:'t'+id,display_title:'#'+id,head_sha:'s',html_url:'u'})
 const sort=runs=>JSON.parse(run(`JSON.stringify(sortRuns(${JSON.stringify(runs)}))`))
 assert.deepEqual(sort([one(1,'work','success')]),[])
 assert.equal(sort([one(1,'work','failure')])[0].solved,undefined)
 assert.equal(sort([one(2,'work','success'),one(1,'work','failure')])[0].solved,'t2')
 assert.equal(sort([one(2,'main','success'),one(1,'work','failure')])[0].solved,undefined)
 // Failing twice in a row is one thing to fix; a cancelled run is none.
 assert.deepEqual(sort([one(3,'work','failure'),one(2,'work','cancelled'),one(1,'work','failure')]).map(f=>f.id),[3])
 assert.equal(sort([one(2,'work',null,'in_progress'),one(1,'work','failure')])[0].again,true)
 assert.equal(run("jobName('browser (390-trip)')"),'게임 화면 검사 (390-trip)')
})
test('asking GitHub about failures stays small',async()=>{
 const asked=[],runs=[1,2,3].map(id=>({id,head_branch:'b'+id,event:'push',conclusion:'failure',status:'completed',created_at:String(id)}))
 const run=await admin(['release','ship-faults'],{AbortSignal,fetch:async url=>{asked.push(url);return {ok:true,json:async()=>url.includes('/jobs')?{jobs:[{name:'rules',conclusion:'failure',steps:[{name:'Run npm run lint',conclusion:'failure'}]},{name:'verify',conclusion:'failure'}]}:{workflow_runs:runs}}}})
 for(let minute=0;minute<60;minute++)await run(`lookShipFaults(${Date.UTC(2027,0,1)+minute*60000})`)
 assert.equal(asked.length,8);assert.equal(run('shipJobs[1].length'),1)
})
test('the packed place leads back to the built file',()=>{
 const host='https://x.test',row='import{a}from"./chunk-A.js";import"./b.js";const r=()=>import("./room-C.js");boom()',id='0'.repeat(36)
 const packed=row.replace(/import\("\.\/([\w-]+\.js)"\)/g,'globalThis.islandRoom("$1")').replace(/\b(from|import)"\.\/([\w-]+\.js)"/g,(_,w)=>`${w}"blob:${host}/${id}"`)
 for(const word of ['import{a}','const r','boom'])assert.equal(packedColumn(row,packed.indexOf(word),host),row.indexOf(word),word)
})
