// DRAFT: isolated preview admission adapter. No API imports, no network URL,
// no actual login or profile writes; dependency-injected lease RPC only.
import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto'
const role=r=>Number.isInteger(r)&&r>=0&&r<=3
const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s)
const equal=(a,b)=>Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
export function createLegacySeatGuard({scope,key,credentialContext,rpc,now=Date.now,nonce=randomUUID}){
 if(scope!=='preview'||process.env.VERCEL_ENV==='production'||!(/^[0-9a-f]{64}$/).test(key??'')||typeof credentialContext!=='string'||credentialContext.length<16||typeof rpc!=='function')throw Error('Legacy seat guard unavailable')
 // Server-derived context includes current owner and guest credential versions.
 const sign=payload=>createHmac('sha256',key).update(JSON.stringify(['legacy-seat-lease-draft-v1',scope,credentialContext,payload])).digest('base64url')
 function token(member){const payload=[member.role,member.nonce,member.generation,member.expires].join('.');return 'l1.'+payload+'.'+sign(payload)}
 function verify(header){
  if(typeof header!=='string')return null
  const m=/^Bearer l1\.([0-3])\.([0-9a-f-]{36})\.(\d{1,15})\.(\d{1,16})\.([\w-]{43})$/.exec(header)
  if(!m)return null
  const [,r,session,g,exp,sig]=m,generation=Number(g),expires=Number(exp),player=Number(r)
  if(!role(player)||!uuid(session)||generation<1||!Number.isSafeInteger(generation)||!Number.isSafeInteger(expires)||expires<=now()||!equal(sign([r,session,g,exp].join('.')),sig))return null
  return {role:player,nonce:session,generation,expires}
 }
 const request=(member,operation)=>rpc({p_access_key:key,p_seat:member.role,p_session:member.nonce,p_generation:member.generation??null,p_operation:operation})
 const denied=status=>({ok:false,status})
 async function claim(authenticatedRole){
  // Must be supplied only after existing owner/guest password/role check.
  // Client body is never a source of role authorization or nonce.
  if(!role(authenticatedRole))return denied(401)
  const member={role:authenticatedRole,nonce:nonce(),expires:now()+86400000}
  if(!uuid(member.nonce)||!Number.isSafeInteger(member.expires))return denied(503)
  try{
   const reply=await request(member,'claim')
   if(reply?.ok===false)return denied(409)
   if(reply?.ok!==true||!Number.isSafeInteger(reply.generation)||reply.generation<1)return denied(503)
   member.generation=reply.generation
   return {ok:true,status:200,token:token(member),role:member.role,generation:member.generation}
  }catch{return denied(503)}
 }
 async function operation(header,op){
  if(!['check','renew','release'].includes(op))return denied(400)
  const member=verify(header);if(!member)return denied(401)
  try{
   const reply=await request(member,op)
   if(reply?.ok===false)return denied(409)
   if(reply?.ok!==true||reply.generation!==member.generation)return denied(503)
   return {ok:true,status:200,role:member.role,generation:member.generation,member}
  }catch{return denied(503)}
 }
 return {claim,operation}
}
