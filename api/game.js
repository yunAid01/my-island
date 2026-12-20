import {readFile} from 'node:fs/promises'
import {issueProfile} from '../server/profile-token.js'
import {timingSafeEqual,createHash,createHmac} from 'node:crypto'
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
 const channel=createHmac('sha256',expected).update('pair-v1/'+(process.env.VERCEL_ENV||'test')).digest('hex')
 res.setHeader('X-Island-Room',channel)
 const token=issueProfile(req.headers?.['x-island-role'])
 if(token)res.setHeader('X-Island-Profile',token)
 res.status(200).end(code)
}
