import {DatabaseSync} from 'node:sqlite'
import {actualCatalog} from './actual-catalog.mjs'
import {fresh,valid,propose,redeem,ledger,regrowth} from './rules.mjs'
import {verifyWorldSession,leaseDecision,LEASE_MS,WORLD_SEATS,isPilotWorld} from '../../../server/world-membership.js'
import {settlement} from '../../../src/world/land/settlement.ts'

// Local-only, preview/test synthetic accounts. No hosted API, no production
// account access. DB is one transaction so stock, receipt and claim agree.
const safe=n=>Number.isSafeInteger(n)&&n>=0
const finitePose=p=>p&&typeof p.region==='string'&&safe(p.seed)&&Number.isFinite(p.x)&&Number.isFinite(p.z)
export function actualResourceStore(path,{key,env='test',cutoff=Date.now(),sites=actualCatalog()}={}){
 if(process.env.VERCEL_ENV==='production'||!['preview','test'].includes(env))throw Error('Local prototype forbidden in production')
 if(!/^[a-f0-9]{64}$/.test(key??'')||!safe(cutoff)||!safe(cutoff+regrowth.tree))throw Error('Trusted local config required')
 const worlds=Object.entries(WORLD_SEATS).filter(([id])=>isPilotWorld(id)),catalog=sites.entries
 const db=new DatabaseSync(path)
 db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS actual_resources (scope TEXT PRIMARY KEY, serial INTEGER NOT NULL, body TEXT NOT NULL)')
 const init=db.prepare('INSERT OR IGNORE INTO actual_resources VALUES(?,0,?)'),read=db.prepare('SELECT serial,body FROM actual_resources WHERE scope=?'),write=db.prepare('UPDATE actual_resources SET serial=?,body=? WHERE scope=? AND serial=?')
 for(const [world,seats] of worlds){
  // Migration quarantine covers every old private cooldown (maximum 1 hour).
  // Existing private inventories and cooldowns are not rewritten or credited.
  const initial=fresh(seats,catalog)
  init.run(env+':'+world,JSON.stringify({fingerprint:sites.fingerprint,availableAt:cutoff+regrowth.tree,world:initial,accounts:initial.receipts.map(()=>{
   const home=settlement(null);home.axe=true
   home.cut[0]=cutoff+regrowth.tree;home.forage={flower:2,mushroom:1,picked:{7:cutoff+regrowth.flower},timber:Array(8).fill(0)}
   return {home,ack:ledger(),pose:null,lease:null}
  })}))
 }
 function transact(header,command,now=Date.now(),trustedPose){
  const member=verifyWorldSession(header,key,env,now)
  if(!member||!safe(now))return {status:401}
  const scope=env+':'+member.world
  db.exec('BEGIN IMMEDIATE')
  try{
   const stored=read.get(scope),data=JSON.parse(stored.body),account=data.accounts[member.role]
   if(data.fingerprint!==sites.fingerprint||!valid(data.world,catalog,WORLD_SEATS[member.world]))throw Error('Catalog/state changed; require explicit migration')
   let dirty=false,changed=false,status=200
   const op=command?.op
   const clean=command&&typeof command==='object'&&Object.keys(command).length===1
   if(op==='lease'&&clean){
    const decision=leaseDecision(account.lease,member,now)
    if(!['claim','renew'].includes(decision))status=409
    else{if(decision==='claim')account.pose=null;account.lease={world:member.world,role:member.role,session:member.session,until:now+LEASE_MS};dirty=true}
   }else if(account.lease?.session!==member.session||account.lease.until<=now)status=409
   else if(trustedPose!==undefined){
    // Called only by the trusted synthetic movement harness, never by public input.
    if(!finitePose(trustedPose)||![...catalog.values()].some(s=>s.region===trustedPose.region&&s.seed===trustedPose.seed))status=400
    else{account.pose={...trustedPose};dirty=true}
   }else if(op==='read'&&clean){}
   else if(op==='take'){
    if(now<data.availableAt)status=423
    else{
     const next=propose(data.world,catalog,member.role,command,account,now)
     if(!next)status=409
     else{
      const credited=redeem(account.home,account.ack,next.receipts[member.role])
      if(!credited)throw Error('Invalid receipt')
      Object.assign(account,credited);data.world=next;dirty=changed=true
     }
    }
   }else status=400
   if(dirty&&write.run(stored.serial+1,JSON.stringify(data),scope,stored.serial).changes!==1)throw Error('Transaction conflict')
   db.exec('COMMIT')
   // No other seat's private account, receipt, coordinates or lease exposed.
   return status===200?{status,changed,availableAt:data.availableAt,resources:data.world.resources,revision:data.world.revision,receipt:data.world.receipts[member.role],home:account.home}:{status}
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {request:(header,command,now)=>transact(header,command,now),trustedMove:(header,pose,now)=>transact(header,{op:'internal'},now,pose),close:()=>db.close()}
}
