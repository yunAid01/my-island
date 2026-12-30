import {changeFruit} from '../shops/provisions.ts'
import {perform,type Settlement} from '../land/settlement.ts'
import {applesPerTree,appleRest,coconut} from '../farming/fruit-picking.ts'
import {villageCount,type HomeTree} from './home-trees.ts'

// One rule for every tree: an axe fells it for three logs and 30 miles, a stump
// stays for an hour and then it stands again. Fruit can be picked instead, and
// the tree stays. The ten trees round the plaza keep their own older records.
export const standAgain=60*60*1000,logs=3,logMiles=30
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
type Record=Pick<Settlement,'cut'|'picked'|'woods'>
export const cutUntil=(home:Pick<Settlement,'cut'|'woods'>,id:number)=>(id<villageCount?home.cut[id]:home.woods?.cut[id-villageCount])??0
export const fruitAt=(home:Record,id:number)=>Math.max(cutUntil(home,id),(id<villageCount?home.picked?.[id]:home.woods?.picked[id-villageCount])??0)
// Trees that already stand again need no record.
const still=(all:{[id:string]:number}|undefined,now:number)=>Object.fromEntries(Object.entries(all??{}).filter(([,until])=>until>now))
export function fellTree(home:Settlement,tree:HomeTree,now:number){
 if(!home.axe||cutUntil(home,tree.id)>now||!natural(now)||!natural(now+standAgain)||!natural(home.wood+logs)||!natural(home.miles+logMiles))return false
 if(tree.id<villageCount)return perform(home,{type:'chop',i:tree.id},now)
 home.woods={cut:{...still(home.woods?.cut,now),[tree.id-villageCount]:now+standAgain},picked:still(home.woods?.picked,now)}
 home.wood+=logs;home.miles+=logMiles
 return true
}
export const bearsFruit=(t:Pick<HomeTree,'kind'>)=>t.kind==='fruit'||t.kind==='palm'
// How many came off the tree. Coconuts are sold on the spot.
export function pickTree(home:Settlement,tree:HomeTree,now:number){
 if(!bearsFruit(tree)||!natural(now)||!natural(now+appleRest)||fruitAt(home,tree.id)>now)return 0
 const palm=tree.kind==='palm',rest=now+(palm?coconut.rest:appleRest)
 if(palm){
  if(!natural(home.miles+coconut.miles))return 0
  home.miles+=coconut.miles
 }else{
  if(!natural((home.fruit?.[tree.fruit]??0)+applesPerTree))return 0
  for(let n=0;n<applesPerTree;n++)if(!changeFruit(home,tree.fruit,'store'))return n
 }
 if(tree.id<villageCount){
  const picked=home.picked?.length===home.cut.length?home.picked:home.cut.map(()=>0)
  picked[tree.id]=rest;home.picked=picked
 }else home.woods={cut:still(home.woods?.cut,now),picked:{...still(home.woods?.picked,now),[tree.id-villageCount]:rest}}
 return palm?coconut.count:applesPerTree
}
// Requests for timber count any tree felled on 꾸익섬.
export const lastFelled=(home:Pick<Settlement,'cut'|'orchard'|'woods'>)=>
 Math.max(...home.cut,...(home.orchard?.trees.map(t=>t?.felled?t.grown:0)??[]),...Object.values(home.woods?.cut??{}))
