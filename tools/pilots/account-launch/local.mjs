// Disposable PGlite only. These are not hosted migrations or login-time writes.
import {isDeepStrictEqual as equal} from 'node:util'
import {launchPlan,recoverLaunch} from './plan.mjs'
import {digest} from '../account-admission/legacy-cutover/partition.mjs'
import {local,one,rows,fingerprint} from '../account-admission/legacy-cutover/transfer-contract.mjs'
import {initialAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'

const tables=['accounts','memberships','worlds','personal_progress','estates','world_state','sessions','leases','realtime_grants','receipts','realtime_gate']
const guard=ok=>{if(!ok)throw Error('Unexpected launch destination')}
async function confirmRoster(tx,people,homes){
 const a=await rows(tx,'select account_id as id,member_key as member,login_id as login from accounts')
 const m=await rows(tx,'select account_id as id,world_id as world,seat from memberships')
 const prefix=a[0]?.login.slice(0,-1)
 guard(a.length===9&&m.length===15&&/^fixture_[0-9a-f]{10}_$/.test(prefix))
 guard(people.every(({id,member},i)=>a.some(r=>r.id===id&&r.member===member&&r.login===prefix+i)))
 guard(homes.every(({world,seat,id})=>m.some(r=>r.id===id&&r.seat===seat&&r.world===world)))
}
async function pristine(tx){
 for(const table of ['sessions','leases','estates','receipts','realtime_grants','login_buckets'])
  guard(await one(tx,'select not exists(select from '+table+')'))
 guard(await one(tx,`select (select not enabled from realtime_gate where singleton)
  and (select count(*)=9 from accounts where not enabled and generation=0)
  and (select count(*)=15 from memberships where not enabled)
  and (select count(*)=4 from worlds where not enabled)
  and (select count(*)=4 from world_state where revision=0 and state='{}')
  and (select count(*)=9 from personal_progress)`))
}
export async function installLocalLaunch(db,envelope,key){
 local(db)
 const target=await fingerprint(db),input=recoverLaunch(envelope,target,key)
 const plan=launchPlan(input),{people,homes}=plan
 const receipt=digest({version:1,target,source:envelope.source,plan})
 return db.transaction(async tx=>{
  await tx.exec('set local search_path=pg_catalog,island_account_draft; lock table '+tables.join(',')+' in access exclusive mode')
  await confirmRoster(tx,people,homes)
  if(await one(tx,"select to_regclass('island_account_draft.launch_receipt') is not null")){
   guard(await one(tx,'select proof=$1 from launch_receipt where singleton',[receipt]))
   guard(await one(tx,'select (select count(*)=9 from launch_character) and (select count(*)=9 from personal_progress) and (select count(*)=15 from estates)'))
   return 'replay'
  }
  await pristine(tx)
  await tx.exec(`create table island_account_draft.launch_receipt(singleton boolean primary key check(singleton),proof text not null);
   create table island_account_draft.launch_character(account_id uuid primary key references island_account_draft.accounts(account_id),selection jsonb not null);
   alter table island_account_draft.launch_character enable row level security;
   alter table island_account_draft.launch_receipt enable row level security;
   revoke all on island_account_draft.launch_character,island_account_draft.launch_receipt from public,anon,authenticated,service_role;
   create function public.island_launch_character_local(p_nonce uuid) returns jsonb language sql security definer set search_path='' as $$
    select selection from island_account_draft.launch_character
    where account_id=(island_account_draft.active_session(p_nonce)).account_id
   $$;
   revoke all on function public.island_launch_character_local(uuid) from public,anon,authenticated;
   grant execute on function public.island_launch_character_local(uuid) to service_role;`)
  for(const {id,assets,character} of people){
   const slot=homes.find(h=>h.id===id).seat%2,starter=initialAccountProfile(slot)
   starter.wardrobe={owned:[0,1],wearing:0}
   const initial=splitAccountProfile(starter,slot).assets
   const updated=await rows(tx,'update personal_progress set state=$2::jsonb,revision=2 where account_id=$1 and revision=1 and state=$3::jsonb returning state',
    [id,JSON.stringify(assets),JSON.stringify(initial)])
   guard(equal(updated[0]?.state,assets))
   await tx.query('insert into launch_character values($1,$2::jsonb)',[id,JSON.stringify(character)])
  }
  for(const {world,id,estate} of homes)
   await tx.query('insert into estates values($1,$2,1,$3::jsonb)',[world,id,JSON.stringify(estate)])
  await tx.query('insert into launch_receipt values(true,$1)',[receipt])
  return 'installed'
 })
}
