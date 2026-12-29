// Local opt-in authority wrapper. No live route or provider credential.
// Key is independent of account admission/Realtime signing secrets.
import {sign,createPublicKey} from 'node:crypto'
import {validAccountSeat} from '../account-preview-token.js'
const same=(a,b)=>a&&b&&a.accountId===b.accountId&&a.worldId===b.worldId&&a.role===b.role&&a.nonce===b.nonce&&a.generation===b.generation
const positive=n=>Number.isSafeInteger(n)&&n>0
export function checkpointProofAuthority({handle,verify,privateKey,hintOnly=false,clock=Date.now,env=process.env}){
 if(typeof handle!=='function'||typeof verify!=='function'||privateKey?.asymmetricKeyType!=='ec'||privateKey.asymmetricKeyDetails?.namedCurve!=='prime256v1')throw Error('Proof authority dependencies')
 const allowed=()=>env.VERCEL_ENV==='preview'&&env.ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT==='1'&&process.env.VERCEL_ENV!=='production'
 const publicKey=createPublicKey(privateKey).export({format:'jwk'})
 async function move(header,command){
  if(!allowed())return {status:404,data:null}
  const actor=verify(header,clock())
  const result=await handle(header,command)
  // The authority itself checks bounded input, elapsed server time, terrain,
  // CAS and active lease. No proof on read/start, denial or retry/replay.
  if(result.status!==200||command?.op!=='batch'||result.data?.replayed!==false)return result
  const p=result.data,now=clock(),live=verify(header,now)
  if(!same(actor,live)||!validAccountSeat(actor.worldId,actor.role)||!positive(actor.generation)||actor.expires<=now||
   p.mode!=='field'||p.trip!==null||!permitted(p.region)||p.seed!==0||p.nextSequence!==command.sequence+1||!positive(p.checkpointRevision)||![p.x,p.y,p.z,p.yaw].every(Number.isFinite))return result
  try{
   const body={zone:p.region,seed:p.seed,x:p.x,y:p.y,z:p.z,yaw:p.yaw,wave:false,action:'',age:0}
   const data={v:1,worldId:actor.worldId,role:actor.role,generation:actor.generation,serial:p.checkpointRevision,issued:now,expires:Math.min(actor.expires,now+2000),body}
   // Privacy-first invalidation has no coordinates or account/seat fields in
   // its payload: the verified topic supplies scope to signature verification.
   const raw=hintOnly?{v:1,serial:data.serial,issued:data.issued,expires:data.expires}:data
   const payload=Buffer.from(JSON.stringify(raw)).toString('base64url')
   const context=hintOnly?JSON.stringify(['island-checkpoint-hint-v1',actor.worldId,actor.role,actor.generation,payload]):'island-checkpoint-v1.'+payload
   const signature=sign('sha256',Buffer.from(context),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url')
   return {status:200,data:{...p,[hintOnly?'checkpointHint':'checkpointProof']:{payload,signature}}}
  }catch{return result} // a post-CAS signing failure never retries a write
 }
 const permitted=region=>region==='home'||region==='lava'&&hintOnly&&env.ISLAND_LOCAL_VOYAGE==='1'&&
  env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT==='1'&&!env.VERCEL&&!process.env.VERCEL&&!process.env.VERCEL_ENV&&process.env.NODE_ENV!=='production'
 return {move,publicKey}
}
