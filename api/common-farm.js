import {commonFarmPreviewMode} from '../server/common-farm-flags.js'
import {gameIdentity} from '../server/world-access.js'
import {saveKey} from '../server/profile-token.js'
const endpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_common_free_farm_v1'
const fixedEndpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_common_fixed_farm_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
const limit=4096
function valid(cmd){
 if(!cmd||typeof cmd!=='object'||Array.isArray(cmd))return false
 if(cmd.op==='read'||cmd.op==='personal'||cmd.op==='fixed-read'||cmd.op==='legacy-status')return Object.keys(cmd).length===1
 if(['fixed-dig','fixed-plant','fixed-water','fixed-harvest'].includes(cmd.op))return Object.keys(cmd).every(k=>['op','revision','profileRevision','index','crop'].includes(k))&&
  [cmd.revision,cmd.profileRevision,cmd.index].every(n=>Number.isSafeInteger(n)&&n>=0)&&cmd.index<4
 return ['dig','plant','water','harvest','restore','expand'].includes(cmd.op)&&
  Object.keys(cmd).every(k=>['op','revision','profileRevision','region','seed','spot','crop','dir'].includes(k))&&
  [cmd.revision,cmd.profileRevision].every(n=>Number.isSafeInteger(n)&&n>=0)&&
  typeof cmd.region==='string'&&Number.isInteger(cmd.seed)&&cmd.spot&&Object.keys(cmd.spot).sort().join(',')==='x,z'&&
  [cmd.spot.x,cmd.spot.z].every(Number.isInteger)
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const mode=commonFarmPreviewMode();if(!mode)return res.status(404).end()
 if(req.method!=='POST')return res.status(405).end()
 const key=saveKey(),identity=key&&gameIdentity(req.headers?.authorization,key)
 if(!identity)return res.status(401).end()
 if(identity.member)return res.status(403).end() // Other worlds are not in this migration.
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
 let cmd
 try{
  if(Buffer.byteLength(typeof req.body==='string'?req.body:JSON.stringify(req.body))>limit)return res.status(413).end()
  cmd=typeof req.body==='string'?JSON.parse(req.body):req.body
 }catch{return res.status(400).end()}
 if(!valid(cmd))return res.status(400).end()
 const legacyStatus=cmd.op==='legacy-status',fixed=cmd.op.startsWith('fixed-')
 if((fixed||legacyStatus)&&mode!=='fixed')return res.status(404).end()
 if(fixed)cmd={...cmd,op:cmd.op.slice(6)}
 const request=async (write={})=>{
  const reply=await fetch(fixed?fixedEndpoint:endpoint,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),headers:{apikey,'Content-Type':'application/json'},
   body:JSON.stringify({access_key:key,world_id:identity.member?.world??'kkuik',player:identity.player,session_id:identity.member?.session??null,
    expected_field:write.expectedField??null,new_field:write.newField??null,expected_profile:write.expectedProfile??null,new_profile:write.newProfile??null})})
  if(!reply.ok)throw Error('Storage unavailable')
  return reply.json()
 }
 try{
  if(legacyStatus){
   const {legacyFixedStatus}=await import('../server/legacy-fixed-status.js')
   const {withRow}=await import('../server/village-rows.js')
   const readOwner=async player=>{
    const reply=await fetch('https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_garden_v1',{
     method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),headers:{apikey,'Content-Type':'application/json'},
     body:JSON.stringify({access_key:key,player,command:{op:'read'}})})
    if(!reply.ok)throw Error('Legacy garden unavailable')
    return reply.json()
   }
   const result=await legacyFixedStatus(readOwner,slot=>withRow(key,slot,row=>({result:row})),process.env.ISLAND_FIXED_GARDEN_DRAIN==='1')
   return res.status(200).end(JSON.stringify(result))
  }
  if(cmd.op==='personal'){
   const {personalFarmView}=await import('../server/personal-farm-view.js')
   const {withRow}=await import('../server/village-rows.js')
   const result=await personalFarmView(identity,slot=>withRow(key,slot,row=>({result:row}),identity.member))
   return res.status(200).end(JSON.stringify(result))
  }
  const {commonFarm}=await import('../server/common-farm-transaction.js')
  const readOther=async ()=>{
   const {withRow}=await import('../server/village-rows.js')
   return withRow(key,1-(identity.player%2),row=>({result:row}))
  }
  const result=await commonFarm(identity,cmd,{read:()=>request(),write:(_,write)=>request(write),readOther},Date.now(),fixed?'fixed':'free')
  return res.status(200).end(JSON.stringify(result))
 }catch{return res.status(503).end()}
}
