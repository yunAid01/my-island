import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {accountMailHistory} from '../../../server/account-mail/history.mjs'
import {issueAccountPreview,verifyAccountPreview} from '../../../server/account-preview-token.js'
// Synthetic destination has been verified closed and exact import already.
// Enable only local test accounts to check access; never enable hosted data.
export async function checkMailAfterImport(db,ids){
 const one=async(sql,p)=>Object.values((await db.query(sql,p)).rows[0])[0]
 const config={mode:'preview',origin:'https://mail-fixture.invalid',signingKey:randomBytes(32).toString('hex')}
 const verify=(h,t)=>verifyAccountPreview(h,config,t)
 const rpc=async(name,args)=>{
  assert.equal(name,'mail_history')
  try{return await one('select public.island_account_mail_history_draft($1,$2)',[args.p_nonce,args.p_offset])}
  catch(e){throw Object.assign(Error('History unavailable'),{kind:e.code==='42501'?'denied':'unavailable'})}
 }
 const read=accountMailHistory({verify,rpc,env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_MAIL_HISTORY_PILOT:'1'}})
 await db.query("insert into island_account_draft.memberships(world_id,account_id,member_key,capacity,seat) values('healing',$1,'jiwon',4,0)",[ids[0]])
 await db.exec('update island_account_draft.accounts set enabled=true;update island_account_draft.memberships set enabled=true;update island_account_draft.worlds set enabled=true')
 const login=async(i,worldId)=>{
  const nonce=randomUUID(),s=await one('select public.island_account_session_draft($1,$2,$3)',[ids[i],worldId,nonce])
  const lease=await one("select public.island_account_lease_draft($1,'claim')",[nonce]);assert.equal(lease.ok,true)
  const a={accountId:ids[i],worldId,role:s.seat,generation:lease.generation,nonce,expires:Math.min(Date.parse(s.expires),Date.now()+899000)}
  return {a,h:'Bearer '+issueAccountPreview(config,a)}
 }
 const users=[]
 for(let i=0;i<4;i++)users.push(await login(i,'janghowon'))
 const views=await Promise.all(users.map(x=>read(x.h,{op:'read',offset:0})))
 assert.deepEqual(views.map(r=>r.status),[200,200,200,200])
 assert.deepEqual(views.map(r=>r.data.letters.length),[1,2,1,0])
 assert.equal(views[0].data.letters[0].kind,'couple')
 assert.equal(views[2].data.letters[0].kind,'village')
 assert.ok(!JSON.stringify(views).includes(ids[0]))
 assert.deepEqual((await read(users[1].h,{op:'read',offset:50})).data.letters,[])
 assert.equal((await read(users[1].h,{op:'read',offset:0,seat:0})).status,400)
 assert.equal((await read(users[1].h,{op:'send',offset:0})).status,400)
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role)
  await assert.rejects(one('select public.island_account_mail_history_draft($1,0)',[users[0].a.nonce]),/permission denied/)
  await db.exec('reset role')
 }
 await one("select public.island_account_lease_draft($1,'release')",[users[0].a.nonce])
 assert.equal((await read(users[0].h,{op:'read',offset:0})).status,403)
 const foreign=await login(0,'healing')
 assert.deepEqual((await read(foreign.h,{op:'read',offset:0})).data.letters,[])
 assert.equal(await one('select count(*)::int from island_account_draft.mail_history'),2)
 for(const u of [foreign,...users.slice(1)])await one("select public.island_account_lease_draft($1,'release')",[u.a.nonce])
 console.log('PASS imported historical mail: canonical senders/recipients only, fourth seat empty, other world and released access denied')
}
