import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {publicCatalog} from './catalog.mjs'
import {createAdmission} from './admission.mjs'
const files=Object.freeze({'/':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css'],'/admission.js':['admission.js','text/javascript']})
// Local test harness only; never exposes existing game bundles.
export async function startDemo(options){
 const admission=await createAdmission(options)
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'")
  const json=(code,result)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(result))}
  try{
   if(req.method==='GET'&&Object.hasOwn(files,req.url)){
    const [file,type]=files[req.url];res.writeHead(200,{'Content-Type':type});res.end(await readFile(new URL(file,import.meta.url)));return
   }
   if(req.method==='GET'&&req.url==='/catalog')return json(200,publicCatalog())
   if(req.method!=='POST'||req.url!=='/login')return json(404,{error:'Not found'})
   if(req.headers['content-type']!=='application/json')return json(415,{error:'형식이 올바르지 않아요.'})
   const chunks=[];let total=0
   for await(const chunk of req){total+=chunk.length;if(total>512)return json(413,{error:'요청이 너무 커요.'});chunks.push(chunk)}
   let body;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return json(400,{error:'형식이 올바르지 않아요.'})}
   const reply=await admission.login(body,req.socket.remoteAddress??'local')
   if(reply.retryAfter)res.setHeader('Retry-After',String(reply.retryAfter))
   const {token:unused,...publicReply}=reply;void unused
   return json(reply.status,publicReply)
  }catch{return json(503,{error:'잠시 후 다시 시도해 주세요.'})}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 return {server,url:'http://127.0.0.1:'+server.address().port,admission}
}
