// Offline compiler. No connection string, caller-supplied identity, schema DDL or activation switch.
import {createHash} from 'node:crypto'
import {existsSync,readFileSync} from 'node:fs'
import {mkdir,realpath,writeFile} from 'node:fs/promises'
import {dirname,resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fingerprint,stageRef,syntheticRows} from '../fixture.mjs'
import {accountWireSlot,initialAccountProfile,joinAccountProfile,splitAccountProfile} from '../../../../../server/account-profile-fields.js'

const fragment=name=>readFileSync(new URL(name+'.sql',import.meta.url),'utf8').replaceAll('\r\n','\n')
const literal=v=>"'"+JSON.stringify(v).replaceAll("'","''")+"'::jsonb"
const tables=['accounts','memberships','personal_progress','estates','sessions','leases','receipts','realtime_grants','login_buckets']
const report=[
 ...tables.map(t=>[t==='personal_progress'?'assets':t,'count(*)',t]),
 ...['dkrc','janghowon','healing','boksul'].map(w=>[w,'count(*)',"estates WHERE world_id='"+w+"'"]),
 ['world_states','count(*)','world_state'],['attempts','attempts','login_gate WHERE singleton'],
 ['revoked','count(*)','sessions WHERE revoked'],['account_buckets','count(*)',"login_buckets WHERE kind='account'"],
 ['client_buckets','count(*)',"login_buckets WHERE kind='client'"],
 ['enabled_worlds','count(*)','worlds WHERE enabled'],['enabled_accounts','count(*)','accounts WHERE enabled'],
 ['enabled_memberships','count(*)','memberships WHERE enabled'],['realtime','enabled','realtime_gate WHERE singleton']
].map(([k,v,t])=>"'"+k+"',(SELECT "+v+" FROM island_account_draft."+t+")").join(',\n ')
const toggle=enabled=>`
 UPDATE island_account_draft.accounts SET enabled=${enabled} WHERE account_id=ANY(ids);
 UPDATE island_account_draft.memberships SET enabled=${enabled} WHERE account_id=ANY(ids);
 UPDATE island_account_draft.worlds SET enabled=${enabled} WHERE world_id IN ('dkrc','janghowon','healing','boksul');`
const seed=people=>`
 INSERT INTO island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash)
 SELECT id,member,login,decode(salt,'hex'),decode(hash,'hex')
 FROM jsonb_to_recordset(${literal(people.map(({id,member,login,salt,hash})=>({id,member,login,salt,hash})))})
 AS x(id uuid,member text,login text,salt text,hash text);
 INSERT INTO island_account_draft.personal_progress SELECT id,1,starter FROM unnest(ids) id;
 INSERT INTO island_account_draft.memberships(world_id,account_id,member_key,capacity,seat)
 SELECT world,id,member,capacity,seat FROM jsonb_to_recordset(seats)
 AS x(world text,id uuid,member text,capacity smallint,seat smallint);
 INSERT INTO island_account_draft.estates
 SELECT world_id,account_id,1,homes->(seat%2) FROM island_account_draft.memberships WHERE account_id=ANY(ids);`
const cleanup=`
 IF spent>0 AND deadline>clock_timestamp() THEN RAISE EXCEPTION 'STOP wait for expiry'; END IF;
 IF extended THEN
   DELETE FROM island_account_draft.server_hint_ticket WHERE account_id=ANY(ids);
   DELETE FROM island_account_draft.movement_checkpoint WHERE account_id=ANY(ids);
 END IF;
 ${['realtime_grants','leases','sessions','estates','personal_progress','memberships','accounts'].map(t=>
  'DELETE FROM island_account_draft.'+t+' WHERE account_id=ANY(ids);').join('\n ')}
 IF spent>0 THEN
   DELETE FROM island_account_draft.login_buckets
     WHERE (kind='account' AND subject=ANY(ids::text[])) OR (kind='client' AND subject ~ '^[0-9a-f]{64}$');
   UPDATE island_account_draft.login_gate SET attempts=0,until_at='-infinity'
     WHERE singleton AND attempts=spent AND until_at<=clock_timestamp();
 END IF;`

export function estateFixture(){
 if(process.env.VERCEL_ENV)throw Error('Offline operator only')
 const {manifest,people,seats}=syntheticRows()
 const identities=people.map(({id,login,member,salt,hash})=>({id,login,member,
  check_hash:createHash('sha256').update(salt+hash,'hex').digest('hex')}))
 const starter=people[0].assets
 const homes=[0,1].map(i=>splitAccountProfile(initialAccountProfile(i),i).estate)
 for(const s of seats){
  const slot=accountWireSlot(s.seat),p=people.find(a=>a.id===s.id)
  if(JSON.stringify(p.assets)!==JSON.stringify(starter)||!joinAccountProfile(p.assets,homes[slot],slot))throw Error('Invalid starter')
 }
 const files={}
 const operations={empty:['empty'],seed:['empty','seeded',seed(people)],seeded:['seeded'],
  enable:['seeded','ready',toggle(true)],ready:['ready'],released:['released'],
  close:['running','frozen',toggle(false)],closed:['closed'],cleanup:['closed','empty',cleanup]}
 for(const [name,[from,to,mutation]] of Object.entries(operations)){
  files[name]=`-- ${stageRef} only. ${name}. Private. Full transaction, dry run by default.
BEGIN;
SET LOCAL search_path=pg_catalog;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='20s';
DO $fixture$
DECLARE
 people constant jsonb := ${literal(identities)};
 seats constant jsonb := ${literal(seats)};
 starter constant jsonb := ${literal(starter)};
 homes constant jsonb := ${literal(homes)};
 ids uuid[] := ARRAY(SELECT (v->>'id')::uuid FROM jsonb_array_elements(people) v);
 phase text := '${from}';
 extended boolean;
 preparing constant boolean := ${['seed','seeded','enable','ready'].includes(name)};
 rel regclass;
 dirty boolean;
 spent integer;
 deadline timestamptz;
 populated boolean;
 opened boolean;
 settled boolean;
BEGIN
 IF current_database()<>'postgres' OR current_user<>'postgres' THEN RAISE EXCEPTION 'STOP operator'; END IF;
 IF (SELECT encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') FROM pg_control_system())
   IS DISTINCT FROM '${fingerprint}' THEN RAISE EXCEPTION 'STOP staging fingerprint'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('island-empty-staging-bootstrap-v1'));
 ${fragment('guard')}
 FOR pass IN 1..${mutation?2:1} LOOP
 ${fragment('state')}
 ${mutation?`EXIT WHEN pass=2;
 ${mutation}
 phase:='${to}';`:''}
 END LOOP;
EXCEPTION WHEN OTHERS THEN
 IF SQLSTATE='P0001' AND SQLERRM ~ '^STOP [A-Za-z ]{1,32}$' THEN RAISE; END IF;
 RAISE EXCEPTION 'STOP transaction';
END
$fixture$;
SELECT jsonb_build_object(
 ${report},
 'preview_keys',(SELECT count(*) FROM island_private.save_keys WHERE scope='preview'),
 'game_ready',public.island_account_readiness_draft()->'gameReady',
 'mediated_installed',to_regclass('island_account_draft.server_hint_gate') IS NOT NULL
) AS summary;
ROLLBACK;
`
 }
 return {manifest,files}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const dir=process.argv[2]
  if(!dir||process.argv.length!==3||dir.startsWith('\\\\')||dir.startsWith('//'))throw Error()
  const parent=await realpath(dirname(resolve(dir)))
  for(let p=parent;p!==dirname(p);p=dirname(p)){
   if(existsSync(join(p,'.git'))||/(^|[\\/])OneDrive(?:$|[\\/ ]|-)/i.test(p))throw Error()
  }
  const {manifest,files}=estateFixture()
  await mkdir(dir,{mode:0o700})
  for(const [name,sql] of Object.entries(files))await writeFile(join(dir,name+'.sql'),sql,{flag:'wx',mode:0o600})
  await writeFile(join(dir,'manifest.json'),JSON.stringify(manifest),{flag:'wx',mode:0o600})
  console.log('Generated private offline rehearsal. All SQL ends in ROLLBACK.')
 }catch{console.error('STOP use a new private directory on an offline operator host. Discard any incomplete set.');process.exitCode=1}
}
