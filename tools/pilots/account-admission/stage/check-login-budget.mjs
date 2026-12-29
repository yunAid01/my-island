import assert from 'node:assert/strict'

// This helper receives only the disposable in-memory database in the local proof.
// Seed inert rows, with no usable password material and no memberships.
export async function checkLoginBudget(db){
 const scalar=async(sql,args)=>Object.values((await db.query(sql,args)).rows[0])[0]
 assert.equal(await scalar("select version() like '%PGlite%'"),true)
 const call='public.island_account_login_attempt_draft($1,encode(sha256(convert_to($2,\'UTF8\')),\'hex\'))'
 const attempt=async(i,client,allowed=true)=>{
  const result=await scalar(`select case when r->'allowed'='true'::jsonb then
   case when r->>'accountId' is null and r->>'salt' is null and r->>'hash' is null then 'unknown'
   when r->>'accountId' is not null and r->>'salt' is not null and r->>'hash' is not null then 'known' end
   when r->'allowed'='false'::jsonb and (r->>'retryAfter')::int between 1 and 300
    and (r-'retryAfter'-'allowed')='{}'::jsonb then 'limited' end from (select ${call} r) v`,['probe_'+i,String(client)])
  assert.equal(result,!allowed?'limited':i>9?'unknown':'known')
 }
 const count=()=>scalar('select attempts from island_account_draft.login_gate where singleton')
 const runAs=async role=>{
  await db.exec('set role '+role)
  assert.equal(await scalar('select current_user'),role)
 }
 const denied=async(sql,params)=>assert.rejects(db.query(sql,params),e=>e.code==='42501')
 const expire=async()=>{
  await db.exec("reset role; update island_account_draft.login_gate set until_at=clock_timestamp()-interval '1 second' where singleton")
  await runAs('service_role')
 }
 for(const role of ['anon','authenticated']){
  await runAs(role)
  await denied('select '+call,['probe_1','test'])
  await db.exec('reset role')
 }
 await db.exec(`insert into island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash,enabled)
   select gen_random_uuid(),member_key,'probe_'||row_number() over(order by member_key),
    decode(repeat('00',16),'hex'),decode(repeat('00',64),'hex'),true from island_account_draft.roster_accounts;
   insert into island_account_draft.login_buckets values('account','unknown',5),('client',repeat('f',64),20);`)
 await runAs('service_role')
 await denied('select count(*) from island_account_draft.login_buckets')
 await denied('select count(*) from island_account_draft.accounts')
 const start=await scalar('select clock_timestamp()')
 await attempt(1,1)
 await db.exec('reset role')
 const until=await scalar('select until_at from island_account_draft.login_gate where singleton')
 const end=await scalar('select clock_timestamp()')
 assert.ok(until-start>=300000&&until-end<=300000)
 assert.equal(await scalar('select count(*)::int from island_account_draft.login_buckets'),2)
 assert.ok(await scalar("select bool_and(attempts=1 and subject not in ('unknown',repeat('f',64))) from island_account_draft.login_buckets"))
 await runAs('service_role')
 for(let j=2;j<=5;j++)await attempt(1,j)
 await attempt(1,6,false)
 await db.exec('reset role')
 assert.equal(await count(),5)
 assert.deepEqual(await scalar('select until_at from island_account_draft.login_gate where singleton'),until)
 await expire()
 for(let i=1;i<=4;i++)for(let j=0;j<5;j++)await attempt(i,1)
 await attempt(5,1,false)
 await db.exec('reset role')
 assert.equal(await count(),20)
 assert.equal(await scalar("select count(*)::int from island_account_draft.login_buckets where kind='client' and attempts=20"),1)
 await expire()
 for(let i=10;i<15;i++)await attempt(i,i)
 await attempt(15,15,false)
 await db.exec('reset role')
 assert.ok(await scalar("select bool_and(case when kind='account' then subject='unknown' else subject ~ '^[0-9a-f]{64}$' end) from island_account_draft.login_buckets"))
 // Nine real slots cannot consume 120 distinct account attempts. Exercise the
 // global boundary by placing this disposable counter just below the ceiling.
 await db.exec('update island_account_draft.login_gate set attempts=119 where singleton')
 await runAs('service_role')
 await attempt(2,21)
 await attempt(3,22,false)
 await db.exec('reset role')
 assert.equal(await count(),120)
 await expire()
 await attempt(3,22)
 await db.exec('reset role')
 assert.equal(await count(),1)
 assert.equal(await scalar('select count(*)::int from island_account_draft.login_buckets'),2)
 assert.equal(await scalar('select count(*)::int from island_account_draft.sessions'),0)
 console.log('PASS service_role expiry and renewal, 300s fixed window, account 5, client 20, global 120, unknown privacy, anon/authenticated and table access denied')
}
