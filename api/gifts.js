import {gameIdentity} from '../server/world-access.js'
import {saveKey} from '../server/profile-token.js'
import {giftsEnabled} from '../server/gift-flags.js'
import {giftPreview,validGiftRequest} from '../server/gift-preview.js'
const endpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_gift_preview_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff')
 if(!giftsEnabled(process.env))return res.status(404).end()
 if(req.method!=='POST')return res.status(405).end()
 const key=saveKey(),identity=key&&gameIdentity(req.headers?.authorization,key)
 if(!identity)return res.status(401).end()
 if(identity.member)return res.status(403).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
 let cmd
 try{const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(Buffer.byteLength(raw)>2048)return res.status(413).end();cmd=JSON.parse(raw)}catch{return res.status(400).end()}
 if(!validGiftRequest(cmd))return res.status(400).end()
 const request=async w=>{
  const response=await fetch(endpoint,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({access_key:key,player:identity.player,expected_gift:w?.expectedGift??null,expected_rows:w?.expectedRows??null,new_gift:w?.newGift??null,new_profile:w?.newProfile??null})})
  if(!response.ok)throw Error('gift storage unavailable');return response.json()
 }
 try{return res.status(200).end(JSON.stringify(await giftPreview(identity,cmd,{read:()=>request(),write:request})))}catch{return res.status(503).end()}
}
