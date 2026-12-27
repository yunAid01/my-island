import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {AccountRpcError} from '../../../server/account-preview-rpc.js'
export async function localServerHintFixture(db){
 const one=async(sql,args)=>Object.values((await db.query(sql,args)).rows[0])[0]
 await db.exec(await readFile(new URL('./server-mediated.sql',import.meta.url),'utf8'))
 for(const role of ['anon','authenticated','service_role']){
  assert.equal(await one("select has_table_privilege($1,'island_account_draft.server_hint_ticket','select')",[role]),false)
  for(const n of ['quota_peers','quota_hint_ticket','hint_sender','server_quota_reserve'])assert.equal(await one("select has_function_privilege($1,oid,'execute') from pg_proc where proname=$2",[role,'island_account_'+n+'_draft']),role==='service_role')
 }
 const keys={server_quota_reserve:['p_nonce','p_world','p_seat','p_generation','p_kind','p_mode'],quota_peers:['p_nonce','p_world','p_seat','p_generation','p_mode'],
  quota_hint_ticket:['p_nonce','p_world','p_seat','p_generation','p_mode','p_sequence','p_ticket'],
  hint_sender:['p_nonce','p_world','p_seat','p_generation','p_mode','p_sequence','p_serial','p_ticket']}
 return {serverHintRpc:async(name,args)=>{
  try{
   const k=keys[name];assert.ok(k);assert.deepEqual(Object.keys(args).sort(),[...k].sort())
   return await one('select public.island_account_'+name+'_draft('+k.map((key,i)=>'$'+(i+1)+(key==='p_seat'?'::smallint':'')).join(',')+')',k.map(key=>args[key]))
  }catch(e){throw new AccountRpcError(e.code==='42501'?'denied':'unavailable')}
 },serverHintGate:async enabled=>{
  assert.equal(typeof enabled,'boolean');await db.exec('reset role')
  try{await db.query('update island_account_draft.server_hint_gate set enabled=$1',[enabled])}finally{await db.exec('set role service_role')}
 }}
}
