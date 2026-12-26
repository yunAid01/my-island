import {DatabaseSync} from 'node:sqlite'
import {schema,transaction} from './durable-schema.mjs'
import {worlds} from './catalog.mjs'
import {createResourceLedger} from './durable-world-resources.mjs'

const leaseMs=45_000
const safe=n=>Number.isSafeInteger(n)&&n>=0
const json=value=>JSON.stringify(value)
const read=row=>row?{revision:row.revision,state:JSON.parse(row.state)}:null
// Local test adapter. No endpoint, no real account password or legacy rows.
// A single active session per account prevents duplication during world travel.
export function durableWorldStore(path,admission,{clock=Date.now,poseFor}={}){
 if(process.env.VERCEL_ENV==='production'||typeof path!=='string'||!admission?.verify||typeof poseFor!=='function')
  throw Error('Local-only world storage')
 const db=new DatabaseSync(path);db.exec('PRAGMA busy_timeout=3000; '+schema)
 const sql=s=>db.prepare(s),tx=run=>transaction(db,run)
 const member=header=>admission.verify(header)
 const revoked=nonce=>!!sql('select nonce from pilot_revoked where nonce=?').get(nonce)
 const active=(m,now)=>m&&!revoked(m.nonce)&&!!sql('select account from pilot_lease where account=? and world=? and seat=? and nonce=? and until_ms>?')
  .get(m.accountId,m.worldId,m.role,m.nonce,now)
 function claim(header){
  const m=member(header),now=clock()
  if(!m||!safe(now))return false
  return tx(()=>{
   sql('delete from pilot_revoked where until_ms<=?').run(now)
   if(revoked(m.nonce))return false
   const old=sql('select * from pilot_lease where account=?').get(m.accountId)
   if(old&&old.until_ms>now&&(old.nonce!==m.nonce||old.world!==m.worldId))return false
   sql('delete from pilot_lease where until_ms<=?').run(now)
   const occupied=sql('select account from pilot_lease where world=? and seat=? and until_ms>?').get(m.worldId,m.role,now)
   if(occupied&&occupied.account!==m.accountId)return false
   sql('insert into pilot_lease values(?,?,?,?,?) on conflict(account) do update set world=excluded.world,seat=excluded.seat,nonce=excluded.nonce,until_ms=excluded.until_ms')
    .run(m.accountId,m.worldId,m.role,m.nonce,Math.min(m.expires,now+leaseMs))
   return true
  })
 }
 function release(header){
  const m=member(header),now=clock()
  if(!m)return false
  return tx(()=>{
   if(!active(m,now))return false
   sql('delete from pilot_lease where account=? and nonce=?').run(m.accountId,m.nonce)
   sql('insert into pilot_revoked values(?,?)').run(m.nonce,m.expires)
   return true
  })
 }
 const blank=()=>({revision:0,state:{wood:0,miles:0,axe:true}})
 const assets=m=>read(sql('select revision,state from pilot_assets where account=?').get(m.accountId))??blank()
 const setAssets=(m,record)=>sql('insert into pilot_assets values(?,?,?) on conflict(account) do update set revision=excluded.revision,state=excluded.state')
  .run(m.accountId,record.revision,json(record.state))
 const estate=m=>read(sql('select revision,state from pilot_estate where world=? and account=?').get(m.worldId,m.accountId))??
  {revision:0,state:{house:null,field:[]}}
 function writeEstate(header,expected,state){
  const m=member(header),now=clock()
  if(!m||!safe(expected)||!state||Object.keys(state).length!==2||
   !Object.hasOwn(state,'house')||!Object.hasOwn(state,'field')||
   !(state.house===null||typeof state.house==='string'&&state.house.length<=80)||!Array.isArray(state.field)||
   state.field.length>48||!state.field.every(s=>typeof s==='string'&&s.length<=80))return null
  return tx(()=>{
   if(!active(m,now)||estate(m).revision!==expected)return null
   const record={revision:expected+1,state}
   sql('insert into pilot_estate values(?,?,?,?) on conflict(world,account) do update set revision=excluded.revision,state=excluded.state')
    .run(m.worldId,m.accountId,record.revision,json(state))
   return structuredClone(record)
  })
 }
 const resources=createResourceLedger(db,{assets,setAssets,poseFor})
 return {
  claim,release,
  read(header){
   const m=member(header),now=clock()
   return tx(()=>active(m,now)?{assets:assets(m),estate:estate(m),resources:resources.view(m),
    seats:worlds[m.worldId].members.length}:null)
  },
  take(header,command){
   const m=member(header),now=clock()
   return tx(()=>active(m,now)?resources.take(m,command,now):null)
  },
  writeEstate,close:()=>db.close()
 }
}
