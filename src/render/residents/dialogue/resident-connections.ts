import {islandStorage} from '../../island-storage.ts'
import {relationshipLedger,relationshipDay,recordGreeting,priorGreeting,type Greetings} from '../../../world/residents/dialogue/resident-relations.ts'
const relationKey='kkuik.resident-pairs.v1',greetingKey='kkuik.resident-greetings.v1'
function read(key:string):unknown{
 try{return JSON.parse(islandStorage.getItem(key)??'{}')}catch{return {}}
}
function write(key:string,value:unknown){
 try{islandStorage.setItem(key,JSON.stringify(value))}catch{/* Session-only when storage is blocked. */}
}
export function residentConnections(){
 const ledger=relationshipLedger(read(relationKey))
 const saved=read(greetingKey)
 let greetings:Greetings=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved as Greetings:{}
 let lastDay=-1
 const observed=new Set<string>()
 return {
  stage:(group:readonly number[])=>group.length===2?ledger.stage(group[0]!,group[1]!):3,
  observe(groups:readonly {members:readonly number[]}[],now=Date.now()){
   const today=relationshipDay(now)
   if(today!==lastDay){observed.clear();lastDay=today}
   let changed=false
   for(const {members} of groups){
    const key=[...members].sort().join('-')
    if(observed.has(key))continue
    observed.add(key);changed=ledger.observe(members,today)||changed
   }
   if(changed)write(relationKey,ledger.snapshot())
  },
  greet(actor:number|undefined,id:string,now=Date.now()){
   if(actor===undefined)return
   const name=String(actor),when=priorGreeting(greetings,name,id,now)
   greetings=recordGreeting(greetings,name,id,now);write(greetingKey,greetings)
   if(when)return when+' 인사해 줬었지? 또 만나니까 반갑다.'
  }
 }
}
