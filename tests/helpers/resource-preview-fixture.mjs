import assert from 'node:assert/strict'
import {previewCatalogue} from '../../server/resource-preview.js'
import {pack,unpack} from '../../server/village-rows.js'
import {settlement} from '../../src/world/land/settlement.ts'
export const key='1'.repeat(64),start=1700000000000
const tree=[...previewCatalogue.sites.values()].find(x=>x.region==='home'&&x.kind==='tree')
function profile(slot){
 const home=settlement(null);home.axe=true;home.cut[0]=start+3600000
 return {version:1,role:slot,home,fish:{},gifts:[],tool:'axe',spot:{zone:'home',seed:0,x:tree.x,z:tree.z+1.7,yaw:0}}
}
export function fixture(t){
 const env={...process.env}
 t.after(()=>{for(const k of Object.keys(process.env))if(!Object.hasOwn(env,k))delete process.env[k];Object.assign(process.env,env)})
 Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_RESOURCE_PREVIEW:'1',ISLAND_PASS:'local-only-test-pass-123',ISLAND_SAVE_KEY:'2'.repeat(64),ISLAND_SAVE_PREVIEW_KEY:key})
 const rows=[0,1].map(slot=>({revision:2,state:pack(slot,{owner:{revision:1,state:profile(slot)},visitor:{revision:1,state:profile(slot)},letters:[],farm:null},2)}))
 let resource=null,revision=0,now=start,forceConflict=false
 // In-memory atomic RPC model for runtime contract tests; not PostgreSQL.
 function rpc(_key,player,c){
  assert.equal(_key,key);const slot=player%2,row=rows[slot]
  if(c.operation==='read')return {now,resource_revision:revision,resource_state:structuredClone(resource),profile_revision:row.revision,profile_state:structuredClone(row.state)}
  if(c.expected_resource_revision!==revision)return {conflict:true}
  if(c.operation==='init'){resource={...c.new_resources,availableAt:now+3600000};revision++;return {ok:true}}
  if(forceConflict){forceConflict=false;row.revision++;return {conflict:true}}
  if(c.expected_profile_revision!==row.revision)return {conflict:true}
  rows[slot]={revision:row.revision+1,state:structuredClone(c.new_profile_state)}
  resource=structuredClone(c.new_resources);revision++
  return {ok:true}
 }
 function transport(player){return async body=>{
  const slot=player%2,row=rows[slot],data=unpack(slot,row),record=player<2?data.owner:data.visitor
  if(body.op==='load')return structuredClone(record)
  if(body.revision!==record.revision)return {conflict:true,revision:record.revision}
  record.state=structuredClone(body.state);record.revision++
  rows[slot]={revision:row.revision+1,state:pack(slot,data,row.revision+1)}
  return {revision:record.revision}
 }}
 return {rpc,transport,now:()=>now,advance:n=>{now=n},conflict:()=>{forceConflict=true},row:i=>unpack(i,rows[i]),move(player,s){
  const slot=player%2,row=rows[slot],data=unpack(slot,row),record=player<2?data.owner:data.visitor
  record.state.spot={zone:s.region,seed:s.seed,x:s.x,z:s.z+1.7,yaw:0}
  record.revision++;rows[slot]={revision:row.revision+1,state:pack(slot,data,row.revision+1)}
 }}
}
