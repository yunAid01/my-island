import {accountPreviewConfig,accountPreviewRpc} from './account-preview-rpc.js'
import {verifyAccountPreview,accountWorldCapacity,validAccountSeat} from './account-preview-token.js'
import {walkingGround,regions,pass} from './account-movement/peer-ground-runtime.mjs'
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const positive=n=>Number.isSafeInteger(n)&&n>0
const fail=status=>({status,data:null})
// Only a service-authorized read of the checked movement row. No pose,
// appearance, action, packet queues, inventory or client position accepted.
export function accountPeerSnapshot({verify,rpc,clock=Date.now,env=process.env}){
 if(typeof verify!=='function'||typeof rpc!=='function')throw Error('Missing peer authority')
 return async(header,command)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT!=='1'||env.ISLAND_ACCOUNT_CHECKPOINT_PILOT!=='1')return fail(404)
  if(!exact(command,['op'])||command.op!=='account-peers')return fail(400)
  const start=clock(),m=verify(header,start)
  if(!m||!validAccountSeat(m.worldId,m.role)||!positive(m.generation)||m.expires<=start)return fail(401)
  try{
   const r=await rpc('peers',{p_nonce:m.nonce}),i=r?.identity,now=clock()
   if(i?.accountId!==m.accountId||i.worldId!==m.worldId||i.role!==m.role||i.nonce!==m.nonce||i.generation!==m.generation)return fail(403)
   const cap=accountWorldCapacity[m.worldId]
   if(r.capacity!==cap||!positive(r.until)||r.until<=now||r.until>now+2000||r.until>m.expires||!Array.isArray(r.peers)||r.peers.length>=cap||new Set(r.peers.map(p=>p?.role)).size!==r.peers.length)return fail(503)
   const peers=[];let until=r.until
   for(const p of r.peers){
    if(!exact(p,['role','generation','serial','at','until','point'])||!validAccountSeat(m.worldId,p.role)||p.role===m.role||!positive(p.generation)||!positive(p.serial)||!positive(p.at)||p.at>now||!positive(p.until)||p.until>now+45000)return fail(503)
    // The latest server checkpoint stays visible while its exact lease is
    // active, even when idle. No movement/action freshness is inferred.
    // A slow reply may outlive a peer's lease: omit that peer.
    if(p.until<=now)continue
    const q=p.point
    if(!exact(q,['region','seed','x','y','z','yaw'])||!regions.includes(q.region)||q.seed!==0||![q.x,q.y,q.z,q.yaw].every(Number.isFinite)||Math.abs(q.yaw)>Math.PI+1e-6||
      !pass(q.region,q.x,q.z,env.ISLAND_ACCOUNT_HOME_NAVIGATION_PILOT==='1'?m.worldId:undefined)||Math.abs((walkingGround(q.region,q.seed,q.x,q.z)??Infinity)-q.y)>.001)return fail(503)
    until=Math.min(until,p.until)
    peers.push({role:p.role,generation:p.generation,serial:p.serial,body:{zone:q.region,seed:q.seed,x:q.x,y:q.y,z:q.z,yaw:q.yaw,wave:false,action:'',age:0}})
   }
   // A short TTL is an observation deadline, not an extension of the lease.
   return {status:200,data:{worldId:m.worldId,capacity:cap,role:m.role,generation:m.generation,until,peers}}
  }catch(e){return fail(e?.kind==='denied'?403:503)}
 }
}
export async function accountPeerSnapshotRequest(req,res,body,env=process.env){
 if(env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT!=='1'||env.ISLAND_ACCOUNT_CHECKPOINT_PILOT!=='1'||process.env.VERCEL_ENV==='production')return res.status(404).end()
 const config=accountPreviewConfig(env)
 if(!config||config.origin!=='https://mlmbhuvndgqysjeqlehm.supabase.co')return res.status(503).end()
 const read=accountPeerSnapshot({verify:(header,now)=>verifyAccountPreview(header,config,now),rpc:accountPreviewRpc(config),env})
 const {status,data}=await read(req.headers?.authorization,body)
 return res.status(status).end(data===null?undefined:JSON.stringify(data))
}
