import {blocksYard,changeYard,checkPosition,extendYard,starterYard,validYard,type Placement,type Yard} from '../../world/homes/yard.ts'
import {validBuild} from '../../world/build/save.js'
import {readLoot,type LootBook} from '../../world/monsters/local-monster-loot.ts'
import {woodlandCuts} from '../../world/homes/home-woodland.ts'
import {islandNow} from '../../island-time.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {Profile} from '../online/profile.ts'

// One writer per yard. Other devices only supply scenery, never rewards or costs.
export function yardBook(profile:Profile|null){
 const layouts=[starterYard(),starterYard()]
 const fires=[0,0],builds=['','']
 let woods=woodlandCuts(null,islandNow())
 const loot=[readLoot(null),readLoot(null)]
 if(profile){
  const {role,yard,home}=profile.state
  if(yard)layouts[role]=extendYard(yard)
  fires[role]=home.fireUntil??0
  builds[role]=home.build??''
 }
 const canTend=(owner:number)=>!profile||profile.state.role===owner&&!profile.locked()
 const fire=(owner:number)=>fires[owner]??0
 function setFire(owner:number,until:number){
  if(!canTend(owner))return
  fires[owner]=until
  if(profile)profile.state.home.fireUntil=until
 }
 function restore(raw:string|null){
  if(profile)return
  let pair
  try{pair=JSON.parse(raw??'null')}catch{ /* use the starter kit */ }
  woods=woodlandCuts(pair?.localWoodlandCuts,islandNow())
  for(const owner of [0,1])loot[owner]=readLoot(pair?.localMonsterLoot?.[owner])
  for(const owner of [0,1]){
   const yard=pair?.localYards?.[owner],end=pair?.localFires?.[owner],build=pair?.localBuilds?.[owner]
   layouts[owner]=validYard(yard)?extendYard(yard):starterYard()
   fires[owner]=Number.isSafeInteger(end)&&end>0?end:0
   builds[owner]=validBuild(build)?build:''
  }
 }
 // The free pieces round each house. Only their owner's device writes them.
 const build=(owner:number)=>builds[owner]??''
 function setBuild(owner:number,text:string){
  if(!canTend(owner))return
  builds[owner]=text
  if(profile)profile.state.home.build=text
 }
 const get=(owner:number)=>layouts[owner]!
 const encode=(home:Settlement)=>JSON.stringify({...home,localYards:layouts,localFires:fires,localBuilds:builds,...(woods.some(Boolean)?{localWoodlandCuts:woods}:{}),...(loot.some(b=>b.claims.length||Object.keys(b.counts).length||Object.keys(b.ranks??{}).length)?{localMonsterLoot:loot}:{})})
 function observe(peer:{role:number,yard?:Yard,fireUntil?:number}){
  if(profile&&peer.role===1-profile.state.role&&validYard(peer.yard)){
   layouts[peer.role]=extendYard(peer.yard)
   fires[peer.role]=peer.fireUntil??0
  }
 }
 function edit(owner:number,home:Settlement,i:number,dest:Placement|'bag',people:readonly {x:number,z:number}[]){
  if(profile&&(profile.state.role!==owner||profile.locked()))return '저장 상태를 확인한 뒤 다시 열어 줘.'
  const error=checkPosition(owner,dest,people)||changeYard(get(owner),home,i,dest)
  if(!error&&profile)profile.state.yard=get(owner)
  return error
 }
 const blocked=(x:number,z:number)=>blocksYard(get(0),0,x,z)||blocksYard(get(1),1,x,z)
 return {loot:(owner:number)=>loot[owner]!,setLoot:(owner:number,next:LootBook)=>{if(!profile&&[0,1].includes(owner))loot[owner]=next},woods:()=>woods,get,encode,restore,observe,edit,blocked,fire,canTend,setFire,build,setBuild}
}
export type YardBook=ReturnType<typeof yardBook>
