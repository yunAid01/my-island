import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {accounts,worlds} from '../catalog.mjs'
import {passwordRecord} from '../credentials.mjs'
import {accountPreview} from '../../../../server/account-preview.js'
import {accountPreviewConfig,AccountRpcError} from '../../../../server/account-preview-rpc.js'
import {verifyAccountPreview} from '../../../../server/account-preview-token.js'

if(process.env.VERCEL_ENV==='production')throw Error('Local-only SQL adapter proof')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js')).href)
const dir=await mkdtemp(join(tmpdir(),'island-account-adapter-'))
let db=await PGlite.create(dir)
const schema='island_account_draft'
const config=accountPreviewConfig({VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
 ISLAND_ACCOUNT_PREVIEW_URL:'https://abcdefghijklmnopqrst.supabase.co',ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),
 ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('base64url')})
const signatures={readiness:[],login_attempt:['p_login','p_client_hash'],session:['p_account','p_world','p_nonce'],lease:['p_nonce','p_operation'],read:['p_nonce']}
const rpc=async(name,args)=>{
 const keys=signatures[name];assert.ok(keys);assert.deepEqual(Object.keys(args).sort(),keys.slice().sort())
 try{return Object.values((await db.query('select public.island_account_'+name+'_draft('+keys.map((_,i)=>'$'+(i+1)).join(',')+')',keys.map(k=>args[k]))).rows[0])[0]}
 catch(e){throw new AccountRpcError(e.code==='42501'?'denied':'unavailable')}
}
const ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()])),passwords={}
const login=(adapter,world,id,extra={})=>adapter.login({op:'account-login',worldId:world,loginId:'fixture_'+id,password:passwords[id],...extra},'203.0.113.8')
const header=r=>'Bearer '+r.data.token

try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;')
 const sql=(await Promise.all(['schema.sql','lease.sql','progress.sql','auth-rate.sql'].map(n=>readFile(new URL(n,import.meta.url),'utf8')))).join('\n')
 await db.exec('begin;'+sql+'\ncommit;')
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role)
  await assert.rejects(db.query("select public.island_account_login_attempt_draft('fixture_jiwon',$1)",['0'.repeat(64)]))
  await db.exec('reset role')
 }
 await db.exec('set role service_role')
 const adapter=accountPreview(config,rpc)
 assert.equal(await adapter.status(),null)
 await db.exec('reset role')
 for(const [id,uuid] of Object.entries(ids)){
  const pass=randomBytes(24).toString('base64url'),r=await passwordRecord(pass);passwords[id]=pass
  await db.query('insert into '+schema+'.accounts(account_id,member_key,login_id,salt,password_hash,enabled) values($1,$2,$3,$4,$5,true)',[uuid,id,'fixture_'+id,r.salt,r.hash])
 }
 for(const [world,w] of Object.entries(worlds))for(const [seat,id] of w.members.entries())
  await db.query('insert into '+schema+'.memberships(world_id,account_id,member_key,capacity,seat,enabled) values($1,$2,$3,$4,$5,true)',[world,ids[id],id,w.members.length,seat])
 await db.exec('update '+schema+'.worlds set enabled=true;set role service_role')
 const status=await adapter.status()
 assert.ok(status.available);assert.equal(status.gameReady,false)
 assert.equal(JSON.stringify(status).includes('seoyeon'),false)
 const entries={}
 for(const id of worlds.dkrc.members){
  const reply=await login(adapter,'dkrc',id)
  assert.equal(reply.status,200);assert.equal(reply.data.gameReady,false)
  const member=verifyAccountPreview(header(reply),config)
  assert.equal(member.accountId,ids[id]);assert.equal(member.role,worlds.dkrc.members.indexOf(id));entries[id]=reply
 }
 assert.equal(entries.seoyeon.data.role,4)
 assert.equal((await login(adapter,'boksul','jiwon')).status,409)
 assert.equal((await adapter.session({op:'account-release'},header(entries.jiwon))).status,200)
 const boksul=await login(adapter,'boksul','jiwon')
 assert.equal(boksul.status,200);assert.equal(boksul.data.generation,2)
 assert.equal((await adapter.session({op:'account-renew'},header(entries.jiwon))).status,401)
 assert.equal((await adapter.session({op:'account-renew'},header(boksul))).status,200)
 assert.equal((await login(adapter,'boksul','seoyeon')).status,401)
 assert.equal((await adapter.login({op:'account-login',worldId:'dkrc',loginId:'unknown-fixture',password:randomBytes(24).toString('base64url')},'203.0.113.8')).status,401)
 // Known fifth user already consumed two attempts; three more wrong passwords
 // from different sources hit the same durable account bucket.
 for(let i=0;i<3;i++)assert.equal((await adapter.login({op:'account-login',worldId:'dkrc',loginId:'fixture_seoyeon',password:'wrong-password-12345678'},'203.0.113.'+(20+i))).status,401)
 assert.equal((await login(adapter,'dkrc','seoyeon')).status,429)
 await db.close();db=await PGlite.create(dir);await db.exec('set role service_role')
 assert.equal((await login(accountPreview(config,rpc),'dkrc','seoyeon')).status,429)
 await db.exec('reset role')
 const subjects=(await db.query('select subject from '+schema+'.login_buckets')).rows.map(r=>r.subject)
 assert.ok(subjects.every(s=>s==='unknown'||/^[0-9a-f-]{36}$/.test(s)||/^[0-9a-f]{64}$/.test(s)))
 assert.ok(!subjects.some(s=>s.includes('203.0.113')||s.includes('unknown-fixture')))
 await db.exec("update "+schema+".login_gate set until_at=now()-interval '1 second';set role service_role")
 const iphash='a'.repeat(64)
 for(const id of Object.keys(accounts).slice(0,5))for(let i=0;i<4;i++)assert.equal((await rpc('login_attempt',{p_login:'fixture_'+id,p_client_hash:iphash})).allowed,true)
 assert.equal((await rpc('login_attempt',{p_login:'fixture_jinju',p_client_hash:iphash})).allowed,false)
 await db.exec('reset role')
 assert.equal((await db.query('select count(*)::int as n from '+schema+'.login_buckets')).rows[0].n,6)
 console.log('PASS actual PostgreSQL WASM + server adapter: opt-in readiness, real separate password hashes, canonical fifth seat, one account lease, transfer, stale renew denial, durable account/client limit across reopen, unknown/IP privacy. No hosted DB or game activation.')
}finally{await db.close();await rm(dir,{recursive:true,force:true})}
