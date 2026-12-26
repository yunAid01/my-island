import {gameIdentity} from '../server/world-access.js'
import {saveKey} from '../server/profile-token.js'
import {previewResourcesEnabled,resourceCommand,resourceTransaction} from '../server/resource-preview.js'

// Disabled unless an explicitly enabled preview. No service secrets or
// role/position/inventory claims are accepted from this HTTP body.
export default async function resources(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method!=='POST')return res.status(405).end()
 if(!previewResourcesEnabled())return res.status(503).end()
 const key=saveKey();if(!key)return res.status(503).end()
 const identity=gameIdentity(req.headers?.authorization,key)
 if(!identity||identity.member)return res.status(401).end()
 if(Number(req.headers['content-length'])>1024)return res.status(413).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
 let command
 try{
  const raw=req.body
  if(Buffer.byteLength(typeof raw==='string'?raw:JSON.stringify(raw))>1024)return res.status(413).end()
  command=typeof raw==='string'?JSON.parse(raw):raw
 }catch{return res.status(400).end()}
 if(!resourceCommand(command))return res.status(400).end()
 try{
  const result=await resourceTransaction(key,identity.player,command)
  return res.status(result.status).end(result.data?JSON.stringify(result.data):undefined)
 }catch{return res.status(503).end()}
}
