import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {verifyProfile} from '../../../server/profile-token.js'
import {verifyVisitor} from '../../../server/guest-ticket.js'
import {verifyWorldSession} from '../../../server/world-membership.js'
const page=()=>readFileSync(new URL('./pilot.html',import.meta.url))
const script=()=>readFileSync(new URL('./pilot-ui.js',import.meta.url))
function authenticate(header,key){
 const world=verifyWorldSession(header,key,'test')
 if(world)return {group:world.world,seat:world.role}
 const role=verifyProfile(header,key)??verifyVisitor(header,key)
 if(role===null)return
 return {group:role<2?'owners':'guests',seat:role%2}
}
const ops=['dig','plant','water','harvest','restore','expand']
function valid(command){
 if(!command||typeof command!=='object'||Array.isArray(command))return false
 const keys=Object.keys(command)
 if(command.op==='read')return keys.length===1
 if(!ops.includes(command.op)||keys.some(k=>!['revision','op','region','seed','spot','crop','dir'].includes(k)))return false
 if(!Number.isSafeInteger(command.revision)||command.revision<0||!Number.isInteger(command.seed)||typeof command.region!=='string')return false
 if(!command.spot||Object.keys(command.spot).sort().join(',')!=='x,z'||![command.spot.x,command.spot.z].every(Number.isInteger))return false
 return command.op!=='plant'||Number.isInteger(command.crop)
}
export async function localFarmServer(store,key,clock=Date.now){
 if(process.env.VERCEL_ENV==='production'||!/^([0-9a-f]{64})$/.test(key))throw Error('Local synthetic pilot only')
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'")
  const send=(status,value,type='application/json')=>{res.writeHead(status,{'Content-Type':type});res.end(value)}
  if(req.method==='GET'&&req.url==='/')return send(200,page(),'text/html; charset=utf-8')
  if(req.method==='GET'&&req.url==='/pilot-ui.js')return send(200,script(),'application/javascript; charset=utf-8')
  if(req.method!=='POST'||req.url!=='/field')return send(404,'{}')
  if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return send(403,'{}')
  const identity=authenticate(req.headers.authorization,key)
  if(!identity)return send(401,'{}')
  if(req.headers['content-type']!=='application/json')return send(415,'{}')
  let command
  try{
   let size=0,chunks=[]
   for await(const chunk of req){size+=chunk.length;if(size>4096)return send(413,'{}');chunks.push(chunk)}
   command=JSON.parse(Buffer.concat(chunks))
   if(!valid(command))return send(400,'{}')
  }catch{return send(400,'{}')}
  try{
   const result=store.transact(identity,command,clock())
   return send(command.op==='read'||result.changed?200:409,JSON.stringify(result))
  }catch{return send(503,'{}')}
 })
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
 return {url:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(resolve=>server.close(resolve))}
}
