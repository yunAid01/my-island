import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync,randomUUID} from 'node:crypto'
import {accountBatchRenderMotion} from '../src/app/session/account-batch-render-motion.ts'
import {dockSpawn,pass} from '../server/account-movement/ground.mjs'
import {checkpointProofAuthority} from '../server/account-movement/checkpoint-proof.mjs'
import {localVoyage} from '../tools/pilots/account-handoff/local-voyage.mjs'
import {pacedPort} from '../src/app/session/account-main-voyage.ts'

const env={VERCEL_ENV:'preview',ISLAND_LOCAL_VOYAGE:'1',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1',
 ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT:'1',ISLAND_ACCOUNT_QUOTA_PILOT:'1'}
const a={accountId:randomUUID(),worldId:'dkrc',role:4,generation:1,nonce:randomUUID(),expires:Date.now()+60000}
const point={...dockSpawn('lava',4),mode:'field',trip:null,nextSequence:2,checkpointRevision:3,replayed:false}
test('timer catch-up cannot send an entire walking batch early or burn a second reservation',async()=>{
 let now=0
 const sent=[]
 const port=pacedPort({read:async()=>({status:200,data:point}),send:async c=>{
  sent.push([now,c.steps.length]);now+=300;return {status:200,data:{}}
 }},()=>now,async ms=>{now+=ms})
 const move=size=>port.send({op:'batch',sequence:sent.length+1,steps:Array.from({length:size},()=>[0,127])})
 now=3000;await move(12)
 now+=2670;await move(12)
 now+=100;await move(1)
 assert.deepEqual(sent.map(v=>v[1]),[12,12,1])
 assert.ok(sent[1][0]-sent[0][0]>=3300&&sent[2][0]-sent[1][0]>=550)
})
test('only a local synthetic voyage can sign a private invalidation away from home',async()=>{
 const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
 const issue=async(overrides,hintOnly=true,patch={})=>{
  const handle=async()=>({status:200,data:{...point,...patch}})
  const auth=checkpointProofAuthority({handle,verify:()=>a,privateKey,hintOnly,env:{...env,...overrides}})
  return (await auth.move('fixture',{op:'batch',sequence:1})).data
 }
 for(const flags of [{VERCEL:'1'},{ISLAND_LOCAL_VOYAGE:'0'},{ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'0'}])
  assert.equal((await issue(flags)).checkpointHint,undefined)
 assert.equal((await issue({},false)).checkpointProof,undefined)
 for(const patch of [{region:'ice'},{seed:1},{replayed:true},{mode:'travel'}])
  assert.equal((await issue({},true,patch)).checkpointHint,undefined)
 const {payload}= (await issue({})).checkpointHint
 assert.deepEqual(Object.keys(JSON.parse(Buffer.from(payload,'base64url').toString())).sort(),['expires','issued','serial','v'])
})
test('landing requires an explicit matching region and never accepts a cross-region ACK',async()=>{
 const port={read:async()=>({status:200,data:point}),send:async()=>({status:200,data:{...point,region:'home',nextSequence:3,checkpointRevision:4}})}
 await assert.rejects(accountBatchRenderMotion(port))
 const m=await accountBatchRenderMotion(port,undefined,undefined,{region:'lava',pass:(x,z)=>pass('lava',x,z)})
 assert.equal(m.visual().zone,'lava')
 m.askWork()
 assert.equal((await m.step(0,0)).kind,'blocked')
 assert.equal(m.settled(),false)
})
test('travel refuses hosted settings, foreign targets, invalid headers and exhausted synthetic reservations',async()=>{
 let writes=0,reserves=0
 const f={verify:h=>h==='actor'?a:null,checkpointRpc:async()=>{writes++;throw Error('unexpected')},
  serverHintRpc:async(name,args)=>{
   assert.equal(name,'server_quota_reserve');assert.equal(args.p_mode,'synthetic')
   reserves++;return {allowed:false,reason:'budget'}
  }}
 for(const flags of [{VERCEL:'1'},{ISLAND_LOCAL_VOYAGE:'0'},{ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'0'}])
  assert.throws(()=>localVoyage(f,{...env,...flags}))
 const handle=localVoyage(f,env)
 for(const c of [{op:'land',x:1},{op:'board',to:'sky',sequence:1},{op:'attack',region:'lava',slot:10},
  {op:'read',region:'home'},{op:'redeem',sequence:1,miles:9000}]){
  assert.equal((await handle('actor',c)).status,400)
 }
 assert.equal((await handle('other',{op:'land'})).status,401)
 assert.equal((await handle('actor',{op:'land'})).status,429)
 assert.equal(reserves,1);assert.equal(writes,0)
})
