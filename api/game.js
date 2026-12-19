import {readFile} from 'node:fs/promises'
import {timingSafeEqual,createHash} from 'node:crypto'
const digest=value=>createHash('sha256').update(value).digest()
export default async function game(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method!=='POST')return res.status(405).end()
 const expected=process.env.ISLAND_PASS
 if(!expected||expected.length<16)return res.status(503).end()
 if(typeof req.body!=='string'||!timingSafeEqual(digest(req.body),digest(expected)))return res.status(401).end()
 const code=await readFile(process.cwd()+'/private/game.txt')
 res.setHeader('Content-Type','text/plain; charset=utf-8')
 res.status(200).end(code)
}
