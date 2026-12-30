import type * as T from 'three'
import {islandNow} from '../../island-time.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {treeRadius,stumpRadius} from '../../world/land/tree-footprint.ts'
import {farmContact,farmDuration} from '../../world/farming/farm-motion.ts'
import {chopTree,islandTrees,restoreCuts,treeBlocked,type IslandTree} from '../../world/land/island-trees.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {plantIsland} from '../timber/island-planting.ts'
import {islandStorage} from '../online/island-storage.ts'
import {coconut,pickCoconuts} from '../../world/farming/fruit-picking.ts'
import type {SharedResources} from '../online/resource-sync.ts'
import {logBook} from '../../world/nature/forage.ts'
import {treeName} from '../../world/timber/home-trees.ts'
import type {Woods} from '../timber/friends.ts'
export function islandForest(parent:T.Group,active:()=>number){
 let zone='',key='',index=-1,nextGrowth=Infinity,animating=false,rests:number[]=[],hold=0
 let island:IslandId|undefined,seed=0,shared:SharedResources|null|undefined,sharedRevision=-2
 let trees:readonly IslandTree[]=[],cuts:number[]=[],radii:number[]=[]
 let draw:ReturnType<typeof plantIsland>|undefined
 // A friend's tree on its way down, seen from here.
 let remote:{slot:number,start:number}|undefined
 const temporary=new Map<string,string>()
 function clear(){
  island=undefined
  rests=[];hold=0
  zone=key='';index=-1;trees=[];cuts=[];radii=[];draw=undefined;animating=false;remote=undefined
 }
 const fruitKey=()=>key+'.fruit'
 function load(now:number){
  let raw=temporary.get(key)
  if(!raw)try{raw=islandStorage.getItem(key)??undefined}catch{}
  cuts=restoreCuts(raw??null,trees.length,now)
  let fruit=temporary.get(fruitKey())
  if(!fruit)try{fruit=islandStorage.getItem(fruitKey())??undefined}catch{}
  rests=restoreCuts(fruit??null,trees.length,now)
 }
 function tick(age:number){
  if(!draw)return
  const now=islandNow(),current=zone+'.'+active()
  if(remote&&!Number.isFinite(age)&&current===key){
   const u=(now-remote.start)/1000
   if(u<farmDuration){age=u;index=remote.slot}else remote=undefined
  }
  if(current!==key){
   key=current;index=-1;load(now);nextGrowth=0
  }else if(shared&&shared.revision()!==sharedRevision)nextGrowth=0
  if(shared&&island){cuts=shared.cuts(island,seed,trees.length);sharedRevision=shared.revision()}
  if(!animating&&!Number.isFinite(age)&&now<nextGrowth)return
  animating=Number.isFinite(age)&&index>=0
  draw(cuts,index,age,now,i=>rests[i]!>now&&now>=hold)
  // Compute from the same saved cut and animation phase as the rendered batch.
  const phase=(age-farmContact)/(farmDuration-farmContact)
  radii=trees.map((p,i)=>{
   const felled=cuts[i]!>now,active=felled&&animating&&i===index,u=active?phase:felled?1:0
   return Math.max(u<.69?treeRadius(p.kind,p.width):0,u>.18?stumpRadius:0)
  })
  nextGrowth=Infinity
  for(const t of [...cuts,...rests,hold])if(t>now)nextGrowth=Math.min(nextGrowth,t)
 }
 function show(id:IslandId,variant:number){
  clear()
  island=id;seed=variant
  zone='kkuik.forest.v1.'+id+'.'+seed
  trees=islandTrees(id,seed)
  draw=plantIsland(parent,id,trees)
  tick(Infinity)
 }
 function nearest(x:number,z:number,range:number){
  const now=islandNow()
  let target:IslandTree|undefined,best=range*range
  trees.forEach((p,i)=>{
   const d=(p.x-x)**2+(p.z-z)**2
   if(d<best&&cuts[i]!<=now){target=p;best=d}
  })
  return target
 }
 function fruit(tree:IslandTree){
  const i=trees.indexOf(tree)
  return tree.kind!=='palm'||i<0?undefined:Math.max(0,rests[i]!-islandNow())
 }
 function pick(tree:IslandTree,home:Settlement){
  const i=trees.indexOf(tree),now=islandNow()
  if(!island||tree.kind!=='palm'||i<0||key!==zone+'.'+active())return
  load(now);if(shared&&island)cuts=shared.cuts(island,seed,trees.length)
  if(cuts[i]!>now||!pickCoconuts(home,rests,i,now)){nextGrowth=0;return}
  hold=now+farmContact*1000;nextGrowth=0
  const value=JSON.stringify(rests)
  try{islandStorage.setItem(fruitKey(),value);temporary.delete(fruitKey())}
  catch{temporary.set(fruitKey(),value)}
  return '코코넛 '+coconut.count+'개를 따서 팔았어 · +'+coconut.miles+'마일'
 }
 function store(){
  const value=JSON.stringify(cuts)
  try{islandStorage.setItem(key,value);temporary.delete(key)}
  catch{temporary.set(key,value);return false}
  return true
 }
 function chop(tree:IslandTree,home:Settlement,from:{x:number,z:number}){
  const i=trees.indexOf(tree),now=islandNow()
  if(shared||!island||i<0||key!==zone+'.'+active())return
  load(now)
  if(!chopTree(home,cuts,i,now,island)){nextGrowth=0;return}
  index=i;remote=undefined
  const reward=logBook.find(p=>p.id===island)!.name+' 1개 · 목재 3개 · +30마일'
  const kept=store()
  return {note:reward+(kept?' · 1시간 뒤에 다시 자라.':' · 그루터기는 이번 접속 동안만 남아.'),until:cuts[i]!,yaw:Math.atan2(from.x-tree.x,from.z-tree.z)}
 }
 const woods:Woods={
  zone:()=>island&&!shared?island+'.'+seed:undefined,
  cuts:()=>cuts.map((until,slot)=>[slot,until] as const),
  hear(slot,until,yaw){
   const now=islandNow()
   if(slot>=trees.length||!key||until<=(cuts[slot]??0))return
   if(yaw!==undefined&&cuts[slot]!<=now)remote={slot,start:now}
   cuts[slot]=until;store();nextGrowth=0
  }
 }
 return {woods,name:treeName,crop:()=>'coconut' as const,show,clear,tick,nearest,chop,fruit,pick,slot:(tree:IslandTree)=>trees.indexOf(tree),shared:(sync?:SharedResources|null)=>{shared=sync;nextGrowth=0},blocked:(x:number,z:number)=>treeBlocked(trees,x,z,radii)}
}
