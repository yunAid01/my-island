import {atWorkReach} from '../../world/forge/work-stance.ts'
import {logBook} from '../../world/nature/forage.ts'
import {axeReach,type IslandTree} from '../../world/land/island-trees.ts'
import {applesPerTree,coconut,wait} from '../../world/farming/fruit-picking.ts'
import {josa} from '../../world/quests/island-guide.ts'
import {fruitTrees} from '../../world/shops/provisions.ts'
import type {HomeTree} from '../../world/timber/home-trees.ts'
import {harvested as harvestEvent} from '../online/harvest-events.ts'
import {homeForest} from '../timber/home-forest.ts'
import {shareTrees} from '../timber/friends.ts'
import {treeChoice} from '../plants/tree-choice.ts'
import type {CloseUp,Host,WorkshopState} from './contracts.ts'

type Tree=HomeTree|IslandTree
type Tending=(type:'harvest'|'chop',spot:{x:number,z:number},apply:()=>string|undefined,crop?:number|'coconut')=>void
type Input={
 ctx:Host,s:WorkshopState,bonus:()=>boolean,busy:()=>boolean,show:(page:number)=>void,save:()=>void,tend:Tending,
 approach:(x:number,z:number,reach:number,arrive:()=>void)=>void,
 claim:(slot:number)=>void
}
// The one way to deal with a tree, on every island: look at it, pick its fruit
// or fell it.
export function treeControls({ctx,s,bonus,busy,show,save,tend,approach,claim}:Input){
 const {resources}=ctx,choice=treeChoice(ctx.reset),own=homeForest(ctx.woods,()=>s,ctx.now,resources)
 type Forest=Pick<typeof own,'nearest'|'slot'|'name'|'woods'>&{
  fruit:(t:Tree)=>number|undefined,crop:(t:Tree)=>number|'coconut',pick:(t:Tree,home:WorkshopState)=>string|undefined,
  chop:(t:Tree,home:WorkshopState,from:{x:number,z:number})=>{note:string,until:number,yaw:number}|undefined
 }
 const forest=()=>(ctx.onHome()?own:ctx.forest) as Forest
 const friends=shareTrees(ctx.wire,()=>forest().woods,()=>Date.now())
 function pick(tree:Tree){
  const crop=forest().crop(tree)
  tend('harvest',tree,()=>{
   if(ctx.profile?.locked()){ctx.notice('저장 상태를 확인한 뒤 열매를 따 줘.');return}
   const note=forest().pick(tree,s)
   if(!note){ctx.notice('아직 열매가 익지 않았어.');return}
   save();return note
  },crop)
 }
 function fell(tree:Tree){
  if(busy())return
  const at=forest()
  if(resources){
   const region=ctx.region(),seed=ctx.onHome()?0:ctx.variant(),slot=at.slot(tree as HomeTree)
   const open=()=>region===ctx.region()&&resources.can(region,seed,'tree',slot)
   if(slot<0||!open()){ctx.notice('공동 나무가 아직 자라거나 연결을 기다리고 있어.');return}
   approach(tree.x,tree.z,axeReach,()=>{if(!busy()&&open()&&atWorkReach(ctx.player().position,tree,axeReach))claim(slot)})
   return
  }
  tend('chop',tree,()=>{
   if(ctx.profile?.locked()){ctx.notice('저장 상태를 확인한 뒤 나무를 베어 줘.');return}
   const cut=at.chop(tree,s,ctx.player().position)
   if(!cut){ctx.notice('나무 상태를 다시 확인해 줘.');return}
   friends.felled(at.slot(tree as HomeTree),cut.until,cut.yaw)
   const extra=!ctx.onHome()&&bonus()
   harvestEvent('wood',extra?4:3)
   save();return cut.note+(extra?' · 섬 특화 도끼 목재 +1':'')
  })
 }
 function look(tree:Tree,rest:number){
  const at=forest(),fruit='fruit' in tree&&tree.fruit>=0?fruitTrees[tree.fruit]!.name:'코코넛',palm=tree.kind==='palm'
  choice.show(at.name(tree as HomeTree),rest?josa(fruit,'은','는')+' '+wait(rest)+' 뒤에 다시 열려. 어떻게 할까?':josa(fruit,'이','가')+' 먹음직스럽게 열렸어. 어떻게 할까?',[
   {key:'pick',text:fruit+'만 따기',note:rest?wait(rest)+' 뒤에':palm?'+'+coconut.miles+'마일 · 나무는 그대로':fruit+' '+applesPerTree+'개 · 나무는 그대로',main:!rest,run:rest?undefined:()=>pick(tree)},
   {key:'fell',text:'나무 베기',note:s.axe?'목재 3개 · +30마일':'도끼가 필요해',run:s.axe?()=>fell(tree):undefined}])
 }
 // `axe`: the tool is already in hand, so a tree with nothing to pick is simply felled.
 function awayTree(range:number,axe=false):CloseUp|undefined{
  const {x,z}=ctx.player().position,at=forest(),tree=at.nearest(x,z,range) as Tree|undefined
  if(!tree)return
  const rest=at.fruit(tree),name=at.name(tree as HomeTree)
  if(rest!==undefined&&!(axe&&rest>0&&s.axe))return {label:name+' 살펴보기',run:()=>{if(!busy())look(tree,rest)}}
  if(!s.axe)return {label:'도끼 구입',run:()=>show(1)}
  const log=ctx.onHome()?undefined:logBook.find(p=>p.id===ctx.region())
  return {label:(log?.name??name)+' 베기',run:()=>fell(tree)}
 }
 return {awayTree,open:choice.open,choice,tick(){if(ctx.onHome())own.tick();friends.tick()},
  fellNearest(){
   const {x,z}=ctx.player().position,tree=forest().nearest(x,z,Infinity)
   if(tree)fell(tree)
  }}
}
