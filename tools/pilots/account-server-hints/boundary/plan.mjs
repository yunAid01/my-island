// No URL, credentials, SQL arguments or execution path. Reuse the exact
// reviewed namespace policy, not the other DDL in the server transport draft.
import {readFileSync} from 'node:fs'
import {fingerprint,syntheticRows} from '../../account-admission/stage/fixture.mjs'
if(process.env.VERCEL_ENV)throw Error('Offline inspection only')
const load=name=>readFileSync(new URL(name,import.meta.url),'utf8').replaceAll('\r\n','\n')
const dir='../../account-admission/stage/estates/'
const create=load('../server-mediated.sql').match(/^create policy island_account_server_hint_write_guard on realtime\.messages as restrictive for insert to public\n with check\([^;]+\);$/gm)
if(create?.length!==1)throw Error('Review guard source')
const rule='island_account_server_hint_write_guard on realtime.messages'
// Only the fixed public roster enters the guard. No generated login, UUID,
// password, hash, asset or fixture material appears in a transaction.
const roster=syntheticRows().seats.map(({world,member,seat,capacity})=>({world,member,seat,capacity}))
const base=load('./boundary.sql')
 .replace('@@seats@@',()=>JSON.stringify(roster)).replace('@@cluster@@',fingerprint)
 .replace('@@guard@@',()=>load(dir+'guard.sql')).replace('@@state@@',()=>load(dir+'state.sql'))
function plan(before,after,change){
 const text=base.replace('@@before@@',String(before)).replace('@@after@@',String(after)).replace('@@change@@',()=>change)
 if(/@@|\bCOMMIT\b|fixture_/i.test(text)||!text.trimEnd().endsWith('ROLLBACK;'))throw Error('Unexpected migration')
 return "BEGIN;\nSET LOCAL search_path=pg_catalog;\nSET LOCAL lock_timeout='2s';\nSET LOCAL statement_timeout='20s';\n"+text
}
export const boundary=Object.freeze({
 install:plan(false,true,create[0]+"\n  comment on policy "+rule+" is 'island-v2-isolated-write-check-1';"),
 verify:plan(true,true,'NULL;'),
 revert:plan(true,false,'drop policy '+rule+';')
})
