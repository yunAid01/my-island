import {readFile} from 'node:fs/promises'
import {saveKey} from './profile-token.js'
import {worldPilotEnabled} from './world-access.js'
import {invitedSeat,issueWorldSession,verifyWorldSession} from './world-membership.js'
import {issueVisit} from './visit-ticket.js'
import {worldLease} from './world-storage.js'
import {realtimeTicket} from './world-realtime.js'
export function pilotReady(){
 return worldPilotEnabled()&&!!saveKey()&&typeof process.env.ISLAND_WORLD_JWT_SECRET==='string'&&process.env.ISLAND_WORLD_JWT_SECRET.length>=32
}
export async function enterWorld(req,res,world){
 if(!pilotReady())return res.status(503).end()
 const key=saveKey(),env=process.env.VERCEL_ENV??'test',role=req.headers?.['x-island-role']
 const seat=invitedSeat(key,env,world,req.body)
 if(seat===null)return res.status(401).end()
 if(role==='choose'){
  res.setHeader('Content-Type','application/json; charset=utf-8')
  return res.status(200).end(JSON.stringify({group:'world',seat}))
 }
 if(role!==String(seat))return res.status(401).end()
 const token=issueWorldSession(key,env,world,seat),member=verifyWorldSession('Bearer '+token,key,env)
 if(!member)return res.status(503).end()
 const ticket=realtimeTicket(process.env.ISLAND_WORLD_JWT_SECRET,env,member)
 if(!ticket)return res.status(503).end()
 try{
  const code=await readFile(process.cwd()+'/private/game.txt')
  if(!await worldLease(key,member,'claim'))return res.status(409).end()
  res.setHeader('Content-Type','text/plain; charset=utf-8')
  res.setHeader('X-Island-World',world)
  res.setHeader(seat<2?'X-Island-Profile':'X-Island-Village',token)
  res.setHeader('X-Island-Room',ticket.topic)
  res.setHeader('X-Island-Realtime',ticket.token)
  const visit=issueVisit();if(visit)res.setHeader('X-Island-Visit',visit)
  return res.status(200).end(code)
 }catch{return res.status(503).end()}
}