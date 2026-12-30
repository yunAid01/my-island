import {islandNow} from '../../island-time.ts'
import {farmContact} from '../../world/farming/farm-motion.ts'
import {appleRest,coconut,wait} from '../../world/farming/fruit-picking.ts'
import {crops,type Settlement} from '../../world/land/settlement.ts'
import {fruitTrees} from '../../world/shops/provisions.ts'
import {bearsFruit,cutUntil,fellTree,fruitAt,logMiles,logs,pickTree,standAgain} from '../../world/timber/felling.ts'
import {homeTrees,treeName,villageCount,type HomeTree} from '../../world/timber/home-trees.ts'
import type {SharedResources} from '../online/resource-sync.ts'
import type {homeStand} from './stand.ts'
import type {Woods} from './friends.ts'

type Point={x:number,z:number}
// The trees of 꾸익섬 with the same questions the woods of the other islands
// answer: which is near, is it ripe, fell it, pick it.
export function homeForest(stand:ReturnType<typeof homeStand>,state:()=>Settlement,clock:()=>number,resources?:SharedResources|null){
 // Stumps friends left. They stand again by themselves and are never saved.
 const heard=new Map<number,number>()
 let held=-1,release=0
 const shared=(id:number)=>!!resources&&id<villageCount
 const cut=(id:number)=>Math.max(shared(id)?resources!.until('home',0,'tree',id):cutUntil(state(),id),heard.get(id)??0)
 // The fruit stays on the branch until the reaching hand gets to it.
 const grove={cut,picked:(id:number)=>id===held&&islandNow()<release?0:fruitAt(state(),id)}
 const woods:Woods={
  zone:()=>'home',
  cuts:()=>homeTrees().map(t=>[t.id,cut(t.id)] as const).filter(([,until])=>until>islandNow()),
  hear(id,until,yaw){
   if(!homeTrees()[id]||shared(id)||until<=cut(id))return
   const standing=cut(id)<=islandNow()
   heard.set(id,until)
   if(yaw!==undefined&&standing)stand.fell(id,yaw,clock())
  }
 }
 return {
  woods,
  nearest(x:number,z:number,range:number){
   const now=islandNow();let best=range*range,found:HomeTree|undefined
   for(const t of homeTrees()){
    const d=(t.x-x)**2+(t.z-z)**2
    if(d<best&&cut(t.id)<=now&&(!shared(t.id)||resources!.can('home',0,'tree',t.id))){best=d;found=t}
   }
   return found
  },
  slot:(t:HomeTree)=>t.id,
  name:treeName,
  // Milliseconds until it bears again, or nothing for a tree without fruit.
  fruit:(t:HomeTree)=>bearsFruit(t)?Math.max(0,fruitAt(state(),t.id)-islandNow()):undefined,
  crop:(t:HomeTree)=>t.kind==='palm'?'coconut' as const:crops.length+t.fruit,
  chop(t:HomeTree,home:Settlement,from:Point){
   const now=islandNow()
   if(cut(t.id)>now||!fellTree(home,t,now))return
   const yaw=Math.atan2(from.x-t.x,from.z-t.z)
   stand.fell(t.id,yaw,clock())
   return {note:'목재 '+logs+'개 · +'+logMiles+'마일 · 1시간 뒤에 다시 자라.',until:now+standAgain,yaw}
  },
  pick(t:HomeTree,home:Settlement){
   const now=islandNow(),got=cut(t.id)>now?0:pickTree(home,t,now)
   if(!got)return
   held=t.id;release=now+farmContact*1000
   if(t.kind==='palm')return '코코넛 '+got+'개를 따서 팔았어 · +'+coconut.miles+'마일'
   return fruitTrees[t.fruit]!.name+' '+got+'개를 가방에 담았어! 나무는 그대로 있고 '+wait(appleRest)+' 뒤에 또 열려.'
  },
  tick(){
   const now=islandNow()
   for(const [id,until] of heard)if(until<=now)heard.delete(id)
   stand.draw(grove,now,clock())
  }
 }
}
export type HomeForest=ReturnType<typeof homeForest>
