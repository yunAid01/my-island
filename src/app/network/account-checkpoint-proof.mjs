const capacities={dkrc:5,janghowon:4,healing:4,boksul:2}
const exact=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x))
const positive=n=>Number.isSafeInteger(n)&&n>0
const safeBase64=(s,max)=>typeof s==='string'&&s.length<=max&&/^[A-Za-z0-9_-]+$/.test(s)
const bytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const homeBody=b=>exact(b,['zone','seed','x','y','z','yaw','wave','action','age'])&&b.zone==='home'&&b.seed===0&&b.wave===false&&b.action===''&&b.age===0&&
 [b.x,b.y,b.z,b.yaw].every(Number.isFinite)&&Math.abs(b.x)<1000&&Math.abs(b.y)<100&&Math.abs(b.z)<1000&&Math.abs(b.yaw)<=Math.PI+1e-6
// Trusted public key comes from the authenticated same-origin control plane,
// never a peer message. Proof expires rapidly; not authorization to act.
async function importTrustedKey(publicKey,worldId){
 if(!Object.hasOwn(capacities,worldId)||!exact(publicKey,['kty','x','y','crv'])||publicKey.kty!=='EC'||publicKey.crv!=='P-256'||!safeBase64(publicKey.x,43)||!safeBase64(publicKey.y,43))throw Error('Invalid checkpoint proof key')
 return crypto.subtle.importKey('jwk',publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
}
export async function checkpointProofVerifier(publicKey,worldId,{clock=Date.now}={}){
 const key=await importTrustedKey(publicKey,worldId)
 return async proof=>{
  if(!exact(proof,['payload','signature'])||!safeBase64(proof.payload,1300)||!safeBase64(proof.signature,86))return null
  try{
   if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes(proof.signature),new TextEncoder().encode('island-checkpoint-v1.'+proof.payload)))return null
   const p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes(proof.payload))),now=clock()
   if(!exact(p,['v','worldId','role','generation','serial','issued','expires','body'])||p.v!==1||p.worldId!==worldId||!Number.isInteger(p.role)||p.role<0||p.role>=capacities[worldId]||
    !positive(p.generation)||!positive(p.serial)||!positive(p.issued)||!positive(p.expires)||p.issued>now||p.expires<=now||p.expires>p.issued+2000||!homeBody(p.body))return null
   return p
  }catch{return null}
 }
}

// A valid hint cannot contain a pose or render authority. Its signature is
// bound to the expected world/seat/generation from the trusted manifest.
export async function checkpointHintVerifier(publicKey,worldId,{clock=Date.now}={}){
 const key=await importTrustedKey(publicKey,worldId)
 return async (proof,role,generation)=>{
  if(!Number.isInteger(role)||role<0||role>=capacities[worldId]||!positive(generation)||!exact(proof,['payload','signature'])||!safeBase64(proof.payload,256)||!safeBase64(proof.signature,86))return null
  try{
   const context=JSON.stringify(['island-checkpoint-hint-v1',worldId,role,generation,proof.payload])
   if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes(proof.signature),new TextEncoder().encode(context)))return null
   const p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes(proof.payload))),now=clock()
   if(!exact(p,['v','serial','issued','expires'])||p.v!==1||!positive(p.serial)||!positive(p.issued)||!positive(p.expires)||p.issued>now||p.expires<=now||p.expires>p.issued+2000)return null
   return p
  }catch{return null}
 }
}
