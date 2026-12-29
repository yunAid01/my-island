import {personalFarmProjectionEnabled} from '../server/personal-farm-flags.js'
import {gameIdentity} from '../server/world-access.js'
import {fourFields,failed} from '../server/four-worlds/requests.js'
import {saveKey} from '../server/profile-token.js'
import {personalFarmView} from '../server/personal-farm-view.js'
import {withRow} from '../server/village-rows.js'

export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const key=saveKey(),identity=key&&gameIdentity(req.headers?.authorization,key),four=identity?.member?.four
 if(!four&&!personalFarmProjectionEnabled())return res.status(404).end()
 if(req.method!=='POST')return res.status(405).end()
 if(!identity)return res.status(401).end()
 if(identity.member&&!four)return res.status(403).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers?.['content-type']??''))return res.status(415).end()
 try{
  if(Buffer.byteLength(typeof req.body==='string'?req.body:JSON.stringify(req.body))>256)return res.status(413).end()
  const cmd=typeof req.body==='string'?JSON.parse(req.body):req.body
  if(!cmd||cmd.op!=='personal'||Object.keys(cmd).length!==1)return res.status(400).end()
 }catch{return res.status(400).end()}
 try{
  const result=four?await fourFields(key,identity.member):await personalFarmView(identity,slot=>withRow(key,slot,row=>({result:row})))
  return res.status(200).end(JSON.stringify(result))
 }catch(error){return failed(res,error)}
}
