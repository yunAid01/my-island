import {createHash,randomUUID} from 'node:crypto'
import {accountPasswordMatches} from '../../../server/account-preview-password.js'
import {accountWorldCapacity} from '../../../server/account-preview-token.js'
import {accountWireSlot,joinAccountProfile} from '../../../server/account-profile-fields.js'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {checkpointProofAuthority} from '../../../server/account-movement/checkpoint-proof.mjs'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {approvedActor,guard} from './policy.mjs'

const mode='verified-preview'
const scope=a=>({p_nonce:a.nonce,p_world:a.worldId,p_seat:a.role,p_generation:1,p_mode:mode})
const allocated=(r,a,kind)=>{
 const cap=accountWorldCapacity[a.worldId]
 guard(r?.allowed===true&&r.mode===mode&&r.kind===kind&&r.reservedMessages===(kind==='move'?cap:0)&&
  r.reservedAuth===(kind==='grant'?cap:0))
}
// Local policy input for the pure movement and snapshot validators only.
// Never assigned to process.env. No preview handler or proof flag involved.
const rules={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT:'1',
 ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1'}
// Setup can consume most of the initial 45s. Only the same live session may
// extend its deadline, never claim a new seat or extend a signed token.
export async function renewTrialLease(a,rpc,clock=Date.now){
 guard(a.until>clock())
 const r=await rpc('lease',{p_nonce:a.nonce,p_operation:'renew'})
 const until=Date.parse(r?.until)
 guard(r?.ok===true&&r.world===a.worldId&&r.seat===a.role&&r.generation===a.generation&&
  until>a.until&&until>clock()&&until<=a.expires)
 a.until=until
}
export function actors({rpc,credentials,manifest}){
 const members=[],live=new Set()
 const verify=a=>live.has(a)&&a.until>Date.now()?a:null
 const access=async a=>guard(verify(a)&&await rpc('scene_access',{p_nonce:a.nonce})===true)
 const client=createHash('sha256').update('isolated-operator:'+manifest.run).digest('hex')
 async function login(){
  for(let seat=0;seat<3;seat++){
   const {worldId,role,account}=approvedActor(manifest,seat)
   guard(await rpc('scene_access',{p_nonce:null})===true)
   const attempt=await rpc('login_attempt',{p_login:account.login,p_client_hash:client})
   guard(attempt?.allowed===true&&attempt.accountId===account.id&&await accountPasswordMatches(account.password,attempt.salt,attempt.hash))
   const nonce=randomUUID(),s=await rpc('session',{p_account:account.id,p_world:worldId,p_nonce:nonce})
   guard(s?.seat===role&&s.world===worldId&&Date.parse(s.expires)>Date.now())
   const a={worldId,role,accountId:account.id,nonce,generation:1,expires:Date.parse(s.expires)}
   live.add(a)
   const l=await rpc('lease',{p_nonce:nonce,p_operation:'claim'})
   guard(l?.ok===true&&l.seat===role&&l.world===worldId&&l.generation===1&&Date.parse(l.until)>Date.now())
   a.until=Date.parse(l.until);members.push(a)
   await access(a)
  }
  return members
 }
 async function release(a){
  guard(live.delete(a))
  const result=await rpc('lease',{p_nonce:a.nonce,p_operation:'release'})
  guard(result?.ok===true)
 }
 const drain=async()=>{for(const r of await Promise.allSettled([...live].map(release)))guard(r.status==='fulfilled')}
 const reserve=async(a,kind)=>{
  await access(a)
  allocated(await rpc('server_quota_reserve',{...scope(a),p_kind:kind}),a,kind)
 }
 const movement=accountCheckpointAuthority({verify,env:rules,rpc:async(name,args)=>{
  const row=await rpc(name,args)
  if(name==='read')guard(row?.assets?.revision===1&&row.estate?.revision===1&&row.world?.revision===0)
  if(name==='movement_write')guard(!row?.conflict)
  return row
 },validateProfile:(assets,estate,role)=>!!joinAccountProfile(assets,estate,accountWireSlot(role))})
 const proof=checkpointProofAuthority({handle:movement.handle,verify,privateKey:credentials.privateKey,hintOnly:true,env:rules})
 async function start(a){
  await reserve(a,'move')
  const r=await proof.move(a,{op:'start'})
  guard(r.status===200&&r.data.replayed===false&&r.data.checkpointRevision===1&&r.data.nextSequence===1)
  return r.data
 }
 async function grant(a){
  await reserve(a,'grant')
  return credentials.issue(a,await rpc('rt_grant',{p_nonce:a.nonce,p_generation:1}))
 }
 async function snapshot(a,expected){
  await access(a)
  const r=await rpc('quota_peers',scope(a))
  allocated(r?.quota,a,'read')
  const read=accountPeerSnapshot({verify,env:rules,rpc:async()=>r.snapshot})
  const row=await read(a,{op:'account-peers'})
  guard(row.status===200)
  const peers=row.data.peers
  if(!expected){guard(peers.length===0);return}
  const p=peers[0]
  guard(peers.length===1&&p.role===0&&p.generation===1&&p.serial===expected.checkpointRevision&&
   Math.abs(p.body.x-expected.x)<.001&&Math.abs(p.body.z-expected.z)<.001)
 }
 async function batch(a,sequence){
  await access(a)
  const ticket=randomUUID(),args={...scope(a),p_sequence:sequence,p_ticket:ticket}
  const q=await rpc('quota_hint_ticket',args)
  allocated(q,a,'move');guard(q.ticket===ticket)
  const r=await proof.move(a,{op:'batch',sequence,steps:[[127,0]]})
  guard(r.status===200&&r.data.replayed===false&&r.data.checkpointRevision===sequence+1&&r.data.nextSequence===sequence+1)
  const claim=()=>rpc('hint_sender',{...args,p_serial:sequence+1})
  return {data:r.data,claim}
 }
 async function exhausted(a){
  const r=await rpc('server_quota_reserve',{...scope(a),p_kind:'move'})
  guard(r?.allowed===false&&r.reason==='budget')
 }
 const renew=async a=>{guard(live.has(a));await renewTrialLease(a,rpc)}
 return {login,renew,release,drain,start,grant,snapshot,batch,reserve,exhausted}
}
