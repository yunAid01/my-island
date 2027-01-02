import {islandNow} from '../../island-time.ts'
import {atWorkReach} from '../../world/forge/work-stance.ts'
import {plotCenters} from '../../world/farming/fields.ts'
import {bedSites} from '../../world/farming/meadow.ts'
import {fruitTrees,orchardSites,orchardAction,nearOrchard} from '../../world/farming/orchard.ts'
import {sellAllFruit,sellFruit} from '../../world/shops/provisions.ts'
import {wait} from '../../world/farming/fruit-picking.ts'
import {harvested as harvestEvent} from '../online/harvest-events.ts'
import {crops} from '../../world/land/settlement.ts'
import type {Host,WorkshopState,OrchardMotion} from './contracts.ts'
import type {treeChoice} from '../plants/tree-choice.ts'
import {grovePage} from './panel-content.ts'

type OrchardInput={
  ctx:Pick<Host,'notice'|'onHome'|'player'|'profile'|'people'|'garden'>,s:WorkshopState,panel:HTMLDialogElement,
  page:()=>number,setPage:(value:number)=>void,working:()=>boolean,show:(page:number,focusTrees?:boolean)=>void,
  atShop:()=>boolean,save:()=>void,distance:(x:number,z:number)=>number,choice:ReturnType<typeof treeChoice>,
  move:(x:number,z:number,offset:number,arrive:()=>void)=>void,
  approachWork:(x:number,z:number,reach:number,arrive:()=>void)=>void,
  /** The server is being asked; nothing else starts meanwhile. */
  request:(on:boolean)=>void,
  begin:(index:number,action:string,crop:number|undefined,motion:OrchardMotion)=>void
}
export function orchardControls(input:OrchardInput){
 const {ctx,s,panel,working,show,atShop,save,distance,choice,move,approachWork,request,begin}=input,shared=ctx.garden?.wide?ctx.garden:undefined
 const now=()=>shared?.now()??islandNow()
 let treeKind=0
 const fell=(run:()=>void)=>({key:'fell',text:'나무 베기',note:s.axe?'목재 3개 · +30마일':'도끼가 필요해',run:s.axe?run:undefined})
 function workOrchard(code:string){
  if(working())return
  if(code==='orchard-open'){show(grovePage);return}
  if(code==='orchard-shop'){show(3,true);return}
  if(code==='orchard-create'||code==='orchard-visit'||code==='orchard-expand'){
   const expanding=code==='orchard-expand'
   panel.close()
   // Stand in the gap between rows so a grown tree never hides the worker.
   move(-29,expanding?0:6,0,()=>{
    if(!ctx.onHome()||ctx.profile?.locked()||working())return
    if(code==='orchard-visit'){ctx.notice('과수원에 도착했어. 가까이서 나무를 살펴봐!');return}
    const error=orchardAction(s,expanding?'expand':'create',0,0,islandNow())
    if(error){ctx.notice(error);return}
    save()
    if(!expanding){show(grovePage);return}
    begin(-1,'orchard',undefined,{slot:-1,message:'북쪽 과수원 6칸 완성! 이제 열두 그루까지 심을 수 있어.'})
   })
   return
  }
  const sale=/^orchard-sell(all|\d)$/.exec(code)
  if(sale){
   if(input.page()!==3||!atShop()||ctx.profile?.locked())return
   if(sale[1]==='all'?sellAllFruit(s):sellFruit(s,Number(sale[1])))save()
   const scroll=panel.scrollTop
   show(3);panel.scrollTop=scroll
   return
  }
  const match=/^orchard-(buy|seed|plant|pick|store|chop)(\d+)$/.exec(code)
  if(!match)return
  const i=Number(match[2]),type=match[1]!
  if(type==='buy'||type==='seed'){
   if(!fruitTrees[i])return
   if(type==='buy'){
    if(input.page()!==3||!atShop()||ctx.profile?.locked())return
    const error=orchardAction(s,'buy',0,i,islandNow())
    if(error){ctx.notice(error);return}
    save()
   }
   const scroll=panel.scrollTop
   treeKind=i;show(input.page())
   panel.scrollTop=scroll
   return
  }
  if(input.page()!==grovePage||!orchardSites[i]||(type!=='plant'&&type!=='pick'&&type!=='store'&&type!=='chop'))return
  const [x,z]=orchardSites[i],d=type==='chop'?2.04:1.34
  panel.close()
  approachWork(x,z,d,()=>{
   if(!ctx.onHome()||ctx.profile?.locked()||working())return
   if(!atWorkReach(ctx.player().position,{x,z},d)||type==='plant'&&ctx.people().some(p=>Math.hypot(p.x-x,p.z-z)<.8)){
    ctx.notice('나무 앞을 비워 줘.');return
   }
   const error=orchardAction(shared?structuredClone(s):s,type,i,treeKind,now())
   if(error){ctx.notice(error);return}
   if(!shared){save();done();return}
   request(true)
   void shared.tree(type,i,treeKind).then(ok=>{request(false);if(ok)done();else ctx.notice('나무가 방금 바뀌었어. 다시 살펴봐 줘.')},
    ()=>{request(false);ctx.notice('과수원 연결을 확인해 줘. 다시 불러오는 중이야.')})
  })
  function done(){
   const fruit=fruitTrees[s.orchard!.trees[i]!.kind]!
   if(type==='chop')harvestEvent('wood',3)
   begin(plotCenters.length+bedSites.length+i,type==='pick'||type==='store'?'harvest':type,type==='pick'||type==='store'?crops.length+s.orchard!.trees[i]!.kind:undefined,{slot:i,message:type==='plant'?fruit.name+'나무를 심었어! '+fruit.minutes+'분 뒤에 열매가 열려.':
    type==='store'?fruit.name+' 한 개를 담았어! 먹거나 과수원 시장에서 팔 수 있어.':type==='pick'?fruit.name+' 판매 · +'+fruit.sale+'마일':'목재 3개 · +30마일 · 1시간 뒤에 다시 자라.'})
  }
 }
 function groveTree(i:number){
  const tree=s.orchard!.trees[i]!,fruit=fruitTrees[tree.kind]!,left=tree.ready-now(),ripe=left<=0
  const job=(code:string)=>()=>{input.setPage(grovePage);workOrchard('orchard-'+code+i)}
  choice.show(fruit.name+'나무',ripe?fruit.name+'가 먹음직스럽게 익었어. 어떻게 할까?'.replace(/^귤가/,'귤이'):fruit.name+' 열매는 '+wait(left)+' 뒤에 익어. 어떻게 할까?',[
   {key:'pick',text:fruit.name+'만 따기',note:ripe?'가방에 담기':wait(left)+' 뒤에',main:ripe,run:ripe?job('store'):undefined},
   {key:'sell',text:'따서 바로 팔기',note:'+'+fruit.sale+'마일',run:ripe?job('pick'):undefined},
   fell(job('chop')),
   {key:'grove',text:'과수원 살펴보기',note:'',run:()=>show(grovePage)}])
 }
 function nearGrove(){
  const {x,z}=ctx.player().position,t=now()
  if(s.orchard&&nearOrchard(x,z)){
   const close=s.orchard.trees.map((tree,i)=>{const [a,b]=orchardSites[i]!;return {i,tree,d:distance(a,b)}}).filter(({tree,d})=>tree&&tree.grown<=t&&d<2.6).sort((a,b)=>a.d-b.d)[0]
   if(close)return {label:fruitTrees[close.tree!.kind]!.name+'나무 살펴보기',run:()=>groveTree(close.i)}
  }
  if(nearOrchard(x,z))return {label:shared?'함께 과수원':s.orchard?'내 과수원':'과수원 만들기',run:()=>show(grovePage)}
 }
 return {workOrchard,nearGrove,treeKind:()=>treeKind}
}
