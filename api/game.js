import {legacyLayoutEnabled,legacyLayoutReady} from '../server/legacy-layout.js'
import {gameFile} from '../server/game-file.js'
import {enterFourWorld} from '../server/four-worlds/entry.js'
import {isFourWorld} from '../src/world/accounts/four-worlds.js'
import {enterWorld} from '../server/world-entry.js'
import {personalFarmProjectionEnabled} from '../server/personal-farm-flags.js'
import {commonFarmPreviewMode} from '../server/common-farm-flags.js'
import {huntPreviewEnabled} from '../server/hunt-flags.js'
import {previewResourcesEnabled} from '../server/resource-flags.js'
import {isPilotWorld} from '../server/world-membership.js'
import {issueProfile} from '../server/profile-token.js'
import {guestPassword,invite,issueHost,issueVisitor} from '../server/guest-ticket.js'
import {issueVisit} from '../server/visit-ticket.js'
import {entrance,turnedAway} from '../server/entry-guard.js'
import {timingSafeEqual,createHash,createHmac} from 'node:crypto'
const digest=value=>createHash('sha256').update(value).digest()

export default async function game(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method!=='POST')return res.status(405).end()
 const world=req.headers?.['x-island-world']
 if(isFourWorld(world))return enterFourWorld(req,res,world)
 if(world!==undefined&&world!=='kkuik')return isPilotWorld(world)?enterWorld(req,res,world):res.status(400).end()
 const expected=process.env.ISLAND_PASS
 if(!expected||expected.length<16)return res.status(503).end()
 const role=req.headers?.['x-island-role']
 let password=req.body
 if(/^application\/json(?:;|$)/i.test(req.headers?.['content-type']??'')||typeof req.body==='object'&&req.body!==null){
  res.setHeader('Content-Type','application/json; charset=utf-8')
  let body
  try{
   const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body)
   if(Buffer.byteLength(raw)>1024)return res.status(413).end()
   body=JSON.parse(raw)
  }catch{return res.status(400).end()}
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==1)return res.status(400).end()
  if(role==='choose')password=body.password??body.pass
  else{
   if(body.op!=='invite')return res.status(400).end()
   const result=invite(req.headers?.authorization)
   return res.status(result.status).end(JSON.stringify(result.data))
  }
 }
 if(typeof password!=='string')return res.status(401).end()
 if(turnedAway(req,res))return
 const visitor=guestPassword(),supplied=digest(password)
 const owners=timingSafeEqual(supplied,digest(expected))
 const guests=!!visitor&&timingSafeEqual(supplied,digest(visitor))
 if(!owners&&!guests)entrance.miss(req)
 if(role==='choose'){
  if(!owners&&!guests)return res.status(401).end()
  res.setHeader('Content-Type','application/json; charset=utf-8')
  return res.status(200).end(JSON.stringify({group:owners?'owners':'guests'}))
 }
 const owner=role==='0'||role==='1',guest=role==='2'||role==='3'
 const solo=role===undefined||role==='-1'
 if(!(owners&&(owner||solo)||guests&&guest))return res.status(401).end()
 if((owner||guest)&&legacyLayoutEnabled()){
  if(!await legacyLayoutReady())return res.status(503).end()
  res.setHeader('X-Island-Legacy-Layout','legacy-4')
 }
 const code=await gameFile(req,res)
 const visit=issueVisit();if(visit)res.setHeader('X-Island-Visit',visit)
 const channel=namespace=>createHmac('sha256',expected).update(namespace+'/'+(process.env.VERCEL_ENV||'test')).digest('hex')
 res.setHeader('X-Island-Room',channel('outing-v2'))
 if(huntPreviewEnabled()&&(guest||owner))res.setHeader('X-Island-Hunt','1')
 const farmMode=commonFarmPreviewMode();if(farmMode&&(guest||owner))res.setHeader('X-Island-Common-Farm',farmMode)
 if(previewResourcesEnabled()&&(guest||owner))res.setHeader('X-Island-Resources','1')
 if(guest){
  const token=issueVisitor(role)
  if(token){res.setHeader('X-Island-Village',token);if(personalFarmProjectionEnabled())res.setHeader('X-Island-Personal-Farm','1')}
  res.setHeader('X-Island-Neighbors',channel('neighbors-v1/'+visitor))
 }
 if(owner){
  res.setHeader('X-Island-Private',channel('pair-v1'))
  const token=issueProfile(role)
  if(token){res.setHeader('X-Island-Profile',token);if(personalFarmProjectionEnabled())res.setHeader('X-Island-Personal-Farm','1')}
  else{
   const host=issueHost(role)
   if(host)res.setHeader('X-Island-Host',host)
  }
 }
 res.status(200).end(code)
}
