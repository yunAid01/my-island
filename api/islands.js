import {readFile} from 'node:fs/promises'
import {promisify} from 'node:util'
import {brotliDecompress} from 'node:zlib'
import {verifyVisit} from '../server/visit-ticket.js'

// 단국섬, 꾸버랜드 and 미래도시 for admitted players: a page, then its model in parts.
export default async function islands(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method!=='GET')return res.status(405).end()
 if(!verifyVisit(req.headers?.authorization))return res.status(401).end()
 const {id,part,v}=req.query??{}
 if(!['dankook','kkuber-land','future-city'].includes(id)||typeof part!=='string'||!/^(page|\d)$/.test(part))return res.status(400).end()
 const folder=process.cwd()+'/private/islands/'
 let cargo,data
 try{
  cargo=JSON.parse(await readFile(folder+'cargo.json','utf8'))[id]
  // Not packed: the island is closed. Older open pages show their own message.
  if(!cargo||part!=='page'&&Number(part)>=cargo.parts)return res.status(404).end()
  data=await readFile(folder+id+'.'+part+'.br')
 }catch{return res.status(503).end()}
 res.setHeader('X-Island-Cargo',JSON.stringify(cargo))
 res.setHeader('Vary','Accept-Encoding')
 // The address carries the model's fingerprint, so a phone downloads each island once.
 if(part!=='page'&&v===cargo.v)res.setHeader('Cache-Control','private, max-age=2592000, immutable')
 if(/\bbr\b/.test(req.headers?.['accept-encoding']??''))res.setHeader('Content-Encoding','br')
 else data=await promisify(brotliDecompress)(data)
 res.setHeader('Content-Type',part==='page'?'text/plain; charset=utf-8':'application/octet-stream')
 return res.status(200).end(data)
}
