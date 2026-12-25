// The legacy Kkuik seat and storage protocols remain unchanged. New-world
// admission uses individual invitations, a world-scoped session, and a DB lease.
import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto'

export const WORLD_IDS=Object.freeze(['kkuik','gang-park-park-min','hyoseon-hyerin'])
export const WORLD_SEATS=Object.freeze({'kkuik':2,'gang-park-park-min':4,'hyoseon-hyerin':3})
export const LEASE_MS=45_000
export const POSE_INTERVAL_MS=500
const validKey=key=>typeof key==='string'&&/^[0-9a-f]{64}$/.test(key)
const environments=new Set(['production','preview','test'])
const canUse=(key,env,world,role)=>validKey(key)&&environments.has(env)&&isPilotWorld(world)&&validWorldSeat(world,role)
const mac=(key,context,parts)=>createHmac('sha256',key).update(JSON.stringify([context,...parts])).digest('base64url')
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
export const isPilotWorld=world=>world===WORLD_IDS[1]||world===WORLD_IDS[2]
export const validWorldSeat=(world,role)=>WORLD_IDS.includes(world)&&Number.isInteger(role)&&role>=0&&role<WORLD_SEATS[world]
export function invitation(key,env,world,role){
 if(!canUse(key,env,world,role))return null
 return mac(key,'world-invitation-v1',[env,world,role]).slice(0,32)
}
export function invitedSeat(key,env,world,code){
 if(typeof code!=='string'||!isPilotWorld(world))return null
 for(let role=0;role<WORLD_SEATS[world];role++){
  const expected=invitation(key,env,world,role)
  if(expected&&equal(code,expected))return role
 }
 return null
}
export function issueWorldSession(key,env,world,role,now=Date.now(),session=randomUUID()){
 if(!canUse(key,env,world,role)||!Number.isSafeInteger(now)||now<0||!Number.isSafeInteger(now+86400000)||!validSessionId(session))return null
 const payload=[world,role,session,now+86400000].join('.')
 return 'w1.'+payload+'.'+mac(key,'world-session-v1',[env,payload])
}
const validSessionId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
export function verifyWorldSession(header,key,env,now=Date.now()){
 if(!validKey(key)||!environments.has(env)||typeof header!=='string'||!Number.isSafeInteger(now))return null
 const match=/^Bearer w1\.([a-z-]+)\.([0-3])\.([0-9a-f-]{36})\.(\d{1,16})\.([\w-]{43})$/.exec(header)
 if(!match)return null
 const [,world,r,session,exp,signature]=match,role=Number(r)
 const expires=Number(exp)
 if(!canUse(key,env,world,role)||!validSessionId(session)||!Number.isSafeInteger(expires)||expires<=now)return null
 if(!equal(signature,mac(key,'world-session-v1',[env,[world,r,session,exp].join('.')])))return null
 return {world,role,session,expires}
}
// Enforce one active lease per world/seat. This pure predicate is exercised
// locally; real admission must be atomic in the database (not process memory).
export function leaseDecision(current,request,now){
 if(!request||!isPilotWorld(request.world)||!validWorldSeat(request.world,request.role)||!validSessionId(request.session)||!Number.isSafeInteger(now)||now<0)return 'invalid'
 if(!current)return 'claim'
 if(current.world!==request.world||current.role!==request.role||!validSessionId(current.session)||!Number.isSafeInteger(current.until))return 'invalid'
 if(current.until<=now)return 'claim'
 return current.session===request.session?'renew':'busy'
}
// Sender plus N-1 deliveries counts N events per broadcast.
export function poseTraffic(occupancies,interval=POSE_INTERVAL_MS){
 if(!Array.isArray(occupancies)||!Number.isFinite(interval)||interval<1||occupancies.some(n=>!Number.isInteger(n)||n<0||n>4))return null
 return occupancies.reduce((sum,n)=>sum+n*n*1000/interval,0)
}