import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/online/profile.ts'
import {postStore} from '../src/render/mail/post-store.ts'
import {validPost} from '../src/world/mail/post.js'
import {validProfile} from '../server/profile-state.js'
import {issueProfile} from '../server/profile-token.js'
import profile from '../api/profile.js'

function memory(){
 const data=new Map()
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
}
test('local mail persists for the pair with author-only deletion and size checks',async()=>{
 const old=globalThis.localStorage
 globalThis.localStorage=memory()
 let active=0
 const open=()=>postStore(null,()=>active,'')
 try{
  const book=open()
  assert.ok(!book.online)
  assert.equal(await book.send('  토요일에 산책할까?  '),'')
  assert.ok(await book.send(' '))
  assert.ok(await book.send('x'.repeat(161)))
  active=1
  const partner=open()
  const {letters}=await partner.read()
  assert.equal(letters[0].text,'토요일에 산책할까?')
  assert.equal(letters[0].role,0)
  assert.ok(await partner.remove(letters[0].id))
  active=0
  assert.equal(await book.remove(letters[0].id),'')
  assert.deepEqual(await open().read(),{letters:[]})
  for(let i=0;i<20;i++)assert.equal(await book.send('편지 '+i),'')
  assert.ok(await book.send('스물한 번째'))
  assert.equal((await book.read()).letters.length,20)
 }finally{globalThis.localStorage=old}
})

test('authenticated partners see only validated posts, never a profile or its server revision',async t=>{
 process.env.VERCEL_ENV='test'
 process.env.ISLAND_PASS='private-test-password-only'
 process.env.ISLAND_SAVE_PREVIEW_KEY='a'.repeat(64)
 const tokens=[issueProfile('0'),issueProfile('1')]
 const rows=new Map()
 async function request(token,body){
  const res={setHeader(){},status(status){this.code=status;return this},end(raw){this.raw=raw}}
  await profile({method:'POST',body,headers:{authorization:'Bearer '+token,'content-type':'application/json'}},res)
  return new Response(res.raw,{status:res.code})
 }
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  if(url==='/api/profile')return request(opts.headers.Authorization.slice(7),JSON.parse(opts.body))
  assert.ok(url.endsWith('/rpc/island_profile_v1'))
  const {player,expected_revision,new_state}=JSON.parse(opts.body)
  const current=rows.get(player)??{revision:0,state:null}
  if(expected_revision===null)return Response.json(current)
  assert.equal(expected_revision,current.revision)
  assert.ok(validProfile(new_state,player))
  const revision=current.revision+1
  rows.set(player,{revision,state:new_state})
  return Response.json({revision})
 })
 function open(role){
  return openProfile(role,async body=>(await request(tokens[role],body)).json(),memory(),()=>{})
 }
 const own=await open(0)
 const a=postStore(own,()=>0,tokens[0]),b=postStore(await open(1),()=>1,tokens[1])
 assert.equal((await request('',{op:'post'})).status,401)
 assert.equal((await request(tokens[0],{op:'post',player:0})).status,400)
 assert.equal(await a.send('내일 같이 놀자!'),'')

 const raw=await (await request(tokens[1],{op:'post'})).json()
 assert.deepEqual(Object.keys(raw),['post'])
 assert.deepEqual(raw.post,own.state.post)
 assert.equal((await b.read()).letters[0].role,0)
 assert.equal(await b.send('응, 내일 보자!'),'')
 assert.equal((await a.read()).letters.find(v=>v.role===1).text,'응, 내일 보자!')
 const again=postStore(await open(0),()=>0,tokens[0])
 assert.equal((await again.read()).letters.find(v=>v.role===0).text,'내일 같이 놀자!')
 const post=raw.post
 assert.ok(validPost(post,0))
 assert.ok(!validPost(post,1))
 for(const bad of [null,[],{...post,password:'x'},
  {...post,letters:[...post.letters,...post.letters]},{...post,letters:[{...post.letters[0],extra:true}]},
  {...post,letters:[{...post.letters[0],text:'X'.repeat(161)}]}]){
  assert.ok(!validProfile({...own.state,post:bad},0))
 }
})

test('retrying a letter pending online save keeps its original ID and one copy',async()=>{
 let pending=true
 const state={role:0}
 const store=postStore({state,locked:()=>false,ready:()=>true,change(){},flush:async()=>{},pending:()=>pending},()=>0,'test')
 assert.ok(await store.send('산책할까?'))
 const before=structuredClone(state.post.letters)
 pending=false
 assert.equal(await store.send(' 산책할까? '),'')
 assert.deepEqual(state.post.letters,before)
 assert.equal(await store.send('산책할까?'),'')
 assert.equal(state.post.letters.length,2)
})
