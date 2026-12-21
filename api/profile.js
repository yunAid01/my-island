import {saveKey,verifyProfile} from '../server/profile-token.js'
import {validProfile} from '../server/profile-state.js'

const endpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_profile_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
const limit=48*1024
export default async function profile(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method!=='POST')return res.status(405).end()
 const key=saveKey()
 if(!key)return res.status(503).end()
 const player=verifyProfile(req.headers?.authorization,key)
 if(player===null)return res.status(401).end()
 if(Number(req.headers['content-length'])>limit)return res.status(413).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
 let body
 try{
  const raw=req.body
  if(Buffer.byteLength(typeof raw==='string'?raw:JSON.stringify(raw))>limit)return res.status(413).end()
  body=typeof raw==='string'?JSON.parse(raw):raw
 }catch{return res.status(400).end()}
 const saving=body?.op==='save',post=body?.op==='post'
 if(post&&Object.keys(body).length!==1)return res.status(400).end()
 const target=post?1-player:player
 if(!saving&&!post&&body?.op!=='load')return res.status(400).end()
 if(saving&&(!Number.isSafeInteger(body.revision)||body.revision<0||
    body.revision>=Number.MAX_SAFE_INTEGER||!validProfile(body.state,player)))return res.status(400).end()
 try{
  const reply=await fetch(endpoint,{
   method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
   headers:{apikey,'Content-Type':'application/json'},
   body:JSON.stringify({access_key:key,player:target,expected_revision:saving?body.revision:null,new_state:saving?body.state:null})
  })
  if(!reply.ok)return res.status(503).end()
  const {conflict,revision,state}=await reply.json()
  if(saving&&conflict===true)return res.status(409).end()
  if(!Number.isSafeInteger(revision)||revision<0)return res.status(503).end()
  if(saving){
   if(revision!==body.revision+1)return res.status(503).end()
   return res.status(200).end(JSON.stringify({revision}))
  }
  if(revision===0?state!==null:!validProfile(state,target))return res.status(503).end()
  // A partner read has no caller-selected slot and never returns revision or profile.
  if(post)return res.status(200).end(JSON.stringify({post:state?.post??null}))
  return res.status(200).end(JSON.stringify({revision,state}))
 }catch{return res.status(503).end()}
}
