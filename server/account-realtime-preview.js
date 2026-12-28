import {createHmac} from 'node:crypto'
import {accountUuid,verifyAccountPreview,validAccountSeat} from './account-preview-token.js'
import {AccountRpcError} from './account-preview-rpc.js'
import {accountRealtimeKey} from './account-realtime-config.js'
export {accountRealtimeKey} from './account-realtime-config.js'
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const safePositive=n=>Number.isSafeInteger(n)&&n>0
const fail=(status,error,extra={})=>({status,data:{ok:false,error,...extra}})
const unavailable=()=>fail(503,'실시간 연결 검수가 아직 끝나지 않았어요.')
const topic=(world,seat,generation,ticket)=>'island-member-v2:preview:'+world+':'+seat+':'+generation+':'+ticket
const validate=(grant,m,now)=>{
 if(!exact(grant,['ok','writeTopic','peers','claims'])||grant.ok!==true)return false
 const c=grant.claims
 if(!exact(c,['sub','role','aud','island_rt_version','island_rt_env','island_rt_world','island_rt_seat',
  'island_rt_generation','island_rt_ticket','exp'])||
  c.sub!==m.accountId||c.role!=='authenticated'||c.aud!=='authenticated'||c.island_rt_version!=='2'||
  c.island_rt_env!=='preview'||c.island_rt_world!==m.worldId||c.island_rt_seat!==m.role||
  c.island_rt_generation!==m.generation||!accountUuid(c.island_rt_ticket)||!safePositive(c.exp)||
  c.exp<=now+2||c.exp>now+20||c.exp*1000>m.expires||
  grant.writeTopic!==topic(m.worldId,m.role,m.generation,c.island_rt_ticket)||!Array.isArray(grant.peers))return false
 const seats=new Set()
 for(const p of grant.peers){
  if(!exact(p,['topic','seat','generation','expires'])||!validAccountSeat(m.worldId,p.seat)||
   !safePositive(p.generation)||!safePositive(p.expires)||p.expires<=now||p.expires>now+20||
   seats.has(p.seat)||typeof p.topic!=='string'||!accountUuid(p.topic.split(':').at(-1))||
   p.topic!==topic(m.worldId,p.seat,p.generation,p.topic.split(':').at(-1)))return false
  if(p.seat===m.role&&(p.topic!==grant.writeTopic||p.generation!==m.generation||p.expires!==c.exp))return false
  seats.add(p.seat)
 }
 return seats.has(m.role)
}
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
const sign=(key,claims,now)=>{
 const value=encode({alg:'HS256',typ:'JWT'})+'.'+encode({...claims,iat:now})
 return value+'.'+createHmac('sha256',key).update(value).digest('base64url')
}
export async function accountRealtimePreview(config,rpc,body,header,{env=process.env,clock=Date.now}={}){
 const key=accountRealtimeKey(config,env)
 if(!key)return unavailable()
 if(!exact(body,['op'])||body.op!=='account-realtime')return fail(400,'잘못된 요청이에요.')
 const m=verifyAccountPreview(header,config,clock())
 if(!m)return fail(401,'다시 로그인해 주세요.')
 try{
  const r=await rpc('readiness',{})
  if(r?.provisioned!==true||r.gameReady!==false||r.accounts!==9||r.memberships!==15||r.worlds!==4)return unavailable()
  const grant=await rpc('rt_grant',{p_nonce:m.nonce,p_generation:m.generation})
  const now=Math.floor(clock()/1000)
  if(exact(grant,['ok','waitUntilEpoch'])&&grant.ok===false&&safePositive(grant.waitUntilEpoch)&&
   grant.waitUntilEpoch>now&&grant.waitUntilEpoch<=now+22)
   return fail(409,'이전 연결을 정리하고 있어요.',{retryAfter:grant.waitUntilEpoch-now})
  if(exact(grant,['ok','renewLease'])&&grant.ok===false&&grant.renewLease===true)
   return fail(409,'접속 세션을 갱신해 주세요.',{renewLease:true})
  // Another seat may expire between the SQL read and this check.
  if(Array.isArray(grant?.peers))grant.peers=grant.peers.filter(p=>!(p?.seat!==m.role&&safePositive(p?.expires)&&p.expires<=now))
  if(!validate(grant,m,now))return unavailable()
  return {status:200,data:{ok:true,gameReady:false,worldId:m.worldId,role:m.role,generation:m.generation,
   writeTopic:grant.writeTopic,peers:grant.peers,expires:grant.claims.exp*1000,token:sign(key,grant.claims,now)}}
 }catch(e){return e instanceof AccountRpcError&&e.kind==='denied'?fail(401,'다시 로그인해 주세요.'):unavailable()}
}
