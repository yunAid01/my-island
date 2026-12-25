import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
// Optional free local PostgreSQL WASM, isolated from deploy dependencies:
// npm install --prefix .local-only/db-pilot @electric-sql/pglite@0.6.4 --ignore-scripts --no-audit --no-fund
const {PGlite}=await import('../.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js')
const db=await PGlite.create()
const key='a'.repeat(64),other='b'.repeat(64),gang='gang-park-park-min',hye='hyoseon-hyerin'
const id=i=>'11111111-1111-4111-8111-'+String(i).padStart(12,'0')
const query=async(sql,args=[])=>db.query(sql,args)
const one=async(sql,args)=>Object.values((await query(sql,args)).rows[0])[0]
const lease=(world,player,session,op,k=key)=>one('select public.island_world_lease_v1($1,$2,$3,$4,$5)',[k,world,player,session,op])
const row=(world,player,session,slot,rev=null,state=null,k=key)=>one('select public.island_world_profile_v1($1,$2,$3,$4,$5,$6,$7)',[k,world,player,session,slot,rev,state])
try{
 await db.exec(`create role anon; create role authenticated;
 create schema auth; create schema realtime;
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 create table realtime.messages(extension text);
 alter table realtime.messages enable row level security;
 grant usage on schema realtime to authenticated;
 grant select,insert on realtime.messages to authenticated;`)
 for(const filename of ['202612200001_island_profiles.sql','202612200002_shared_garden.sql','202612250003_world_isolation.sql','202612250004_world_realtime.sql'])
  await db.exec(await readFile('supabase/migrations/'+filename,'utf8'))
 await query("insert into island_private.save_keys values ('preview',sha256(convert_to($1,'UTF8'))),('production',sha256(convert_to($2,'UTF8')))",[key,other])
 assert.equal((await lease(gang,0,id(1),'claim')).ok,true)
 assert.equal((await lease(gang,0,id(9),'claim')).ok,false)
 assert.equal((await lease(hye,0,id(1),'claim')).ok,true)
 for(let i=1;i<4;i++)assert.equal((await lease(gang,i,id(i+1),'claim')).ok,true)
 for(let i=1;i<3;i++)assert.equal((await lease(hye,i,id(i+5),'claim')).ok,true)
 await assert.rejects(lease(gang,4,id(8),'claim'))
 await assert.rejects(lease(hye,3,id(8),'claim'))
 await assert.rejects(lease('kkuik',0,id(8),'claim'))
 const old=await one('select public.island_profile_v1($1,0,0,$2)',[key,{version:1,role:0,tag:'legacy'}])
 assert.equal(old.revision,1)
 assert.equal((await lease(gang,0,id(1),'claim',other)).ok,true)
 assert.deepEqual(await row(gang,0,id(1),0,0,{version:1,role:0,tag:'gang'}),{revision:1})
 assert.deepEqual(await row(gang,0,id(1),0,0,{version:1,role:0,tag:'stale'}),{conflict:true})
 assert.deepEqual(await row(hye,0,id(1),0),{revision:0,state:null})
 assert.deepEqual(await row(gang,0,id(1),0,null,null,other),{revision:0,state:null})
 assert.equal((await one('select public.island_profile_v1($1,0,null,null)',[key])).state.tag,'legacy')
 await assert.rejects(row(gang,0,id(9),0))
 await query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({world_env:'preview',world_id:gang,world_seat:0,sub:id(1)})])
 await query("select set_config('realtime.topic',$1,false)",['island-world:preview:'+gang])
 await db.exec("insert into realtime.messages values('broadcast'); set role authenticated")
 assert.equal((await query('select count(*)::int as n from realtime.messages')).rows[0].n,1)
 await db.exec("insert into realtime.messages values('broadcast')")
 await query("select set_config('realtime.topic',$1,false)",['island-world:preview:'+hye])
 assert.equal((await query('select count(*)::int as n from realtime.messages')).rows[0].n,0)
 await assert.rejects(db.exec("insert into realtime.messages values('broadcast')"))
 await db.exec('reset role')
 await lease(gang,0,id(1),'release')
 assert.equal((await lease(gang,0,id(9),'claim')).ok,false)
 assert.equal((await lease(gang,0,id(1),'renew')).ok,false)
 await assert.rejects(row(gang,0,id(1),0))
 await db.exec("update island_private.world_leases set until_at=now()-interval '1 second' where world='gang-park-park-min' and scope='preview' and seat=0")
 assert.equal((await lease(gang,0,id(9),'claim')).ok,true)
 assert.equal((await row(gang,0,id(9),0)).state.tag,'gang')
 console.log('PASS real local PostgreSQL WASM: additive migrations, 7 new seat leases, capacity, duplicate/expiry, independent profile revisions, old save untouched, RLS cross-topic read/write denied. Auth/Realtime functions stubbed; hosted Supabase not tested.')
}finally{await db.close()}