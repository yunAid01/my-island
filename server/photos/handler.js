// The photo album of one person in one world. The sign-in decides whose it is;
// the page can never name another account, world or file.
import {validDecor,validPhotoRequest,emptyDecor} from '../../src/world/photos/album.js'
import {saveKey} from '../profile-token.js'
import {verifyFour} from '../four-worlds/token.js'
import {SessionEnded} from '../four-worlds/store.js'
import {failed} from '../four-worlds/requests.js'
const endpoint='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_four_photos_v1'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
const limit=300*1024
// Answers null until the table is installed; the page then keeps photos on the device.
export async function photoRpc(key,member,{op,...arg},request=fetch){
 const reply=await request(endpoint,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000),
  headers:{apikey,'Content-Type':'application/json'},
  body:JSON.stringify({access_key:key,member_account:member.account,world_id:member.world,session_id:member.session,op,arg})})
 if(reply.status===404)return null
 if(!reply.ok)throw Error('Photo storage unavailable')
 const data=await reply.json()
 if(data?.error==='session')throw new SessionEnded()
 return data
}
// A picture whose decorations today's game cannot read is shown undecorated.
const readable=photo=>({...photo,decor:validDecor(photo.decor)?photo.decor:emptyDecor()})
export async function photoRequest(key,member,body,rpc=photoRpc){
 if(!validPhotoRequest(body))return {code:400}
 const data=await rpc(key,member,body)
 if(data===null)return {code:200,data:{ready:false}}
 return {code:200,data:Array.isArray(data.photos)?{photos:data.photos.map(readable)}:data}
}
export default async function photos(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method!=='POST')return res.status(405).end()
 const key=saveKey(),member=key&&verifyFour(req.headers?.authorization,key)
 if(!key)return res.status(503).end()
 if(!member)return res.status(401).end()
 if(Number(req.headers['content-length'])>limit)return res.status(413).end()
 let body
 try{
  body=typeof req.body==='string'?JSON.parse(req.body):req.body
  if(Buffer.byteLength(JSON.stringify(body)??'')>limit)return res.status(413).end()
 }catch{return res.status(400).end()}
 try{
  const {code,data}=await photoRequest(key,member,body)
  return res.status(code).end(data===undefined?undefined:JSON.stringify(data))
 }catch(error){return failed(res,error)}
}
