import {catalog,fresh,ledger,valid,propose,redeem} from '../../../server/resource-rules.js'
import frozen from '../../../server/resource-catalog-v1.json' with {type:'json'}
import {worlds} from './catalog.mjs'
const sites=catalog(frozen.sites)
const safe=n=>Number.isSafeInteger(n)&&n>=0
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
// Reuse actual frozen resource IDs and existing authoritative domain reducer.
// The hosted v1 API is four-seat only; a fifth ledger is appended strictly
// inside this disabled adapter. Never change hosted flags or schema.
export function createResourceLedger(db,{assets,setAssets,poseFor}){
 const sql=s=>db.prepare(s)
 function state(m){
  const saved=sql('select state from pilot_resources where world=?').get(m.worldId)
  const seats=worlds[m.worldId].members.length
  const value=saved?JSON.parse(saved.state):fresh(Math.min(seats,4),sites)
  if(!saved&&seats===5)value.receipts.push(ledger())
  if(!valid(value,sites,seats))throw Error('Invalid synthetic resource state')
  return value
 }
 function view(m){
  const r=state(m)
  return {revision:r.revision,resources:r.resources,receipt:r.receipts[m.role]}
 }
 function take(m,cmd,now){
  if(!exact(cmd,['op','id','generation'])||cmd.op!=='take'||typeof cmd.id!=='string'||!safe(cmd.generation))return null
  const old=sql('select receipt from pilot_claim where world=? and account=? and site=? and generation=?')
   .get(m.worldId,m.accountId,cmd.id,cmd.generation)
  if(old)return {replayed:true,assets:assets(m),resources:view(m)}
  const world=state(m),account=assets(m)
  const next=propose(world,sites,m.role,cmd,{home:account.state,pose:poseFor(m)},now)
  if(!next)return null
  const credited=redeem(account.state,world.receipts[m.role],next.receipts[m.role])
  if(!credited)throw Error('Credit failed')
  const record={revision:account.revision+1,state:credited.home}
  // Caller owns a single SQLite transaction. Injecting a failure after either
  // write necessarily rolls back shared cooldown, personal credit and receipt.
  setAssets(m,record)
  sql('insert into pilot_resources values(?,?) on conflict(world) do update set state=excluded.state').run(m.worldId,JSON.stringify(next))
  sql('insert into pilot_claim values(?,?,?,?,?)').run(m.worldId,m.accountId,cmd.id,cmd.generation,JSON.stringify(next.receipts[m.role]))
  return {replayed:false,assets:record,resources:view(m)}
 }
 return {view,take}
}
