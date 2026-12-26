import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto'
import {membership} from './catalog.mjs'
const ttl=15*60*1000
const sign=(key,payload)=>createHmac('sha256',key).update('local-synthetic-world-admission-v1.'+payload).digest('base64url')
const keyValid=key=>Buffer.isBuffer(key)&&key.length>=32
const validNonce=nonce=>typeof nonce==='string'&&/^[a-f0-9-]{36}$/.test(nonce)
export function issueSyntheticSession(key,member,now,nonce=randomUUID()){
 if(!keyValid(key)||!Number.isSafeInteger(now)||now<0||!Number.isSafeInteger(now+ttl)||!validNonce(nonce))return null
 const canonical=membership(member?.worldId,member?.accountId)
 if(!canonical||canonical.role!==member.role)return null
 const payload=Buffer.from(JSON.stringify({worldId:canonical.worldId,accountId:canonical.accountId,role:canonical.role,expires:now+ttl,nonce})).toString('base64url')
 return 'local1.'+payload+'.'+sign(key,payload)
}
export function verifySyntheticSession(key,header,now){
 if(!keyValid(key)||typeof header!=='string'||header.length>600||!Number.isSafeInteger(now))return null
 const m=/^Bearer local1\.([\w-]+)\.([\w-]{43})$/.exec(header)
 if(!m||!timingSafeEqual(Buffer.from(m[2]),Buffer.from(sign(key,m[1]))))return null
 let p;try{p=JSON.parse(Buffer.from(m[1],'base64url').toString('utf8'))}catch{return null}
 if(!p||!Number.isSafeInteger(p.expires)||p.expires<=now||!validNonce(p.nonce)||Object.keys(p).length!==5)return null
 const canonical=membership(p.worldId,p.accountId)
 if(!canonical||canonical.role!==p.role)return null
 return {...canonical,expires:p.expires,nonce:p.nonce}
}
