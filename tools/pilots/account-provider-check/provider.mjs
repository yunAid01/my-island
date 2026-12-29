import {guard,origin} from './policy.mjs'
import {accountUuid} from '../../../server/account-preview-token.js'

const names=new Set(['probe','scene_access','quota_status','login_attempt','session','lease','read','rt_grant',
 'movement_read','movement_write','server_quota_reserve','quota_peers','quota_hint_ticket','hint_sender'])
const broadcastUrl=g=>{
 const prefix='island-member-v2:preview:dkrc:0:1:'
 guard(g.topic.startsWith(prefix)&&accountUuid(g.topic.slice(prefix.length)))
 return '/realtime/v1/api/broadcast/'+encodeURIComponent(g.topic)+'/events/checkpoint-hint?private=true'
}
export function provider({service,publishable,signal,request=fetch}){
 guard(/^sb_secret_[\w-]{24,200}$/.test(service)&&/^sb_publishable_[\w-]{20,200}$/.test(publishable))
 let calls=0,attempted=false,negative=false,sent=false
 async function post(path,body,{viewer,cleanup=false,timeout=3500}={}){
  guard(cleanup||!signal.aborted&&++calls<=90)
  const headers={apikey:viewer?publishable:service,'Content-Type':'application/json'}
  if(viewer)headers.authorization='Bearer '+viewer
  const limit=AbortSignal.timeout(timeout)
  try{
   return await request(origin+path,{method:'POST',headers,cache:'no-store',redirect:'error',body:JSON.stringify(body),
    signal:cleanup?limit:AbortSignal.any([limit,signal])})
  }catch{throw Error('Transport unavailable')}
 }
 async function rpc(name,args={}){
  guard(names.has(name))
  if(name==='movement_write')guard(args.p_operation===null&&args.p_asset_rev===null&&args.p_assets===null)
  const cleanup=name==='lease'&&args.p_operation==='release'||name==='probe'&&['close','settled'].includes(args.p_op)||name==='quota_status'
  const r=await post('/rest/v1/rpc/island_account_'+name+'_draft',args,{cleanup})
  guard(r.status===200)
  try{return await r.json()}catch{throw Error('No RPC response')}
 }
 return {rpc,async rejectWrite(g){
  const url=broadcastUrl(g)
  guard(!attempted&&typeof g.token==='string'&&g.token.length>0)
  attempted=true
  const r=await post(url,{denialCheck:true},{viewer:g.token})
  guard(r.status===403&&(await r.json())?.message==='Unauthorized')
  negative=true
 },async publish(g,hint){
  guard(negative&&!sent&&g.expires>Date.now())
  sent=true
  const r=await post(broadcastUrl(g),hint,{timeout:900})
  guard(r.status===202)
 }}
}
