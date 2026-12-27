import {digest} from './partition.mjs'
import {local,fingerprint,rows,one,sourceTables,targetTables,sourceSnapshot,prepare,encrypt,decrypt} from './transfer-contract.mjs'
const target='island_account_draft',archive='island_sidecar_proof'
const owners=['jiwon','yejin','hyoseon','hyerin']
const planDigest=b=>digest({source:b.source,target:b.target,pins:b.pins,mapping:b.mapping})
// Source-only lock/fence commits before encrypted export leaves this function.
// An interrupted destination never silently reopens original writes.
export async function localFenceExport(db,mapping,pins,targetFingerprint,key){
 local(db);const source=await fingerprint(db)
 if(source===targetFingerprint||! /^[0-9a-f]{64}$/.test(targetFingerprint))throw Error('Distinct destination required')
 await db.exec('begin')
 try{
  await db.exec('lock table '+sourceTables.map(t=>'island_private.'+t).join(',')+' in access exclusive mode')
  for(const t of sourceTables.slice(2))if(await one(db,"select exists(select from island_private."+t+" where scope='production')"))throw Error('Unarchived alternate source')
  const gate=(await rows(db,'select fenced,plan_digest from island_cutover_proof.gate where singleton for update'))[0]
  const raw=await sourceSnapshot(db),bundle={version:1,source,target:targetFingerprint,pins,mapping,raw}
  prepare(raw,mapping,pins)
  const pin=planDigest(bundle)
  if(!gate||gate.fenced&&gate.plan_digest!==pin)throw Error('Source fence differs')
  if(!gate.fenced)await db.query('update island_cutover_proof.gate set fenced=true,plan_digest=$1 where singleton',[pin])
  const envelope=encrypt({...bundle,fence:pin},key)
  await db.exec('commit');return envelope
 }catch(error){await db.exec('rollback');throw error}
}
async function requireClosed(db,mapping){
 for(const t of ['accounts','memberships','worlds'])if(await one(db,'select exists(select from '+target+'.'+t+' where enabled)'))throw Error('Destination enabled')
 for(const t of ['sessions','leases','realtime_grants','receipts'])if(await one(db,'select exists(select from '+target+'.'+t+')'))throw Error('Destination has live records')
 if(await one(db,'select enabled from '+target+'.realtime_gate where singleton')!==false)throw Error('Realtime enabled')
 if(await one(db,"select exists(select from "+target+".world_state where revision<>0 or state<>'{}'::jsonb)"))throw Error('Destination world changed')
 for(const [role,m] of mapping.entries()){
  const n=await one(db,'select count(*)::int from '+target+'.memberships m join '+target+'.accounts a using(account_id,member_key) where m.world_id=$1 and m.seat=$2 and m.account_id=$3 and m.member_key=$4',['janghowon',role,m.accountId,owners[role]])
  if(n!==1)throw Error('Canonical membership mismatch')
 }
}
export async function localClosedImport(db,envelope,key){
 local(db);const b=decrypt(envelope,key,await fingerprint(db))
 if(b.source===b.target||b.fence!==planDigest(b))throw Error('Invalid source fence pin')
 const {plan,partitions}=prepare(b.raw,b.mapping,b.pins),meta={source_digest:digest(b.raw),mapping_digest:digest(b.mapping),plan_digest:digest(plan),integrity:plan.integrity}
 const readback=async()=>{
  const mail=await rows(db,'select world_id as "worldId",kind,letter_id as id,sender as "from",recipient as "to",body as text,sent_at as time,style from '+target+'.mail_history order by kind,letter_id')
  const sorted=v=>v.sort((a,b)=>(a.kind+a.id).localeCompare(b.kind+b.id,'en'))
  const expected=sorted(plan.mail.map(m=>({...m,style:m.style??null})))
  if(digest(sorted(mail.map(m=>({...m,time:Number(m.time)}))))!==digest(expected))throw Error('Destination mail history differs')
  const transfer=(await rows(db,'select source_cluster,target_cluster,fence_digest from '+archive+'.transfer_receipt where singleton'))[0]
  if(transfer?.source_cluster!==b.source||transfer.target_cluster!==b.target||transfer.fence_digest!==b.fence)throw Error('Destination transfer identity differs')
  const a=(await rows(db,'select source_snapshot,account_mapping,sidecar_plan from '+archive+'.archive where singleton'))[0]
  const r=(await rows(db,'select source_digest,mapping_digest,plan_digest,integrity from '+archive+'.receipt where singleton'))[0]
  if(!a||!r||digest(r)!==digest(meta)||digest(a.source_snapshot)!==meta.source_digest||
    digest(a.account_mapping)!==meta.mapping_digest||digest(a.sidecar_plan)!==meta.plan_digest)throw Error('Destination archived bytes differ')
  for(const p of partitions){
   const assets=(await rows(db,'select revision,state from '+target+'.personal_progress where account_id=$1',[p.accountId]))[0]
   const estate=(await rows(db,"select revision,state from "+target+".estates where world_id='janghowon' and account_id=$1",[p.accountId]))[0]
   if(Number(assets?.revision)!==p.revision||Number(estate?.revision)!==p.revision||digest(assets.state)!==digest(p.assets)||digest(estate.state)!==digest(p.estate))
    throw Error('Destination profile readback differs')
  }
  for(const t of ['personal_progress','estates'])if(await one(db,'select count(*)::int from '+target+'.'+t)!==4)throw Error('Destination unexpected records')
 }
 await db.exec('begin')
 try{
  await db.exec('lock table '+[...targetTables,'mail_history'].map(t=>target+'.'+t).join(',')+' in access exclusive mode')
  await db.exec('lock table '+archive+'.archive,'+archive+'.receipt,'+archive+'.transfer_receipt in access exclusive mode')
  await requireClosed(db,b.mapping)
  const existing=await one(db,'select exists(select from '+archive+'.receipt)')
  if(!existing){
   for(const t of [target+'.personal_progress',target+'.estates',target+'.mail_history',archive+'.archive',archive+'.transfer_receipt'])
    if(await one(db,'select exists(select from '+t+')'))throw Error('Destination not empty')
   await db.query('insert into '+archive+'.archive values(true,$1,$2,$3)',[b.raw,JSON.stringify(b.mapping),plan])
   for(const p of partitions){
    await db.query('insert into '+target+'.personal_progress values($1,$2,$3)',[p.accountId,p.revision,p.assets])
    await db.query("insert into "+target+".estates values('janghowon',$1,$2,$3)",[p.accountId,p.revision,p.estate])
   }
   for(const m of plan.mail)await db.query('insert into '+target+'.mail_history values($1,$2,$3,$4,$5,$6,$7,$8)',[m.worldId,m.kind,m.id,m.from,m.to,m.text,m.time,m.style??null])
   await db.query('insert into '+archive+'.transfer_receipt values(true,$1,$2,$3)',[b.source,b.target,b.fence])
   await db.query('insert into '+archive+'.receipt values(true,$1,$2,$3,$4)',[meta.source_digest,meta.mapping_digest,meta.plan_digest,meta.integrity])
  }
  await readback()
  await db.exec('commit')
  return {activationReady:false,replay:existing,profiles:4,sourceDigest:meta.source_digest,planDigest:meta.plan_digest,mailCount:plan.mail.length,ledgerCount:plan.ledgers.length}
 }catch(error){await db.exec('rollback');throw error}
}
