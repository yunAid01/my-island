import {createHmac,createPrivateKey,createPublicKey,generateKeyPairSync,sign,verify} from 'node:crypto'
import {isDeepStrictEqual} from 'node:util'
import {accountUuid} from '../../../server/account-preview-token.js'
import {memberTopicReceiver} from '../../../src/app/network/account-realtime-manifest.mjs'
import {guard,requireOffline} from './policy.mjs'
const encode=data=>Buffer.from(JSON.stringify(data)).toString('base64url')
function p256(raw){
 guard(typeof raw==='string'&&/^[a-zA-Z0-9+/]{96,512}={0,2}$/.test(raw))
 const key=createPrivateKey({key:Buffer.from(raw,'base64'),type:'pkcs8',format:'der'})
 guard(key.asymmetricKeyType==='ec'&&key.asymmetricKeyDetails?.namedCurve==='prime256v1')
 return key
}
// The authority can sign only the short, canonical claims projected for the
// three selected seats. No JWT supplied by a user is ever decoded or trusted.
export function credentials(env){
 requireOffline(env)
 const service=env.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY,publishable=env.ISLAND_ACCOUNT_SCENE_PUBLISHABLE_KEY
 const secret=env.ISLAND_ACCOUNT_REALTIME_JWT_SECRET,kid=env.ISLAND_OPERATOR_JWT_KID
 const raw=env.ISLAND_OPERATOR_JWT_PKCS8,hint=env.ISLAND_ACCOUNT_HINT_SIGNER_PKCS8
 const temporary=env.ISLAND_OPERATOR_TEMPORARY_HINT==='1'
 if(temporary)guard(hint===undefined)
 const privateKey=temporary?generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey:p256(hint)
 const publicKey=createPublicKey(privateKey)
 let key
 if(raw!==undefined||kid!==undefined){
  guard(secret===undefined&&typeof kid==='string'&&/^[\w-]{1,128}$/.test(kid))
  key=p256(raw)
  guard(!createPublicKey(key).equals(publicKey))
 }else guard(typeof secret==='string'&&/^[!-~]{32,256}$/.test(secret)&&!secret.startsWith('sb_')&&
  ![service,hint,env.ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY,env.ISLAND_WORLD_JWT_SECRET,env.ISLAND_SAVE_KEY,env.ISLAND_SAVE_PREVIEW_KEY].includes(secret))
 function issue(a,g){
  const now=Math.floor(Date.now()/1000),exp=g?.claims?.exp,ticket=g?.claims?.island_rt_ticket
  guard(a.generation===1&&accountUuid(ticket)&&accountUuid(a.accountId)&&Number.isSafeInteger(exp)&&
   exp>now+6&&exp<=now+20&&exp*1000<=a.expires&&exp*1000<=a.until)
  guard((a.worldId==='dkrc'&&[0,1].includes(a.role))||(a.worldId==='janghowon'&&a.role===2))
  const claims={role:'authenticated',aud:'authenticated',sub:a.accountId,island_rt_version:'2',island_rt_env:'preview',
   island_rt_world:a.worldId,island_rt_seat:a.role,island_rt_generation:1,island_rt_ticket:ticket,exp}
  guard(isDeepStrictEqual(claims,g.claims)&&memberTopicReceiver(a.worldId,a.role).install(g))
  const topic='island-member-v2:preview:'+a.worldId+':'+a.role+':1:'+ticket
  guard(g.writeTopic===topic&&g.peers.some(p=>p.topic===topic&&p.expires===exp))
  const header=key?{alg:'ES256',typ:'JWT',kid}:{alg:'HS256',typ:'JWT'}
  const content=encode(header)+'.'+encode({...claims,iat:now})
  const sig=key?sign('sha256',Buffer.from(content),{key,dsaEncoding:'ieee-p1363'}):
   createHmac('sha256',secret).update(content).digest()
  return {topic,token:content+'.'+sig.toString('base64url'),expires:exp*1000}
 }
 function checkHint(h){
  guard(h&&Object.keys(h).length===2&&/^[\w-]{1,256}$/.test(h.payload)&&/^[\w-]{86}$/.test(h.signature))
  const context=JSON.stringify(['island-checkpoint-hint-v1','dkrc',0,1,h.payload])
  guard(verify('sha256',Buffer.from(context),{key:publicKey,dsaEncoding:'ieee-p1363'},Buffer.from(h.signature,'base64url')))
  const p=JSON.parse(Buffer.from(h.payload,'base64url').toString('utf8')),now=Date.now()
  guard(Object.keys(p).length===4&&p.v===1&&p.serial===2&&Number.isSafeInteger(p.issued)&&p.issued<=now&&
   Number.isSafeInteger(p.expires)&&p.expires>now&&p.expires<=p.issued+2000)
 }
 return {service,publishable,privateKey,issue,checkHint}
}
