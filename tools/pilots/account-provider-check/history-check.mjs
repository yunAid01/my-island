// The only caller passes its disposable in-memory database and substitutes its fingerprint.
import assert from 'node:assert/strict'
import {history} from './history.mjs'

export async function checkHistory(db,localize){
 const scalar=async s=>Object.values((await db.query(s)).rows[0])[0]
 const ledger='island_account_draft.quota_guard'
 const row=()=>scalar('select to_jsonb(q) from '+ledger+' q')
 const shift=s=>s.replaceAll('2026-12-28','2001-12-28').replaceAll('2027-01-18','2002-01-18')
 const here=s=>shift(localize(s))
 const apply=s=>db.exec(here(s).replace(/ROLLBACK;\s*$/,'COMMIT;'))
 const deny=async s=>{
  await assert.rejects(db.exec(s),e=>e.code==='P0001'&&e.message.startsWith('STOP '))
  await db.exec('rollback')
 }
 const {archive,archived,restore}=history
 for(const sql of Object.values(history)){
  assert.match(sql,/ROLLBACK;\s*$/)
  assert.doesNotMatch(sql,/\b(COMMIT|DROP|DELETE FROM|TRUNCATE |CASCADE|GRANT)\b|enabled\s*=\s*true|fixture_/i)
 }
 const empty=await row()
 await deny(here(archive))
 await db.exec(shift(`update ${ledger} set mode='verified-preview',end_at='2026-12-28 15:33:02Z',
  provider_observed_at='2026-12-28 15:27:17Z',provider_reset_at='2027-01-18 10:00:00Z',provider_remaining=200000,
  read_limit=5,grant_limit=3,move_limit=6,message_limit=29,auth_limit=14,
  reads=4,grants=3,moves=5,messages=24,auth_checks=14 where singleton`))
 const original=await row()
 await deny(shift(archive))
 const tamper=(sql,change)=>deny(here(sql).replace('BEGIN;','BEGIN;'+change+';'))
 for(const change of ['messages=23','reads=5','enabled=true','mode=\'closed\'','provider_remaining=1',
  "end_at=end_at+interval '1 minute'","provider_observed_at=end_at+interval '1 minute'",'auth_limit=15']){
  await tamper(archive,'update '+ledger+' set '+change+' where singleton')
 }
 await tamper(archive,'insert into auth.users values(gen_random_uuid())')
 await tamper(archive,'update island_account_draft.server_hint_gate set enabled=true where singleton')
 await tamper(archive,'alter function public.island_account_scene_access_draft(uuid) security invoker')
 await db.exec(here(archive))
 assert.deepEqual(await row(),original)
 await deny(here(archived))
 await apply(archive)
 assert.deepEqual(await row(),empty)
 await db.exec(here(archived))
 const saved='select prior from island_probe_history.first_window'
 assert.deepEqual(await scalar(saved),original)
 for(const role of ['anon','authenticated','service_role']){
  await db.exec('set role '+role)
  await assert.rejects(db.query(saved),e=>e.code==='42501')
  await db.exec('reset role')
 }
 await deny(here(archive))
 await tamper(restore,'update '+ledger+' set reads=1 where singleton')
 await tamper(restore,'update '+ledger+' set end_at=now() where singleton')
 await db.exec(here(restore))
 assert.deepEqual(await row(),empty)
 await apply(restore)
 assert.deepEqual(await row(),original)
 assert.deepEqual(await scalar(saved),original)
 await deny(here(archive))
 await deny(here(restore))
 console.log('PASS ledger retention, private ACL, isolated dry runs, one-time guard, exact restore and spent-window rejection')
}
