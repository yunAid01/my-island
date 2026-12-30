// Test-only, pre-authorized synthetic sessions. Never initialize an actual account.
import {readFileSync,writeFileSync,readdirSync,linkSync,unlinkSync} from 'node:fs'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {initialAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'
function seed(members){
 const assets={},estates={}
 for(const {accountId,worldId,role} of members){
  const state=initialAccountProfile(role%2),counts=Array(24).fill(0)
  counts[22]=1
  state.home.wood=4
  state.home.insects={counts,total:counts.slice(),donated:[],ready:Array(24).fill(0)}
  state.fish['귤빛돔']={count:1,total:1,best:3}
  const parts=splitAccountProfile(state,role%2)
  const privateLife={version:1,job:null,garden:{worldId,revision:0,members:['owner'],
   inventory:[{id:'seed-1',species:'acornoak',owner:'owner',source:'seed'}],specimens:[],collected:[]}}
  assets[accountId]={revision:1,state:parts.assets}
  estates[JSON.stringify([accountId,worldId])]={revision:1,state:parts.estate,privateLife}
 }
 return {assets,estates}
}
export function fixtureStore(root,members){
 const file=n=>join(root,'life-'+n+'.json')
 const count=()=>readdirSync(root).filter(s=>/^life-\d+\.json$/.test(s)).length
 if(!count())writeFileSync(file(1),JSON.stringify(seed(members)),{flag:'wx',mode:0o600})
 return async(op,p)=>{
  const identity=members.find(m=>m.nonce===p.p_nonce)
  if(!identity)return {}
  const n=count(),data=JSON.parse(readFileSync(file(n),'utf8'))
  const assets=data.assets[identity.accountId],estate=data.estates[JSON.stringify([identity.accountId,identity.worldId])]
  if(op==='read')return {identity,assets,estate}
  if(op!=='commit'||p.p_world!==null||p.p_world_rev!==null)throw Error('Unsupported fixture operation')
  if(assets.revision!==p.p_asset_rev||estate.revision!==p.p_estate_rev)return {conflict:true}
  if(p.p_life)estate.privateLife=p.p_life
  assets.state=p.p_assets;estate.state=p.p_estate
  const result={assetsRevision:++assets.revision,estateRevision:++estate.revision}
  const temp=join(root,randomUUID()+'.tmp')
  writeFileSync(temp,JSON.stringify(data),{flag:'wx',mode:0o600,flush:true})
  try{linkSync(temp,file(n+1))}
  catch(e){if(e.code==='EEXIST')return {conflict:true};throw e}
  finally{unlinkSync(temp)}
  return result
 }
}
