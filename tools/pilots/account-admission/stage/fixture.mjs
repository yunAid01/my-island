// Operator-only generation. No network and no real accounts or secrets.
import {randomBytes,randomUUID,scryptSync} from 'node:crypto'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {initialAccountProfile,splitAccountProfile} from '../../../../server/account-profile-fields.js'
export const stageRef='mlmbhuvndgqysjeqlehm'
export const stageOrigin='https://'+stageRef+'.supabase.co'
export const fingerprint='785b1a33c28c655f1d61a729df747bd126d579e01303f380d577e02d23780601'
const worlds={dkrc:[0,1,2,3,4],janghowon:[0,1,5,6],healing:[0,1,7,8],boksul:[0,1]}
const members=['jiwon','yejin','taeyoung','beomjin','seoyeon','hyoseon','hyerin','kyungmin','jinju']
const q=s=>"'"+String(s).replaceAll("'","''")+"'"
const json=s=>q(JSON.stringify(s))+'::jsonb'
const begin=`BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
SELECT pg_advisory_xact_lock(hashtext('island-empty-staging-bootstrap-v1'));
DO $$ BEGIN
 IF current_database()<>'postgres' OR current_user<>'postgres' OR
 (select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()) IS DISTINCT FROM '${fingerprint}'
 THEN RAISE EXCEPTION 'STOP staging fingerprint'; END IF;
 IF EXISTS (SELECT FROM island_private.save_keys) OR EXISTS (SELECT FROM island_private.profiles)
 OR EXISTS (SELECT FROM auth.users) OR EXISTS (SELECT FROM storage.buckets)
 OR (SELECT enabled FROM island_account_draft.realtime_gate WHERE singleton) IS DISTINCT FROM false
 THEN RAISE EXCEPTION 'STOP non-synthetic or active transport'; END IF;
END $$;
LOCK TABLE island_account_draft.accounts,island_account_draft.memberships,island_account_draft.worlds IN ACCESS EXCLUSIVE MODE;
`
const ready=(a,m,w)=>`DO $$ BEGIN IF public.island_account_readiness_draft() IS DISTINCT FROM '${JSON.stringify({accounts:a,memberships:m,worlds:w,provisioned:a===9&&m===15&&w===4,gameReady:false})}'::jsonb THEN RAISE EXCEPTION 'STOP readiness mismatch'; END IF; END $$;\n`
const exact=(ids)=>`DO $$ BEGIN
 IF (SELECT count(*) FROM island_account_draft.accounts)<>9 OR (SELECT count(*) FROM island_account_draft.memberships)<>15
 OR EXISTS (SELECT FROM island_account_draft.accounts WHERE account_id NOT IN (${ids}))
 THEN RAISE EXCEPTION 'STOP unexpected accounts or memberships'; END IF;
END $$;\n`
// Share only the in-memory synthetic rows. The empty-key and one-key SQL
// envelopes have different preconditions and cannot be selected by a flag.
export function syntheticRows(){
 const run=randomBytes(5).toString('hex')
 const accounts=members.map((_,i)=>({id:randomUUID(),login:'fixture_'+run+'_'+i,password:randomBytes(24).toString('hex')}))
 const people=accounts.map(({id,login},i)=>{
  const salt=randomBytes(16),hash=scryptSync(accounts[i].password,salt,64,{N:16384,r:8,p:1,maxmem:32*1024*1024})
  const slot=i===1||i===3||i===6||i===8?1:0
  const profile=initialAccountProfile(slot);profile.home.miles=130;profile.wardrobe={owned:[0,1],wearing:0}
  const {assets}=splitAccountProfile(profile,slot)
  return {id,login,member:members[i],salt:salt.toString('hex'),hash:hash.toString('hex'),assets}
 })
 const seats=Object.entries(worlds).flatMap(([world,list])=>list.map((i,seat)=>({
  world,seat,id:accounts[i].id,member:members[i],capacity:list.length
 })))
 return {manifest:{stageRef,run,accounts,worlds},people,seats}
}
export function makeFixture(){
 const {manifest,people,seats}=syntheticRows(),{accounts}=manifest
 const ids=accounts.map(a=>q(a.id)).join(',')
 const cleanTables=['accounts','memberships','sessions','leases','personal_progress','estates','receipts','login_buckets','realtime_grants']
 let seed=begin+ready(0,0,0)+`DO $$ BEGIN IF ${cleanTables.map(t=>'EXISTS (SELECT FROM island_account_draft.'+t+')').join(' OR ')}
 OR (SELECT count(*) FROM island_account_draft.world_state WHERE revision=0 AND state='{}'::jsonb)<>4
 THEN RAISE EXCEPTION 'STOP not pristine'; END IF; END $$;\n`
 for(const a of people){
  seed+='INSERT INTO island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash) VALUES ('+[q(a.id),q(a.member),q(a.login),"decode("+q(a.salt)+",'hex')","decode("+q(a.hash)+",'hex')"].join(',')+');\n'
  // Seed all synthetic assets so legacy roles cannot auto-read or auto-import real state.
  seed+='INSERT INTO island_account_draft.personal_progress VALUES ('+q(a.id)+',1,'+json(a.assets)+');\n'
 }
 for(const s of seats)
  seed+='INSERT INTO island_account_draft.memberships(world_id,account_id,member_key,capacity,seat) VALUES ('+[q(s.world),q(s.id),q(s.member),s.capacity,s.seat].join(',')+');\n'
 seed+=exact(ids)+ready(0,0,0)+'COMMIT;\n'
 const enable=begin+exact(ids)+ready(0,0,0)+`UPDATE island_account_draft.accounts SET enabled=true WHERE account_id IN (${ids});
 UPDATE island_account_draft.memberships SET enabled=true WHERE account_id IN (${ids});
 UPDATE island_account_draft.worlds SET enabled=true;
 `+ready(9,15,4)+'COMMIT;\n'
 // Only this generated account UUID set. No legacy deletion or schema drop.
 const cleanup=begin+exact(ids)+`DO $$ BEGIN IF EXISTS(SELECT FROM island_account_draft.world_state WHERE revision<>0 OR state<>'{}'::jsonb)
 THEN RAISE EXCEPTION 'STOP shared world data changed; inspect without deleting'; END IF; END $$;
 UPDATE island_account_draft.worlds SET enabled=false;
 UPDATE island_account_draft.accounts SET enabled=false WHERE account_id IN (${ids});
 UPDATE island_account_draft.memberships SET enabled=false WHERE account_id IN (${ids});
 `+['realtime_grants','leases','sessions','receipts','estates','personal_progress','memberships','accounts'].map(t=>'DELETE FROM island_account_draft.'+t+' WHERE account_id IN ('+ids+');\n').join('')+
 `DELETE FROM island_account_draft.login_buckets WHERE kind='account' AND subject IN (${ids});
 `+ready(0,0,0)+'COMMIT;\n'
 return {manifest,seed,enable,cleanup}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const dir=process.argv[2]
 if(!dir||process.argv.length!==3||process.env.VERCEL_ENV==='production')throw Error('Usage: node --experimental-strip-types fixture.mjs <new private directory>')
 await mkdir(dir,{mode:0o700})
 const f=makeFixture()
 for(const [n,v] of Object.entries({ 'manifest.json':JSON.stringify(f.manifest), 'seed.sql':f.seed,'enable.sql':f.enable,'cleanup.sql':f.cleanup}))
  await writeFile(join(dir,n),v,{flag:'wx',mode:0o600})
 console.log('Synthetic fixture generated (9 accounts/15 seats); all gates remain closed until explicitly enabled. Files private.')
}
