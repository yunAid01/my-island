import {randomUUID,randomInt} from 'node:crypto'
import {cardRooms,cardRequest,validCardRequest} from '../server/online-cards-runtime.js'
import {withRow} from '../server/village-rows.js'
import {worldPart,failed} from '../server/four-worlds/requests.js'
import {saveKey} from '../server/profile-token.js'
import {gameIdentity} from '../server/world-access.js'
const limit=2048
export default async function cards(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method!=='POST')return res.status(405).end()
 const key=saveKey()
 if(!key)return res.status(503).end()
 const identity=gameIdentity(req.headers?.authorization,key)
 if(!identity)return res.status(401).end()
 const {player:role,member}=identity
 if(Number(req.headers['content-length'])>limit)return res.status(413).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
 let command
 try{
  const raw=req.body
  if(Buffer.byteLength(typeof raw==='string'?raw:JSON.stringify(raw))>limit)return res.status(413).end()
  command=typeof raw==='string'?JSON.parse(raw):raw
 }catch{return res.status(400).end()}
 if(!validCardRequest(command))return res.status(400).end()
 try{
  // Same existing atomic row and environment-specific credential as garden.
  // Neither the container nor a complete deck is sent to the client.
  const table=data=>{
   const rooms=data.cardRooms??[]
   if(!cardRooms(rooms))throw Error('Invalid private card table')
   const result=cardRequest(rooms,role,command,Date.now(),randomUUID,()=>randomInt(0,2**32)/2**32)
   if(result.changed)data.cardRooms=rooms
   return {write:result.changed,result}
  }
  const result=member?.four?await worldPart(key,member,'cards',{},table):await withRow(key,0,table,member)
  return res.status(200).end(JSON.stringify(result))
 }catch(error){return failed(res,error)}
}
