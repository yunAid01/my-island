import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {pack,unpack} from '../../server/village-rows.js'
import {settlement} from '../../src/world/land/settlement.ts'
import {tendFree} from '../../src/world/farming/free-farm.ts'
const beds=()=>Array.from({length:4},()=>({dug:true,crop:1,watered:100}))
function fixture(slot,crop){
 const home=settlement(null);home.seeds=[3,3,3,3];home.can=true;home.plots.splice(0,4,...beds())
 const personal={x:slot?-21:-27,z:-39}
 assert(tendFree(home,'home',0,personal,'dig',0,1))
 assert(tendFree(home,'home',0,personal,'plant',crop,1))
 return {version:1,role:slot,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0},receipts:[0,0,0]}
}
// A local persistent RPC test double. No import into production; SQLite tests
// archive/field CAS and restart contracts, not PostgreSQL locks or RLS.
export function peerRpc(path,key){
 const db=new DatabaseSync(path)
 db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS profiles(slot INTEGER PRIMARY KEY, revision INTEGER, state TEXT); CREATE TABLE IF NOT EXISTS fields(kind TEXT PRIMARY KEY, revision INTEGER, state TEXT)')
 const putProfile=db.prepare('INSERT OR IGNORE INTO profiles VALUES(?,1,?)')
 for(const slot of [0,1]){
  const village={owner:{revision:1,state:fixture(slot,slot)},visitor:{revision:1,state:fixture(slot,slot+2)},letters:[],
   farm:slot===0?{revision:4,plots:beds(),receipts:[[2,0,0],[0,1,0]]}:null}
  putProfile.run(slot,JSON.stringify(pack(slot,village,1)))
 }
 for(const kind of ['free','fixed'])db.prepare('INSERT OR IGNORE INTO fields VALUES(?,0,null)').run(kind)
 const row=slot=>{const r=db.prepare('SELECT revision,state FROM profiles WHERE slot=?').get(slot);return {revision:r.revision,state:JSON.parse(r.state)}}
 const field=kind=>{const r=db.prepare('SELECT revision,state FROM fields WHERE kind=?').get(kind);return {revision:r.revision,state:JSON.parse(r.state)}}
 const updateProfile=db.prepare('UPDATE profiles SET revision=revision+1,state=? WHERE slot=? AND revision=?')
 const updateField=db.prepare('UPDATE fields SET revision=revision+1,state=? WHERE kind=? AND revision=?')
 function tx(fn){db.exec('BEGIN IMMEDIATE');try{const value=fn();db.exec('COMMIT');return value}catch(e){db.exec('ROLLBACK');throw e}}
 function request(url,opts){
  const body=JSON.parse(opts.body)
  assert.equal(body.access_key,key)
  const slot=body.player%2
  if(url.endsWith('/island_profile_v1')){
   if(body.expected_revision===null)return Response.json(row(slot))
   return Response.json(tx(()=>updateProfile.run(JSON.stringify(body.new_state),slot,body.expected_revision).changes===1?{revision:body.expected_revision+1}:{conflict:true}))
  }
  const kind=url.endsWith('/island_common_free_farm_v1')?'free':url.endsWith('/island_common_fixed_farm_v1')?'fixed':null
  assert(kind,'unexpected RPC')
  assert.equal(body.world_id,'kkuik');assert.equal(body.session_id,null)
  assert.ok(Number.isInteger(body.player)&&body.player>=0&&body.player<4)
  if(body.expected_field===null)return Response.json({field:field(kind),profile:row(slot)})
  const result=tx(()=>{
   if(field(kind).revision!==body.expected_field||row(slot).revision!==body.expected_profile)return {conflict:true}
   assert.equal(updateProfile.run(JSON.stringify(body.new_profile),slot,body.expected_profile).changes,1)
   assert.equal(updateField.run(JSON.stringify(body.new_field),kind,body.expected_field).changes,1)
   return {revision:body.expected_field+1,profileRevision:body.expected_profile+1}
  })
  return Response.json(result)
 }
 const profile=seat=>{const slot=seat%2,v=unpack(slot,row(slot));return seat<2?v.owner:v.visitor}
 return {request,row,field,profile,close:()=>db.close()}
}
