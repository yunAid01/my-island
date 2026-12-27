// Local-only trusted transaction. No HTTP, network, credentials, or migration
// route. The test uses PGlite; ordinary PostgreSQL installation not supported.
import {digest,partitionLegacy} from './partition.mjs'
const schema='island_account_draft'
const sourceTables=['profiles','gardens','world_profiles','world_leases','common_free_fields','common_fixed_gardens']
const targetTables=['accounts','memberships','worlds','personal_progress','estates','world_state','receipts','sessions','leases','realtime_grants','realtime_gate']
const owners=['jiwon','yejin','hyoseon','hyerin']
// Caller supplies exactly the original snapshot's physical+logical revisions
// and individually verified UUID mapping, not a first-seen automatic mapping.
export async function localLegacyCutover(db,mapping,sourceDigests){
 if(typeof db?.exec!=='function'||typeof db?.query!=='function'||typeof db.dumpDataDir!=='function'||typeof db.execProtocol!=='function'||process.env.VERCEL_ENV==='production')
  throw Error('Local PGlite synthetic proof required')
 const q=(sql,p=[])=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
 const expectEmpty=async(t,where='')=>{if(await one('select exists(select from '+t+where+')'))throw Error('Target or legacy sidecar not empty')}
 await db.exec('begin')
 try{
  // Lock the old writer tables FIRST to avoid holding gate lock while a
  // writer already holds its table lock. Every old transaction finishes before
  // the pinned snapshot is reread, or waits until the committed fence rejects it.
  await db.exec('lock table '+sourceTables.map(t=>'island_private.'+t).join(',')+' in access exclusive mode')
  await db.exec('lock table '+targetTables.map(t=>schema+'.'+t).join(',')+' in access exclusive mode')
  const gate=(await q('select fenced,plan_digest from island_cutover_proof.gate where singleton for update')).rows[0]
  if(!gate)throw Error('Missing fence gate')
  const physical=(await q("select role_id,revision,state from island_private.profiles where scope='production' order by role_id")).rows
  if(physical.length!==2||physical.some((r,i)=>r.role_id!==i||!Number.isSafeInteger(Number(r.revision))))throw Error('Both pinned physical rows required')
  const rows=physical.map(r=>({revision:Number(r.revision),state:r.state}))
  const partitions=partitionLegacy(rows,mapping,sourceDigests)
  const planDigest=digest({sourceDigests,mapping})
  // Any sidecar truth is a blocker, not discarded or copied as an empty row.
  for(const table of sourceTables.slice(1))await expectEmpty('island_private.'+table," where scope='production'")
  for(const table of ['accounts','memberships','worlds'])await expectEmpty(schema+'.'+table,' where enabled')
  for(const table of ['sessions','leases','realtime_grants','receipts'])await expectEmpty(schema+'.'+table)
  if(await one('select enabled from '+schema+'.realtime_gate where singleton')!==false)throw Error('Realtime must remain disabled')
  await expectEmpty(schema+'.world_state'," where revision<>0 or state<>'{}'::jsonb")
  for(const p of partitions){
   const matched=await one('select count(*)::int from '+schema+'.memberships m join '+schema+'.accounts a using(account_id,member_key) where m.world_id=$1 and m.account_id=$2 and m.seat=$3 and m.member_key=$4',['janghowon',p.accountId,p.role,owners[p.role]])
   if(matched!==1)throw Error('Canonical membership mismatch')
  }
  const receipt=(await q('select * from island_cutover_proof.receipt where singleton')).rows[0]
  if(gate.fenced||receipt){
   if(!gate.fenced||gate.plan_digest!==planDigest||receipt?.plan_digest!==planDigest||digest(receipt.source_digests)!==digest(sourceDigests)||receipt.records!==4)
    throw Error('Existing migration receipt differs')
   // Verify exact committed target bytes, no duplicate writes or silent repair.
   for(const p of partitions){
    const a=(await q('select revision,state from '+schema+'.personal_progress where account_id=$1',[p.accountId])).rows[0]
    const e=(await q("select revision,state from "+schema+".estates where world_id='janghowon' and account_id=$1",[p.accountId])).rows[0]
    if(Number(a?.revision)!==p.revision||Number(e?.revision)!==p.revision||digest(a?.state)!==digest(p.assets)||digest(e?.state)!==digest(p.estate))
     throw Error('Migrated target differs; no replay repair')
   }
   await db.exec('commit');return {records:4,replay:true,activationReady:false}
  }
  await expectEmpty(schema+'.personal_progress')
  await expectEmpty(schema+'.estates')
  await q('update island_cutover_proof.gate set fenced=true,plan_digest=$1 where singleton',[planDigest])
  for(const p of partitions){
   await q('insert into '+schema+'.personal_progress values($1,$2,$3)',[p.accountId,p.revision,p.assets])
   await q("insert into "+schema+".estates values('janghowon',$1,$2,$3)",[p.accountId,p.revision,p.estate])
  }
  await q('insert into island_cutover_proof.receipt values(true,$1,$2,4)',[planDigest,JSON.stringify(sourceDigests)])
  await db.exec('commit');return {records:4,replay:false,activationReady:false}
 }catch(error){await db.exec('rollback');throw error}
}
