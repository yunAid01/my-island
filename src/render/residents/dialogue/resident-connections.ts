import {islandNow} from '../../../island-time.ts'
import {islandStorage} from '../../online/island-storage.ts'
import {relationshipLedger,relationshipDay,recordGreeting,priorGreeting,type Greetings} from '../../../world/residents/dialogue/resident-relations.ts'
import {groupTalk} from '../../travel/travel-talk-now.ts'
import {overheard} from '../../../world/residents/dialogue/resident-chatter.ts'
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
 const observed=new Set<string>(),lastTalk=new Map<string,string>()
 const stage=(group:readonly number[])=>group.length===2?ledger.stage(group[0]!,group[1]!):3
 return {
  stage,
  // Pairs who hardly know each other keep to polite words. Once they are
  // friends the big book opens, with these short scripts still among it.
  listen(group:readonly number[],cycle:number,seconds=0,place?:string){
   if(stage(group)>=3&&(place||Math.random()>.16)){
    const talk=groupTalk('home',group,cycle,seconds,place)
    if(talk.length)return talk
   }
   const key=[...group].sort().join('-');let lines=overheard(group,cycle,stage(group))
   const signature=()=>lines.slice(0,-1).map(line=>line.text).join('|')
   if(lastTalk.get(key)===signature())lines=overheard(group,cycle,stage(group),1)
   lastTalk.set(key,signature());return lines
  },
  observe(groups:readonly {members:readonly number[]}[],now=islandNow()){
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
  greet(actor:number|undefined,id:string,now=islandNow()){
   if(actor===undefined)return
   const name=String(actor),when=priorGreeting(greetings,name,id,now)
   greetings=recordGreeting(greetings,name,id,now);write(greetingKey,greetings)
   if(when)return when+' 인사해 줬었지? 또 만나니까 반갑다.'
  }
 }
}
