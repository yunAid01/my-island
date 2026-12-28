import {isDeepStrictEqual} from 'node:util'
import {setTimeout as pause} from 'node:timers/promises'
import {actors} from './actors.mjs'
import {guard,observation,validateSet} from './policy.mjs'
import {provider} from './provider.mjs'
import {sockets} from './wire.mjs'

const expected={reads:5,grants:3,moves:6,authChecks:14,messages:29}
// Only independent actors run together. Wait for every in-flight RPC before
// entering cleanup, even if another member was denied.
async function together(...operations){
 const results=await Promise.allSettled(operations)
 guard(results.every(r=>r.status==='fulfilled'))
 return results.map(r=>r.value)
}
export async function trial({manifest,usage,credentials,abort,request,open}){
 validateSet(manifest)
 const {signal}=abort
 const {observed,reset,available,end}=observation(usage)
 const remote=provider({...credentials,signal,request}),{rpc}=remote
 const wire=sockets({publishable:credentials.publishable,signal,open,fail:()=>abort.abort()})
 const group=actors({rpc,credentials,manifest})
 const limit=setTimeout(()=>abort.abort(),end-Date.now())
 const control=p_op=>rpc('probe',{p_op,p_run:manifest.run,p_observed:observed,p_reset:reset,p_left:available})
 const wait=ms=>pause(ms,null,{signal})
 let step='private-only',closing=false,verified=false,closed=false,released=false,counts=false
 const phase=label=>{guard(!signal.aborted&&Date.now()<end);step=label}
 try{
  await wire.join('island-provider-check',null,'public')
  phase('window')
  observation(usage)
  closing=true
  if(await control('start')!==true){closing=false;guard(false)}
  phase('synthetic-login')
  const [a,b,c]=await group.login()
  phase('checkpoint')
  const initial=await group.start(a)
  const nextMoveAt=Date.now()+260
  await together(group.start(b),group.start(c))
  await together(group.snapshot(b,initial),group.snapshot(c))
  phase('lease-renewal')
  await together(group.renew(a),group.renew(b),group.renew(c))
  phase('private-grants')
  const ga=await group.grant(a)
  const [gb,gc]=await together(group.grant(b),group.grant(c))
  const owner=await wire.join(ga.topic,ga.token)
  owner()
  let arrived=false,expectedHint,notify
  const delivery=new Promise(resolve=>{notify=resolve})
  await wire.join(ga.topic,gb.token,'ok',h=>{
   guard(!arrived&&expectedHint&&isDeepStrictEqual(expectedHint,h)&&Date.now()<Math.min(ga.expires,gb.expires))
   credentials.checkHint(h);arrived=true;notify()
  })
  await wire.join(gc.topic,gc.token)
  phase('foreign-denied')
  await wire.join(ga.topic,gc.token,'rls')
  phase('direct-denied')
  await group.reserve(a,'move')
  guard(Date.now()+2500<ga.expires)
  await remote.rejectWrite(ga)
  phase('one-server-event')
  if(Date.now()<nextMoveAt)await wait(nextMoveAt-Date.now())
  const first=await group.batch(a,1)
  guard(first.data.x!==initial.x)
  const route=await first.claim()
  guard(route?.topic===ga.topic&&route.expires===ga.expires)
  expectedHint=first.data.checkpointHint
  credentials.checkHint(expectedHint)
  await remote.publish(ga,expectedHint)
  await Promise.race([delivery,wait(2000)])
  guard(arrived)
  phase('same-world-refresh')
  const [,,duplicate]=await together(group.snapshot(b,first.data),group.snapshot(c),first.claim())
  guard(duplicate===null)
  phase('lost-event-baseline')
  await wait(260)
  const second=await group.batch(a,2)
  guard(second.data.x!==first.data.x)
  // Intentionally withhold the second notification before any network dispatch.
  await together(group.snapshot(b,second.data),group.exhausted(a))
  wire.close()
  phase('revoked-denied')
  await group.release(b)
  guard(Date.now()+1000<Math.min(ga.expires,gb.expires))
  await wire.join(ga.topic,gb.token,'rls')
  guard(Date.now()<Math.min(ga.expires,gb.expires))
  await group.release(a)
  phase('expired-denied')
  await wait(Math.max(0,gc.expires+2200-Date.now()))
  guard(Date.now()<c.until)
  await wire.join(gc.topic,gc.token,'expired')
  phase('shutdown')
  verified=true
 }catch{verified=false}finally{
  clearTimeout(limit);wire.close()
  if(closing){
   try{closed=await control('close')===true}catch{}
   try{await group.drain();released=await control('settled')===true}catch{}
   try{
    const q=await rpc('quota_status')
    closed=closed&&q.state==='closed'&&q.gameReady===false&&q.providerLive===false&&q.mode==='verified-preview'
    counts=isDeepStrictEqual(q.used,expected)
   }catch{closed=false}
  }
 }
 const ok=verified&&closed&&released&&counts&&!signal.aborted
 return {ok,step:ok?'meter-and-cleanup-pending':step,windowAttempted:closing,closed,released,counts,
  ...(ok?{reserved:expected}:{}),gameReady:false}
}
