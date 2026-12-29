import {gameIdentity} from '../server/world-access.js'
import {fourHunt} from '../server/four-worlds/hunt.js'
import {transact} from '../server/four-worlds/store.js'
import {failed} from '../server/four-worlds/requests.js'
import {saveKey} from '../server/profile-token.js'
import {huntPreviewEnabled,huntTransaction} from '../server/hunt-preview.js'
export function huntHandler(transaction=huntTransaction){
 return async function hunt(req,res){
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  const key=saveKey(),identity=key&&gameIdentity(req.headers?.authorization,key),four=identity?.member?.four
  if(!four&&!huntPreviewEnabled())return res.status(503).end()
  if(req.method!=='POST')return res.status(405).end()
  if(!key)return res.status(503).end()
  if(!identity)return res.status(401).end()
  if(identity.member&&!four)return res.status(403).end()
  if(Number(req.headers['content-length'])>2048)return res.status(413).end()
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
  let body
  try{const raw=req.body;if(Buffer.byteLength(typeof raw==='string'?raw:JSON.stringify(raw))>2048)return res.status(413).end();body=typeof raw==='string'?JSON.parse(raw):raw}
  catch{return res.status(400).end()}
  try{const {status,data}=four?await fourHunt(key,identity.member,body,{transact}):await transaction(key,identity.player,body);return res.status(status).end(data===undefined?undefined:JSON.stringify(data))}
  catch(error){return failed(res,error)}
 }
}
export default huntHandler()
