import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {inflateRawSync} from 'node:zlib'
import profile from '../api/profile.js'
import {issueProfile} from '../server/profile-token.js'
import {issueVisitor} from '../server/guest-ticket.js'
import {mailProofStatus} from '../server/mail-access.js'
const codes=['a','b','c','d'].map(c=>'synthetic-mail-only-'+c.repeat(32))
const env={ISLAND_PASS:'synthetic-only-game-entry',ISLAND_SAVE_PREVIEW_KEY:'f'.repeat(64),VERCEL_ENV:'test',ISLAND_PRIVATE_MAIL_PILOT:'1',
 ...Object.fromEntries(codes.map((code,i)=>['ISLAND_MAIL_PIN_'+i,code]))}
function setup(t){
 const saved=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]))
 Object.assign(process.env,env)
 t.after(()=>{for(const [k,v] of Object.entries(saved))if(v===undefined)delete process.env[k];else process.env[k]=v})
 const rows=new Map()
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  assert.ok(url.endsWith('/rpc/island_profile_v1'))
  const {player,expected_revision,new_state}=JSON.parse(opt.body)
  const row=rows.get(player)??{revision:0,state:null}
  if(expected_revision===null)return Response.json(row)
  if(expected_revision!==row.revision)return Response.json({conflict:true})
  rows.set(player,{revision:row.revision+1,state:new_state})
  return Response.json({revision:row.revision+1})
 })
 const token=i=>i<2?issueProfile(String(i)):issueVisitor(String(i))
 const tokens=Array.from({length:4},(_,i)=>token(i))
 async function call(i,body,proof,override=tokens[i]){
  const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(s){this.data=s?JSON.parse(s):null}}
  await profile({method:'POST',body,headers:{authorization:'Bearer '+override,'content-type':'application/json',...(proof===undefined?{}:{'x-island-mail-proof':proof})}},res)
  assert.equal(res.headers['Cache-Control'],'private, no-store')
  return res
 }
 return {call,token,tokens,rows}
}
test('preview proof binds all four seats, preserves old letters, rejects forged reads and reconnects safely',async t=>{
 const {call,token,tokens}=setup(t)
 process.env.ISLAND_PRIVATE_MAIL_PILOT='0'
 const old={op:'villageSend',id:randomUUID(),to:3,text:'synthetic legacy letter'}
 assert.equal((await call(2,old)).code,200)
 process.env.ISLAND_PRIVATE_MAIL_PILOT='1'
 for(let i=0;i<4;i++){
  const locked=await call(i,{op:'villageRead'});assert.equal(locked.code,403)
  assert.deepEqual(locked.data,{code:'mail-proof-required'})
  for(let j=0;j<4;j++)if(j!==i)assert.equal((await call(i,{op:'villageRead'},codes[j])).code,403)
  assert.equal((await call(i,{op:'villageRead',role:2},codes[i])).code,400)
  assert.equal((await call(i,{op:'villageRead'},codes[i],tokens[i].replace(/^./,String((i+1)%4)))).code,401)
  const letter=(await call(i,{op:'villageRead'},codes[i])).data.letters
  assert.deepEqual(letter.map(l=>l.text),i>=2?[old.text]:[])
 }
 for(let i=0;i<4;i++){
  const send={op:'villageSend',id:randomUUID(),to:(i+1)%4,text:'synthetic private '+i}
  assert.equal((await call(i,send,codes[(i+1)%4])).code,403)
  assert.equal((await call(i,send,codes[i])).code,200)
  assert.equal((await call(i,send,codes[i])).code,200)
  for(let j=0;j<4;j++){
   const reply=await call(j,{op:'villageRead'},codes[j],token(j))
   assert.equal(reply.code,200)
   assert.equal(reply.data.letters.filter(l=>l.text===send.text).length,j===i||j===send.to?1:0)
  }
  assert.notEqual((await call(send.to,{op:'villageRemove',id:i+'-'+send.id},codes[send.to])).code,200)
 }
})
test('misconfigured proof fails closed in preview; production flag cannot change compatibility',async t=>{
 setup(t)
 assert.equal(mailProofStatus({player:1,member:null},codes[1]),200)
 process.env.ISLAND_MAIL_PIN_1=codes[0]
 assert.equal(mailProofStatus({player:1,member:null},codes[1]),503)
 process.env.VERCEL_ENV='production'
 assert.equal(mailProofStatus({player:1,member:null}),200)
})

test('stationery metadata is bounded, persisted, idempotent, private and old letters keep exact shape',async t=>{
 const {call,token,rows}=setup(t)
 process.env.ISLAND_PRIVATE_MAIL_PILOT='0'
 const plain={op:'villageSend',id:randomUUID(),to:2,text:'synthetic classic'}
 assert.equal((await call(0,plain)).code,200)
 const styled={op:'villageSend',id:randomUUID(),to:2,text:'synthetic blue',style:'ocean'}
 assert.equal((await call(0,styled)).code,200)
 assert.equal((await call(0,styled)).code,200)
 assert.equal((await call(0,{...styled,style:'winter'})).code,409)
 const archive=JSON.parse(inflateRawSync(Buffer.from(rows.get(0).state.archiveV1,'base64')).toString('utf8'))
 assert.ok(archive.letters.every(l=>Object.keys(l).length===5))
 assert.equal(archive.letterStyles['0-'+styled.id],'ocean')
 for(const style of ['<svg>',{},'a'.repeat(500),null,42])assert.equal((await call(0,{...styled,id:randomUUID(),style})).code,400)
 for(let role=0;role<4;role++){
  const {data}=await call(role,{op:'villageRead'},undefined,token(role))
  if(role===0||role===2){
   assert.equal(data.letters.length,2)
   const old=data.letters.find(l=>l.text===plain.text),newLetter=data.letters.find(l=>l.text===styled.text)
   assert.deepEqual(Object.keys(old).sort(),['id','role','text','time','to'])
   assert.equal(newLetter.style,'ocean')
  }else assert.equal(data.letters.length,0)
 }
})
