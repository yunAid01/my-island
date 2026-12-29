import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {fingerprint,local,one} from '../account-admission/legacy-cutover/transfer-contract.mjs'
import {sealLaunch,recoverLaunch} from './plan.mjs'
import {exampleSource} from './example.mjs'
import {installLocalLaunch} from './local.mjs'

export async function prepareLaunch(db,ids,exercise=false){
 local(db)
 const key=randomBytes(32),source=exampleSource(ids),target=await fingerprint(db)
 try{
  const archive=sealLaunch(source,target,key)
  const run=()=>installLocalLaunch(db,archive,key)
  if(exercise){
   // A change to the very last wallet must roll back the previous eight writes.
   const alter=rev=>db.query('update island_account_draft.personal_progress set revision=$2 where account_id=$1',[ids[8],rev])
   await alter(2)
   await assert.rejects(run,/Unexpected launch destination/)
   assert.equal(await one(db,'select count(*)::int from island_account_draft.personal_progress where revision=1'),8)
   assert.equal(await one(db,"select to_regclass('island_account_draft.launch_receipt') is null"),true)
   await alter(1)
   const swapped=structuredClone(source)
   swapped[0].id=ids[2];swapped[2].id=ids[0]
   await assert.rejects(installLocalLaunch(db,sealLaunch(swapped,target,key),key),/Unexpected launch destination/)
  }
  assert.equal(await run(),'installed')
  assert.deepEqual(recoverLaunch(archive,target,key),source)
  if(exercise){
   assert.equal(await run(),'replay')
   const changed=structuredClone(source)
   changed[0].revision++
   await assert.rejects(installLocalLaunch(db,sealLaunch(changed,target,key),key),/Unexpected launch destination/)
   for(const role of ['anon','authenticated','service_role']){
    assert.equal(await one(db,"select has_table_privilege($1,'island_account_draft.launch_character','select')",[role]),false)
    assert.equal(await one(db,"select has_function_privilege($1,'public.island_launch_character_local(uuid)','execute')",[role]),role==='service_role')
   }
   console.log('PASS rollback on last conflict, roster binding, backup recovery and restricted character lookup')
   const replayKey=Buffer.from(key)
   return async()=>{
    try{
     assert.equal(await installLocalLaunch(db,archive,replayKey),'replay')
     assert.equal(await one(db,"select (state#>>'{home,miles}')::int from island_account_draft.personal_progress where account_id=$1",[ids[0]]),1740)
     console.log('PASS replay after login and spending does not replenish the balance')
    }finally{replayKey.fill(0)}
   }
  }
 }finally{key.fill(0)}
}
export const exerciseLaunch=(db,ids)=>prepareLaunch(db,ids,true)
