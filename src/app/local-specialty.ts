import {localAdventure} from '../world/monsters/local-monster-loot.ts'
import {craftSpecialty,equippedSpecialty,specialty,craftKinds,type Specialty,type CraftKind} from '../world/gear-dungeon/specialty-craft.ts'
import {islandIds,tiers,type Tier} from '../world/gear-dungeon/gear.ts'
import {logBook} from '../world/nature/forage.ts'
import type {Settlement} from '../world/land/settlement.ts'
type Snapshot=Pick<Parameters<typeof craftSpecialty>[0],'revision'|'owned'|'equipped'>
const empty=():Snapshot=>({revision:0,owned:[],equipped:{}})
const safe=(id:string)=>{const [prefix,island,kind,n]=id.split(':');return prefix==='pilot-specialty'&&islandIds.includes(island as typeof islandIds[number])&&craftKinds.includes(kind as CraftKind)&&tiers.includes(Number(n) as Tier)&&id===specialty({island:island as typeof islandIds[number],kind:kind as CraftKind,tier:Number(n) as Tier}).id}
export function readSpecialty(v:unknown):Snapshot{
 if(!v||typeof v!=='object')return empty()
 const s=v as Snapshot
 if(!Number.isSafeInteger(s.revision)||s.revision<0||!Array.isArray(s.owned)||s.owned.length>720||s.owned.some(id=>typeof id!=='string'||!safe(id))||new Set(s.owned).size!==s.owned.length||!s.equipped||typeof s.equipped!=='object')return empty()
 const equipped:Snapshot['equipped']=Object.fromEntries(Object.entries(s.equipped).filter(([k,id])=>typeof id==='string'&&s.owned.includes(id)&&id.split(':')[2]===k&&craftKinds.includes(k as CraftKind)))
 return {revision:s.revision,owned:s.owned,equipped}
}
function inventory(s:Settlement,owner:string,g:Snapshot){
 const resources=Object.fromEntries(logBook.map((l,i)=>[l.id,s.forage?.timber[i]??0]))
 // Existing quest badges unlock advanced recipes; local regional timber unlocks early recipes.
 const milestones=islandIds.flatMap(id=>tiers.filter(t=>t<=3||s.badges.includes(id)).map(t=>id+':craft:'+t))
 return {worldId:'local-single-world',owner,miles:s.miles,resources,milestones,...g}
}
export function gearTransaction(s:Settlement,owner:string,g:Snapshot,c:Specialty,equip=false){
 const b=inventory(s,owner,g),next=craftSpecialty(b,{worldId:b.worldId,actor:owner,revision:b.revision},c,equip)
 if(!next)return null
 const i=logBook.findIndex(l=>l.id===c.island),before=s.forage?.timber[i]??0,after=next.resources[c.island]??0
 return {snapshot:{revision:next.revision,owned:next.owned,equipped:next.equipped},miles:next.miles,resourceIndex:i,resourceBefore:before,resourceAfter:after,resourceName:logBook[i]!.name}
}
// Same validated ownership and equipped slot as the native workshop. Never look
// at another seat's rack or provide effects on a signed-in profile.
export function nativeEquippedSpecialty(seat:number,kind:CraftKind,local:boolean){
 if(!local||!localAdventure()||(seat!==0&&seat!==1))return undefined
 const owner=seat?'b':'a'
 try{const g=readSpecialty(JSON.parse(localStorage.getItem('kkuik.local-specialty.single-world.v1.'+owner)??'null'))
  return equippedSpecialty({worldId:'local-single-world',owner,miles:0,resources:{},milestones:[],...g},kind)
 }catch{return undefined}
}
export function localSpecialty(purse:()=>Settlement,save:()=>boolean,owner:()=>string){
 const key=(id:string)=>'kkuik.local-specialty.single-world.v1.'+id
 function snapshot(){try{return readSpecialty(JSON.parse(localStorage.getItem(key(owner()))??'null'))}catch{return empty()}}
 function act(c:Specialty,equip=false){
  const s=purse(),g=snapshot(),next=gearTransaction(s,owner(),g,c,equip)
  if(!next)return false
  const before=s.miles,log=s.forage?.timber
  if(!equip){if(!log||next.resourceBefore<next.resourceAfter)return false;s.miles=next.miles;log[next.resourceIndex]=next.resourceAfter;if(!save()){s.miles=before;log[next.resourceIndex]=next.resourceBefore;return false}}
  try{localStorage.setItem(key(owner()),JSON.stringify(next.snapshot));return true}
  catch{if(!equip&&log){s.miles=before;log[next.resourceIndex]=next.resourceBefore;save()}return false}
 }
 return {act,snapshot,equipped:(kind:CraftKind)=>equippedSpecialty(inventory(purse(),owner(),snapshot()),kind),resourceName:(c:Specialty)=>logBook.find(l=>l.id===c.island)?.name??'',resource:(c:Specialty)=>purse().forage?.timber[logBook.findIndex(l=>l.id===c.island)]??0}
}
