// One four-world village in memory: parallel requests truly collide, and time only moves when told.
import {fourHunt} from '../../server/four-worlds/hunt.js'
import {huntCatalog} from '../../server/hunt-preview.js'
import {initialAccountProfile} from '../../server/account-profile-fields.js'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
export const big=huntCatalog.find(m=>m.region==='lava'&&m.hp===12),small=huntCatalog.find(m=>m.region==='lava'&&m.hp===3)
export const attack=(sequence,m=big,generation=0)=>({op:'attack',region:m.region,slot:m.slot,generation,sequence})
export const hp=(r,m=big)=>r.data.monsters.find(x=>x.region===m.region&&x.slot===m.slot)
export function fixture(){
 let now=1e12,lose=false
 const docs=new Map(),stats={conflicts:0,reads:[]}
 const at=(m,n)=>n==='hunt'?m.world+'/hunt':m.world+'/'+m.account
 // Reads and commits are separate turns, so parallel callers truly collide.
 async function transact(_key,m,{read=[],peek=[]},apply){
  for(let i=0;i<20;i++){
   const got={}
   await Promise.resolve()
   for(const r of read){
    const n=r.name??r,doc=structuredClone(docs.get(at(m,n))??{revision:0,state:null})
    got[n]=r.path?{revision:doc.revision,state:doc.state?.[r.path[0]]??null}:doc
   }
   for(const n of peek)got[n]={revision:docs.get(at(m,n))?.revision??0}
   stats.reads.push(read)
   await new Promise(setImmediate)
   const {write,result}=apply(got)
   if(!write)return result
   if(Object.keys(write).some(n=>(docs.get(at(m,n))?.revision??0)!==got[n].revision)){stats.conflicts++;continue}
   for(const [n,state] of Object.entries(write))docs.set(at(m,n),{revision:got[n].revision+1,state:structuredClone(state)})
   if(lose){lose=false;throw Error('reply lost')}
   return result
  }
  throw Error('busy')
 }
 function member(world,role,{near=big,tool='sword',gear=[0,0,0]}={}){
  const m={world,role,account:fourWorlds[world].members[role],session:'s'+role,four:true},p=initialAccountProfile(role%2)
  p.tool=tool;p.home.gear=gear;p.home.miles=2000;p.spot={zone:near.region,seed:0,x:near.x,z:near.z,yaw:0}
  docs.set(at(m,'save'),{revision:1,state:p})
  return m
 }
 const run=(m,c)=>fourHunt('k',m,c,{transact,now:()=>now,random:()=>.5})
 return {docs,stats,member,run,advance:n=>now+=n,lose:()=>{lose=true},at,now:()=>now}
}
