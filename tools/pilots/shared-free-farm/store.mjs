import {DatabaseSync} from 'node:sqlite'
import {settlement} from '../../../src/world/settlement.ts'
import {emptySharedFreeField,proposeFreeField,validSharedFreeField} from '../../../src/world/farming/shared-free-field.ts'
import {emptyFreeLedger,reconcileFreeLedger} from '../../../src/world/farming/shared-free-ledger.ts'
import {tendFree} from '../../../src/world/farming/free-farm.ts'

// Synthetic local DB only. No import into production APIs or the game bundle.
export const groups=Object.freeze({owners:2,guests:2,'gang-park-park-min':4,'hyoseon-hyerin':3})
const spot={x:-30,z:-39}
function fixture(group){
 const field=emptySharedFreeField(groups[group])
 const accounts=field.ledgers.map((_,seat)=>{
  const home=settlement(null)
  home.seeds=[2,2,2,2];home.can=true
  if(!tendFree(home,'home',0,spot,'dig',0,1)||!tendFree(home,'home',0,spot,'plant',seat,1))throw Error('Invalid fixture')
  return {home,ack:emptyFreeLedger()}
 })
 return {field,accounts}
}
export function localFarmStore(path){
 if(process.env.VERCEL_ENV==='production')throw Error('Local pilot forbidden in production')
 const db=new DatabaseSync(path)
 db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS pilot_world (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)')
 const read=db.prepare('SELECT revision,body FROM pilot_world WHERE id=?')
 const init=db.prepare('INSERT OR IGNORE INTO pilot_world VALUES(?,0,?)')
 const update=db.prepare('UPDATE pilot_world SET revision=?,body=? WHERE id=? AND revision=?')
 for(const group of Object.keys(groups))init.run(group,JSON.stringify(fixture(group)))
 function transact(identity,command,now=Date.now()){
  const {group,seat}=identity
  if(!Object.hasOwn(groups,group)||!Number.isInteger(seat)||seat<0||seat>=groups[group])throw Error('Invalid identity')
  db.exec('BEGIN IMMEDIATE')
  try{
   const stored=read.get(group),data=JSON.parse(stored.body),account=data.accounts[seat]
   if(!validSharedFreeField(data.field)||data.field.revision!==stored.revision)throw Error('Invalid stored field')
   let changed=false
   if(command.op!=='read'){
    const next=proposeFreeField(data.field,seat,command,account,now)
    if(next){
     const ack=reconcileFreeLedger(account.home,account.ack,next.ledgers[seat])
     if(!ack)throw Error('Receipt rejected')
     account.ack=ack;data.field=next
     if(update.run(next.revision,JSON.stringify(data),group,stored.revision).changes!==1)throw Error('CAS conflict')
     changed=true
    }
   }
   db.exec('COMMIT')
   return {changed,revision:data.field.revision,now,plots:data.field.plots,privatePlots:account.home.freePlots??[],
    seeds:account.home.seeds,stock:account.home.stock,miles:account.home.miles,harvested:account.home.harvested}
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {transact,close:()=>db.close()}
}
