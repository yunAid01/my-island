import {randomBytes} from 'node:crypto'
import {accounts,membership,accountIdFor} from './catalog.mjs'
import {passwordRecord,passwordMatches,validRecord,validPassword} from './credentials.mjs'
import {issueSyntheticSession,verifySyntheticSession} from './session.mjs'
import {memoryRateLimit} from './rate-limit.mjs'
const denied={status:401,error:'이름·월드 또는 암호를 다시 확인해 주세요.'}
function validRequest(body){
 return body&&typeof body==='object'&&!Array.isArray(body)&&Object.keys(body).length===3&&
  typeof body.worldId==='string'&&body.worldId.length<=24&&typeof body.accountId==='string'&&body.accountId.length<=24&&validPassword(body.password)
}
// No imports from api/ or DB modules. All credentials supplied by tests.
export async function createAdmission({records,signingKey=randomBytes(32),clock=Date.now,limiter=memoryRateLimit()}={}){
 if(process.env.VERCEL_ENV==='production')throw Error('Local-only admission prototype')
 if(!(records instanceof Map)||!Buffer.isBuffer(signingKey)||signingKey.length<32)throw Error('Invalid synthetic registry')
 for(const id of Object.keys(accounts))if(!validRecord(records.get(id)))throw Error('Incomplete synthetic registry')
 const dummy=await passwordRecord(randomBytes(24).toString('base64url'))
 return {
  async login(body,clientId){
   const id=accountIdFor(body?.accountId)
   const now=clock(),rate=await limiter.consume(id,clientId,now)
   if(!rate.ok)return {status:429,error:'잠시 후 다시 시도해 주세요.',retryAfter:rate.retryAfter}
   if(!validRequest(body))return denied
   const member=membership(body.worldId,id),record=records.get(id)??dummy
   const valid=await passwordMatches(body.password,record)
   if(!member||!valid)return denied
   const token=issueSyntheticSession(signingKey,member,now)
   if(!token)return {status:503,error:'잠시 후 다시 시도해 주세요.'}
   return {status:200,token,account:{id,name:accounts[id]},worldId:member.worldId,role:member.role,
    gameReady:false,requiresFiveSeatRuntime:member.requiresFiveSeatRuntime}
  },
  verify:header=>verifySyntheticSession(signingKey,header,clock())
 }
}
export async function syntheticRegistry(){
 const records=new Map(),passwords=new Map()
 for(const id of Object.keys(accounts)){
  const password=randomBytes(24).toString('base64url')
  passwords.set(id,password);records.set(id,await passwordRecord(password))
 }
 return {records,passwords}
}
