import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {makeFixture,fingerprint,stageOrigin} from './fixture.mjs'
import {smoke} from './smoke.mjs'
import {accountPreview} from '../../../../server/account-preview.js'
import {accountPreviewConfig,AccountRpcError} from '../../../../server/account-preview-rpc.js'
import {verifyAccountPreview} from '../../../../server/account-preview-token.js'
import {accountProfileHandler} from '../../../../server/account-profile-http.js'
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const db=await PGlite.create(),q=(sql,p)=>db.query(sql,p)
const one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const names={readiness:[],login_attempt:['p_login','p_client_hash'],session:['p_account','p_world','p_nonce'],lease:['p_nonce','p_operation'],
 read:['p_nonce'],commit:['p_nonce','p_operation','p_asset_rev','p_assets','p_estate_rev','p_estate','p_world_rev','p_world']}
const rpc=async(name,args)=>{
 const keys=names[name];assert.ok(keys)
 try{return await one('select public.island_account_'+name+'_draft('+keys.map((_,i)=>'$'+(i+1)).join(',')+')',keys.map(k=>args[k]))}
 catch(e){throw new AccountRpcError(e.code==='42501'?'denied':'unavailable')}
}
const config=accountPreviewConfig({VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
 ISLAND_ACCOUNT_PREVIEW_URL:stageOrigin,ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),
 ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('hex')})
const adapter=accountPreview(config,rpc),handler=accountProfileHandler({config:()=>config,verify:verifyAccountPreview,rpc:()=>rpc,env:()=>({VERCEL_ENV:'preview'})})
async function request(path,body,token){
 if(path==='/api/world')return !body?{status:200,data:{accounts:await adapter.status()}}:body.op==='account-login'?adapter.login(body,'203.0.113.8'):adapter.session(body,'Bearer '+token)
 const r={statusCode:0,data:undefined,status(n){this.statusCode=n;return this},end(v){this.data=v?JSON.parse(v):undefined}}
 await handler({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},r)
 return {status:r.statusCode,data:r.data}
}
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;create schema storage;create schema island_private;
 create table auth.users(id uuid);create table storage.buckets(id text);
 create table island_private.save_keys(id uuid);create table island_private.profiles(id uuid);
 create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select ''::text$$;
 create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
 for(const n of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await readFile(new URL('../postgres/'+n+'.sql',import.meta.url),'utf8'))
 const local=await one("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()")
 const f=makeFixture(),localOnly=s=>s.replaceAll(fingerprint,local)
 const fail=async(sql,pattern)=>{await assert.rejects(db.exec(sql),pattern);await db.exec('rollback;')}
 await fail(f.seed,/STOP staging fingerprint/)
 await db.exec(localOnly(f.seed));assert.equal(await adapter.status(),null)
 await fail(localOnly(f.seed),/STOP not pristine/)
 await db.exec(localOnly(f.enable))
 const result=await smoke(f.manifest,request,()=>rpc('readiness',{}))
 await db.exec(localOnly(f.cleanup))
 assert.equal(await adapter.status(),null)
 assert.equal(await one('select count(*)::int from island_account_draft.accounts'),0)
 assert.equal(await one('select count(*)::int from island_account_draft.personal_progress'),0)
 assert.equal(await one('select count(*)::int from island_private.profiles'),0)
 console.log(result+'; exact staged SQL fingerprint refusal, closed seed, explicit enable, synthetic cleanup. Local PGlite/server only.')
}finally{await db.close()}
