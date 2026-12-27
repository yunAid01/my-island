// Local PGlite only. Requires PGLITE_MODULE=/absolute/path/to/pglite/dist/index.js
// The schema/data below are synthetic, never a hosted connection.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
if(!process.env.PGLITE_MODULE)throw Error('Supply existing local PGlite module; do not install/host anything.')
const {PGlite}=await import(process.env.PGLITE_MODULE),db=new PGlite()
const preview='ab'.repeat(32),production='cd'.repeat(32)
try{
 await db.exec('create role anon; create role authenticated;')
 for(const file of ['202612200001_island_profiles.sql','202612200002_shared_garden.sql'])await db.exec(await readFile('supabase/migrations/'+file,'utf8'))
 await db.query('insert into island_private.save_keys values ($1,sha256(convert_to($2,\'UTF8\'))),($3,sha256(convert_to($4,\'UTF8\')))',['preview',preview,'production',production])
 for(const scope of ['preview','production']){
  for(const seat of [0,1])await db.query('insert into island_private.profiles(scope,role_id,revision,state) values($1,$2,7,$3::jsonb)',[scope,seat,JSON.stringify({version:1,role:seat,owner:{miles:99},visitor:{miles:12}})])
  await db.query('insert into island_private.gardens(scope,revision,receipts,plots) values($1,9,$2::jsonb,$3::jsonb)',[scope,'[[1,2,3],[4,5,6]]',JSON.stringify(Array.from({length:4},()=>({crop:1,dug:true,watered:123})))])
 }
 const snapshot=async()=>({profiles:(await db.query('select * from island_private.profiles order by scope,role_id')).rows,gardens:(await db.query('select * from island_private.gardens order by scope')).rows})
 const before=await snapshot()
 await db.exec(await readFile(new URL('./legacy-seat-lease.sql',import.meta.url),'utf8'))
 const call=async(key,seat,session,generation,op)=> (await db.query('select public.island_legacy_seat_lease_draft($1,$2,$3,$4,$5) as v',[key,seat,session,generation,op])).rows[0].v
 const first=randomUUID(),other=randomUUID(),a=await call(preview,0,first,null,'claim');assert.ok(a.ok);assert.equal(a.generation,1)
 assert.equal((await call(preview,0,other,null,'claim')).ok,false)
 for(const seat of [1,2,3])assert.ok((await call(preview,seat,randomUUID(),null,'claim')).ok)
 await assert.rejects(call(preview,4,randomUUID(),null,'claim'));await assert.rejects(call(production,0,randomUUID(),null,'claim'))
 assert.ok((await call(preview,0,first,1,'renew')).ok);assert.ok((await call(preview,0,first,1,'release')).ok)
 assert.equal((await call(preview,0,first,1,'check')).ok,false);assert.equal((await call(preview,0,other,null,'claim')).ok,false)
 await db.exec("update island_private.legacy_seat_leases_draft set until_at=clock_timestamp()-interval '1 second' where seat=0")
 const b=await call(preview,0,other,null,'claim');assert.ok(b.ok);assert.equal(b.generation,2)
 for(const op of ['check','renew','release'])assert.equal((await call(preview,0,first,1,op)).ok,false)
 assert.deepEqual(await snapshot(),before)
 const legacy=(await db.query('select public.island_profile_v1($1,0,null,null) as v',[preview])).rows[0].v
 assert.equal(legacy.revision,7);assert.equal(legacy.state.owner.miles,99)
 await db.exec('set role anon');await assert.rejects(db.query('select * from island_private.legacy_seat_leases_draft'));await db.exec('reset role')
 console.log('PASS local SQL: role 0–3 claims, preview only, duplicate denial, expiry/generation fencing, RLS, preserved old profile sentinel')
}finally{await db.close()}
