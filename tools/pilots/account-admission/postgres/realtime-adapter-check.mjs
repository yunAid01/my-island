import assert from 'node:assert/strict'
import {createHmac,randomBytes,randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {accounts,worlds} from '../catalog.mjs'
import {accountPreviewConfig} from '../../../../server/account-preview-rpc.js'
import {issueAccountPreview} from '../../../../server/account-preview-token.js'
import world from '../../../../api/world.js'
if(process.env.VERCEL_ENV==='production')throw Error('Local fixture only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js')).href)
const db=await PGlite.create(),schema='island_account_draft'
const q=(sql,p=[])=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const under=async(role,fn)=>{await db.exec('set role '+role);try{return await fn()}finally{await db.exec('reset role')}}
const call=(name,args=[])=>under('service_role',()=>one('select public.island_account_'+name+'_draft('+args.map((_,i)=>'$'+(i+1)).join(',')+')',args))
const fake={VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
 ISLAND_ACCOUNT_PREVIEW_URL:'https://mlmbhuvndgqysjeqlehm.supabase.co',ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),
 ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('base64url'),ISLAND_ACCOUNT_REALTIME_PREVIEW:'1',
 ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN:'1',ISLAND_ACCOUNT_REALTIME_JWT_SECRET:randomBytes(48).toString('base64url')}
Object.assign(process.env,fake)
const config=accountPreviewConfig(fake),ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()]))
const use=async(id,worldId)=>{
 const nonce=randomUUID(),s=await call('session',[ids[id],worldId,nonce]),l=await call('lease',[nonce,'claim'])
 assert(l.ok)
 const m={accountId:ids[id],worldId,role:l.seat,nonce,expires:Date.parse(s.expires),generation:l.generation}
 return {m,header:'Bearer '+issueAccountPreview(config,m)}
}
let calls=0
// Catch asynchronous SQL errors before constructing HTTP success.
globalThis.fetch=async(url,init)=>{
 assert.equal(init.headers.apikey,fake.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY);assert.equal(init.redirect,'error')
 assert.equal(new URL(url).origin,config.origin)
 const name=new URL(url).pathname.split('island_account_').at(-1).replace('_draft',''),a=JSON.parse(init.body)
 assert(['readiness','rt_grant'].includes(name));calls++
 try{const result=await call(name,name==='readiness'?[]:[a.p_nonce,a.p_generation]);return {ok:true,json:async()=>result}}
 catch{return {ok:false,status:403,json:async()=>({code:'42501'})}}
}
const request=async(header,body={op:'account-realtime'})=>{
 const res={headers:{},setHeader(k,v){this.headers[k]=v;return this},status(n){this.code=n;return this},end(b){this.data=JSON.parse(b);return this}}
 await world({method:'POST',headers:{authorization:header},body},res)
 assert.equal(res.headers['Cache-Control'],'private, no-store')
 assert(!JSON.stringify(res.data).includes(fake.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY));assert(!JSON.stringify(res.data).includes(fake.ISLAND_ACCOUNT_REALTIME_JWT_SECRET))
 return res
}
const decode=(token)=>{
 const [h,p,s]=token.split('.');assert.equal(s,createHmac('sha256',fake.ISLAND_ACCOUNT_REALTIME_JWT_SECRET).update(h+'.'+p).digest('base64url'))
 assert.deepEqual(JSON.parse(Buffer.from(h,'base64url')),{alg:'HS256',typ:'JWT'})
 return JSON.parse(Buffer.from(p,'base64url'))
}
const authorized=async(data,topic,write)=>{
 const claims=decode(data.token)
 await q("select set_config('request.jwt.claims',$1,false),set_config('realtime.topic',$2,false)",[JSON.stringify(claims),topic])
 return under('authenticated',()=>one('select public.island_account_rt_allowed_draft($1)',[write]))
}
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select coalesce(current_setting('realtime.topic',true),'')$$;
 create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
 for(const n of ['schema.sql','lease.sql','progress.sql','realtime.sql'])await db.exec(await readFile(new URL(n,import.meta.url),'utf8'))
 const notReady=await request('Bearer '+issueAccountPreview(config,{accountId:ids.jiwon,worldId:'dkrc',role:0,nonce:randomUUID(),expires:Date.now()+100000,generation:1}))
 assert.equal(notReady.code,503);assert.equal(calls,1)
 for(const [i,[id,uuid]] of Object.entries(ids).entries())await q('insert into '+schema+'.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,$4,$5)',[uuid,id,'fixture_'+i,randomBytes(16),randomBytes(64)])
 for(const [world,w] of Object.entries(worlds))for(const [seat,id] of w.members.entries())await q('insert into '+schema+'.memberships(world_id,account_id,member_key,capacity,seat) values($1,$2,$3,$4,$5)',[world,ids[id],id,w.members.length,seat])
 await db.exec('update '+schema+'.accounts set enabled=true;update '+schema+'.memberships set enabled=true;update '+schema+'.worlds set enabled=true;')
 const sessions=[]
 for(const id of worlds.dkrc.members)sessions.push(await use(id,'dkrc'))
 sessions.push(await use('hyoseon','janghowon'))
 assert.equal((await request(sessions[0].header)).code,401) // DB gate still closed
 await db.exec('update '+schema+'.realtime_gate set enabled=true')
 delete process.env.ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN
 const beforeCalls=calls;assert.equal((await request(sessions[0].header)).code,503);assert.equal(calls,beforeCalls)
 process.env.ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN='1'
 assert.equal((await request(sessions[0].header,{op:'account-realtime',role:4})).code,400)
 assert.equal((await request('Bearer bogus')).code,401)
 for(const s of sessions)assert.equal((await request(s.header)).code,200)
 const tickets=[]
 for(const s of sessions){const r=await request(s.header);assert.equal(r.code,200);tickets.push(r.data);const c=decode(r.data.token)
  assert.equal(c.sub,s.m.accountId);assert.equal(c.island_rt_seat,s.m.role);assert.equal(c.island_rt_generation,s.m.generation)
  assert.equal(c.island_rt_world,s.m.worldId);assert.equal(c.role,'authenticated');assert(c.exp-c.iat<=20)
  assert(!JSON.stringify(r.data).includes(s.m.nonce));assert.equal(r.data.gameReady,false)}
 assert.equal(tickets[4].role,4);assert.equal(tickets[0].peers.length,5);assert.equal(tickets[5].peers.length,1)
 for(const [i,a] of tickets.entries())for(const [j,b] of tickets.entries()){
  assert.equal(await authorized(a,b.writeTopic,false),sessions[i].m.worldId===sessions[j].m.worldId)
  assert.equal(await authorized(a,b.writeTopic,true),i===j)
 }
 // A copied bearer can still act as the same account; no second seat, fresh RLS denies after release.
 assert.equal(await authorized(tickets[0],tickets[0].writeTopic,true),true)
 await call('lease',[sessions[0].m.nonce,'release'])
 assert.equal(await authorized(tickets[0],tickets[0].writeTopic,true),false)
 const next=await use('jiwon','boksul'),pending=await request(next.header);assert.equal(pending.code,409);assert(pending.data.retryAfter<=22)
 await q('update '+schema+'.realtime_grants set expires_epoch=floor(extract(epoch from clock_timestamp()))::bigint-3 where account_id=$1',[ids.jiwon])
 const changed=await request(next.header);assert.equal(changed.code,200);assert.equal(changed.data.generation,2);assert.notEqual(changed.data.writeTopic,tickets[0].writeTopic)
 assert.equal(await authorized(changed.data,tickets[4].writeTopic,false),false)
 assert.equal((await request(sessions[0].header)).code,401)
 await q('update '+schema+'.realtime_grants set expires_epoch=floor(extract(epoch from clock_timestamp()))::bigint-1 where account_id=$1',[ids.jiwon])
 assert.equal(await authorized(changed.data,changed.data.writeTopic,true),false)
 console.log('PASS API → service-only PostgreSQL grant → locally signed JWT → RLS: 36 pairs, 5 seats, other world, gate/expiry/switch, no duplicate seat (copied bearer same identity).')
}finally{await db.close()}
