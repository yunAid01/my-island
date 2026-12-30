import test from 'node:test'
import assert from 'node:assert/strict'
import {mailSession,promptMailProof} from '../../src/render/mail/mail-unlock.ts'
const synthetic='synthetic-test-mail-'+ 'x'.repeat(32)
const challenge=()=>Response.json({code:'mail-proof-required'},{status:403})
const request={op:'villageRead'}
test('only explicit challenge unlocks, one proof is reused in session but new store asks again',async()=>{
 const attempts=[],send=async(body,proof)=>{attempts.push([body,proof]);return proof===synthetic?Response.json({letters:[]}):challenge()}
 let prompts=0
 const ask=async()=>{prompts++;return synthetic}
 const session=mailSession(send,ask)
 assert.ok((await session(request)).ok)
 assert.ok((await session(request)).ok)
 assert.deepEqual(attempts,[[request,undefined],[request,synthetic],[request,synthetic]])
 assert.equal(prompts,1)
 const reopened=mailSession(send,ask)
 assert.ok((await reopened(request)).ok)
 assert.equal(prompts,2)
 assert.equal(attempts[3][1],undefined)
})
test('wrong or cancelled proof cannot unlock or leak between calls; unrelated 403 has no prompt',async()=>{
 let entered=['incorrect-synthetic-secret',null,synthetic],calls=[],prompts=0
 const send=async(_,proof)=>{calls.push(proof);return proof===synthetic?Response.json({ok:true}):challenge()}
 const session=mailSession(send,async()=>{prompts++;return entered.shift()??null})
 await assert.rejects(()=>session(request),/맞지 않아요/)
 await assert.rejects(()=>session(request),/취소/)
 assert.ok((await session(request)).ok)
 assert.deepEqual(calls,[undefined,'incorrect-synthetic-secret',undefined,undefined,synthetic])
 assert.equal(prompts,3)
 const ordinary=mailSession(async()=>new Response(null,{status:403}),()=>assert.fail('no prompt'))
 assert.equal((await ordinary(request)).status,403)
})
test('expired signed session clears the in-memory proof',async()=>{
 let expired=false,proofs=[]
 const session=mailSession(async(_,proof)=>{proofs.push(proof);return expired?new Response(null,{status:401}):proof===synthetic?Response.json({ok:true}):challenge()},async()=>synthetic)
 assert.ok((await session(request)).ok)
 expired=true;assert.equal((await session(request)).status,401)
 expired=false;assert.ok((await session(request)).ok)
 assert.deepEqual(proofs,[undefined,synthetic,synthetic,undefined,synthetic])
})
test('modal uses password input and clears text on confirmation and cancellation',async t=>{
 const original=globalThis.document;t.after(()=>{globalThis.document=original})
 const all=[]
 function make(tag){const e={tag,children:[],value:'',setAttribute(k,v){this[k]=v},append(...v){this.children.push(...v)},focus(){},showModal(){this.open=true},close(){this.open=false},remove(){this.removed=true}};all.push(e);return e}
 globalThis.document={body:make('body'),head:make('head'),createElement:make}
 const first=promptMailProof()
 const input=all.find(n=>n.id==='mailUnlockInput')
 assert.equal(input.type,'password');assert.equal(input.autocomplete,'off')
 input.value=synthetic;all.find(n=>n.textContent==='열기').onclick()
 assert.equal(await first,synthetic);assert.equal(input.value,'')
 const second=promptMailProof(),next=all.filter(n=>n.id==='mailUnlockInput').at(-1)
 next.value=synthetic;all.filter(n=>n.textContent==='취소').at(-1).onclick()
 assert.equal(await second,null);assert.equal(next.value,'')
})
