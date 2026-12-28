// Dedicated process, ephemeral PostgreSQL and protocol replies. No network.
import {generateKeyPairSync} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {credentials} from './credentials.mjs'
import {trial} from './trial.mjs'
import {guard,origin,project} from './policy.mjs'

export async function rehearse(db,manifest,fault,slow=false){
 const publicKey='sb_publishable_'+'x'.repeat(28),service='sb_secret_'+'y'.repeat(28)
 // Disposable memory-only test material, never a project credential.
 const mockSigner=()=>generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey.export({format:'der',type:'pkcs8'}).toString('base64')
 const cfg=credentials({ISLAND_ACCOUNT_HINT_SIGNER_PKCS8:mockSigner(),ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:service,
  ISLAND_ACCOUNT_SCENE_PUBLISHABLE_KEY:publicKey,...(fault?{ISLAND_OPERATOR_JWT_PKCS8:mockSigner(),ISLAND_OPERATOR_JWT_KID:'test'}:
   {ISLAND_ACCOUNT_REALTIME_JWT_SECRET:'z'.repeat(40)})})
 const signals=[],usage={project,privateOnly:true,isolated:true,hobby:true,free:true,observed:Date.now()-5000,
  reset:Date.now()+86400000,remaining:330000,delayed:50000,forecast:100000}
 let joins=0,sends=0,receiver
 const event=(w,topic,payload,event='phx_reply')=>w.onmessage({data:JSON.stringify({ref:'1',topic,event,payload})})
 const open=url=>{
  guard(url===origin.replace('https','wss')+'/realtime/v1/websocket?apikey='+publicKey+'&vsn=1.0.0')
  const w={close(){},send(msg){
   const {topic,payload,event:op}=JSON.parse(msg)
   guard(op==='phx_join')
   const n=++joins
   if(n===3)receiver={w,topic}
   if(n>1){
    guard(payload.config.private===true)
    const [head,body]=payload.access_token.split('.').slice(0,2).map(p=>JSON.parse(Buffer.from(p,'base64url')))
    guard(head.alg===(fault?'ES256':'HS256')&&body.role==='authenticated'&&body.island_rt_version==='2')
    if(n===7)guard(body.exp*1000<=Date.now())
   }
   const reason=({1:'Only private channels are allowed',5:'You do not have permissions to read from this Channel topic: check',
    6:'You do not have permissions to read from this Channel topic: check',7:'Token has expired'})[n]
   event(w,topic,reason?{status:'error',response:{reason}}:{status:'ok',response:{}})
  }}
  queueMicrotask(()=>w.onopen())
  return w
 }
 const request=async(url,opts)=>{
  const u=new URL(url),body=JSON.parse(opts.body)
  guard(u.origin===origin&&opts.method==='POST'&&opts.redirect==='error')
  if(u.pathname.startsWith('/realtime/')){
   guard(u.search==='?private=true')
   if(opts.headers.apikey===publicKey)return new Response('{"message":"Unauthorized"}',{status:fault==='write'?202:403})
   guard(opts.headers.apikey===service&&!opts.headers.authorization&&++sends===1)
   if(fault==='send')throw Error('Ambiguous mock dispatch')
   event(receiver.w,receiver.topic,{type:'broadcast',event:'checkpoint-hint',payload:body},'broadcast')
   return new Response(null,{status:202})
  }
  guard(opts.headers.apikey===service)
  const name=u.pathname.match(/^\/rest\/v1\/rpc\/(island_account_[a-z_]+_draft)$/)?.[1]
  guard(name&&Object.keys(body).every(k=>/^p_[a-z_]+$/.test(k)))
  const args=Object.keys(body).map((k,i)=>k+'=> $'+(i+1)).join(',')
  // Reproduce a slow setup and a second movement beyond the first 45s lease.
  if(slow&&body.p_operation==='renew')await wait(29000)
  if(slow&&name==='island_account_quota_hint_ticket_draft'&&body.p_sequence===2)await wait(16200)
  const rows=await db.query('select public.'+name+'('+args+') as v',Object.values(body).map(v=>v&&typeof v==='object'?JSON.stringify(v):v))
  if(body.p_operation==='renew')signals.push('renewed')
  if(fault==='renew'&&body.p_operation==='renew')rows.rows[0].v.generation++
  if(body.p_op==='close')signals.push('closed')
  if(body.p_operation==='release')signals.push('released')
  return new Response(JSON.stringify(rows.rows[0].v))
 }
 const result=await trial({manifest,usage,credentials:cfg,abort:new AbortController(),request,open})
 console.log(fault||'success',result,{joins,sends})
 guard(result.ok===!fault&&result.closed&&result.released&&signals.filter(s=>s==='released').length===3)
 guard(signals.filter(s=>s==='renewed').length===3)
 guard(sends===(fault==='write'||fault==='renew'?0:1))
 if(!fault)guard(joins===7&&result.counts)
 else if(fault==='renew')guard(joins===1&&result.step==='lease-renewal')
 else guard(result.step===(fault==='write'?'direct-denied':'one-server-event'))
}
