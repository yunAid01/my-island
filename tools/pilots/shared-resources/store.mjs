import {DatabaseSync} from 'node:sqlite'
import {catalog,fresh,valid,propose,redeem,ledger} from './rules.mjs'
import {settlement} from '../../../src/world/land/settlement.ts'
// Synthetic fixtures only: no live database, authentication token or network.
export const groups=Object.freeze({owners:2,guests:2,'gang-park-park-min':4,'hyoseon-hyerin':3})
const fixtureSites=catalog([{region:'home',seed:0,kind:'flower',slot:10,x:5,z:8},
 {region:'home',seed:0,kind:'mushroom',slot:11,x:5,z:8},
 {region:'home',seed:0,kind:'tree',slot:2,x:5,z:8},
 {region:'lava',seed:0,kind:'tree',slot:1,x:5,z:8}])
export const ids=Object.freeze([...fixtureSites.keys()])
function fixture(group){
 const world=fresh(groups[group],fixtureSites)
 return {world,accounts:world.receipts.map(()=>{
  const home=settlement(null);home.axe=true
  // Deliberate legacy state: neither crops nor privately saved cooldowns may disappear.
  home.cut[0]=9999;home.forage={flower:2,mushroom:1,picked:{7:1234567},timber:Array(8).fill(0)}
  return {home,ack:ledger(),pose:{region:'home',seed:0,x:5,z:8}}
 })}
}
export function localResourceStore(path){
 if(process.env.VERCEL_ENV==='production')throw Error('Local pilot forbidden in production')
 const db=new DatabaseSync(path)
 db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS pilot_resources (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)')
 const read=db.prepare('SELECT revision,body FROM pilot_resources WHERE id=?')
 const init=db.prepare('INSERT OR IGNORE INTO pilot_resources VALUES(?,0,?)')
 const update=db.prepare('UPDATE pilot_resources SET revision=?,body=? WHERE id=? AND revision=?')
 for(const group of Object.keys(groups))init.run(group,JSON.stringify(fixture(group)))
 function transact(identity,command,now=Date.now()){
  const {group,seat}=identity
  if(!Object.hasOwn(groups,group)||!Number.isInteger(seat)||seat<0||seat>=groups[group])throw Error('Invalid identity')
  db.exec('BEGIN IMMEDIATE')
  try{
   const stored=read.get(group),data=JSON.parse(stored.body),account=data.accounts[seat]
   if(!valid(data.world,fixtureSites,groups[group])||data.world.revision!==stored.revision)throw Error('Invalid stored resource state')
   let changed=false
   if(command?.op!=='read'){
    const next=propose(data.world,fixtureSites,seat,command,account,now)
    if(next){
     const redeemed=redeem(account.home,account.ack,next.receipts[seat])
     if(!redeemed)throw Error('Invalid reward')
     Object.assign(account,redeemed);data.world=next
     if(update.run(next.revision,JSON.stringify(data),group,stored.revision).changes!==1)throw Error('CAS conflict')
     changed=true
    }
   }
   db.exec('COMMIT')
   return {changed,revision:data.world.revision,now,resources:data.world.resources,
    receipt:data.world.receipts[seat],home:account.home}
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {transact,close:()=>db.close()}
}
