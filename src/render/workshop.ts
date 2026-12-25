import {clearTownGround} from '../world/new-town.ts'
import {axeReach} from '../world/island-trees.ts'
import {atWorkReach,workStance} from '../world/work-stance.ts'
import {finds,forageSites,gather as pickPlant,nearFind,remaining as regrowthLeft,logBook} from '../world/forage.ts'
import {harvested as harvestEvent} from './harvest-events.ts'
import type {islandForest} from './island-forest.ts'
import {islandStorage,seatNames,seatRole} from './island-storage.ts'
import {atHomeDoor,mainHomes} from '../world/main-homes.ts'
import {hammerSetting} from './toy-hammer.ts'
import {toolHeader,toolTiles,type ToolNotes} from './tool-menu.ts'
import {questBook} from './quest-book.ts'
import {availability,craft,recipes} from '../world/workbench.ts'
import {fieldShortcut} from '../world/field-shortcut.ts'
import {canTill,findFree,freeSpot,regionPlots,tendFree,connectedField,fieldDirections,fieldExpansionCost,freeExpansionPlan,expandFree,type FieldDirection,type Point} from '../world/free-farm.ts'
import {freeFarmView} from './free-farm-view.ts'
import {bedsPerField,fields,plotCenters} from '../world/fields.ts'
import {bedSites,buySeeds,nearMeadow,railBlocks,tend,turnRail,type Meadow,type Task} from '../world/meadow.ts'
import {meadowPanel,meadowView,seedShop,expansionSeconds} from './meadow.ts'
import {meadows,eastOpen,expandFarm} from '../world/meadow.ts'
import {fruitTrees,orchardSites,orchardAction,nearOrchard,treeBlocks} from '../world/orchard.ts'
import {appleRest,applesPerTree,coconut,fruitReady,pickApples,wait} from '../world/fruit-picking.ts'
import {treeChoice} from './tree-choice.ts'
import {orchardPage,remaining,treeSale} from './orchard-page.ts'
import {orchardView,orchardDuration} from './orchard-view.ts'
import {constructionDuration,constructionMeter} from './construction.ts'
import {houseSizes} from '../world/house-plan.ts'
import type {Tool} from '../world/equipment.ts'
import {yardBook} from './yard-book.ts'
import {yardEditor} from './yard-editor.ts'
import {villageDecor} from './village-decor.ts'
import {propPhoto} from './prop-photo.ts'
import {yardCell} from '../world/yard.ts'
import {atCounter,stores,trade} from '../world/port-shops.ts'
import {ids,names,type Region} from '../world/terrain.ts'
import {colors} from './port-stall.ts'
import {drawCrest} from './island-crest.ts'
import type {Walk} from './autowalk.ts'
import {market,shop} from './market.ts'
import * as T from 'three'
import {crops,duration,perform,prices,produceName,rice,refreshSettlement,settlement,stage,upgradeCost,type Action} from '../world/settlement.ts'
import {span} from '../world/harbor.ts'
import {trees} from '../world/walk.ts'
import {settlementView,site} from './settlement-view.ts'

import {farmAction,type sharedGarden} from './garden-sync.ts'
import {farmContact,farmDuration,farmMotion,workDuration} from '../world/farm-motion.ts'
import type {Pose} from '../world/pair.ts'

type Host={
 forest:ReturnType<typeof islandForest>,
 garden:ReturnType<typeof sharedGarden>|null,
 profile:import('./profile.ts').Profile|null,
 region:()=>Region,variant:()=>number,
 people:()=>readonly {x:number,z:number}[],home:T.Scene,orchard:T.Group[],active:()=>number,player:()=>T.Group,
 onHome:()=>boolean,reset:()=>void,notice:(v:string)=>void,walk:Walk,enter:(id:number,level:number)=>void,
 now:()=>number,freeBlocked:(x:number,z:number)=>boolean,freeVisible:()=>boolean,tilled:(plots:readonly Point[])=>void
}
const key='kkuik.homestead.v1'
const el=(id:string)=>document.getElementById(id)!
const button=(id:string,label:string,disabled=false)=>`<button data-job="${id}" ${disabled?'disabled':''}>${label}</button>`
const tabs=['텃밭','벌목','건축','마일 상점']
const bench=5
const meadowPage=6
const grovePage=7
const freePage=8
export function workshop(ctx:Host){
 const owners=seatNames()
 const houses=owners.map((_,i)=>mainHomes[seatRole(i)]!)
 function approachHouse(i:number,arrive?:()=>void){
  const {x,z}=houses[i]!.door
  move(x,z,0,arrive)
 }
 const book=yardBook(ctx.profile)
 const load=()=>{
  let raw:string|null=null
  try{raw=islandStorage.getItem(key)}catch{ /* no local store */ }
  book.restore(raw)
  return settlement(raw)
 }
 const s=ctx.profile?.state.home??load()
 clearTownGround(s)
 const patches=forageSites()
 let page=-1,seed=0,patch=0,lastSecond=-1
 market(ctx.home)
 const atPort=()=>atCounter(ctx.region(),ctx.variant(),ctx.player().position)
 const atShop=()=>ctx.onHome()&&distance(shop.x,shop.z)<2.25
 const draw=settlementView(ctx.home,ctx.orchard)
 const progress=constructionMeter()
 const drawMeadow=meadowView(ctx.home)
 const drawFree=freeFarmView(ctx.home.parent??ctx.home)
 let freeCell:Point|undefined,freeBefore:typeof s.freePlots,freeJob=false
 const drawOrchard=orchardView(ctx.home)
 let treeKind=0,orchardJob:{slot:number,message:string}|undefined
 let cell=0,previousMeadow:Meadow|undefined
 const panel=document.createElement('dialog')
 panel.id='studio'
 document.body.append(panel)
 const farmTime=()=>ctx.garden?.now()??Date.now()
 const motion=farmMotion()
 let pending:{i:number,old:typeof s.plots[number]}|undefined,requesting=false
 const peerAge=(p:Pose)=>farmAction(p.action)?motion.age(ctx.now()):p.age
 function observe(p:Pose|null){
  motion.observe(p&&farmAction(p.action)?p:null,ctx.now(),s.plots,ctx.garden?.revision()??0)
  ctx.garden?.tick(p?.garden??0)
 }
 let job='',start:number|undefined,index=0,temporary=false
 let harvested:number|'coconut'|undefined,applePick=-1
 const choice=treeChoice(ctx.reset)
 let villaNote:string|undefined
 function tendVilla(type:'plant'|'water'|'harvest'|'chop',spot:{x:number,z:number},apply:()=>string|undefined,nut=false){
  if(working()||ctx.onHome())return
  const region=ctx.region(),seed=ctx.variant(),seat=ctx.active(),reach=type==='chop'||nut?axeReach:1.34
  approachWork(spot.x,spot.z,reach,()=>{
   if(working()||region!==ctx.region()||seed!==ctx.variant()||seat!==ctx.active())return
   if(!atWorkReach(ctx.player().position,spot,reach)){ctx.notice(type==='chop'||nut?'나무 앞을 비워 줘.':'밭 앞을 비워 줘.');return}
   const note=apply()
   if(!note)return
   villaNote=note;harvested=nut?'coconut':undefined;pending=undefined
   start=undefined;index=-1;job=type
   el('game').classList.add('working')
  })
 }
 const visiblePlots=(t:number)=>motion.display(s.plots,t,requesting||(job&&t-(start??t)<farmContact)?pending:undefined)
 let fieldKey=''
 const working=()=>requesting||job!==''
 const distance=(x:number,z:number)=>Math.hypot(ctx.player().position.x-x,ctx.player().position.z-z)
 const nearest=()=>trees.map(([x,z],i)=>({i,d:distance(x*span,z*span)}))
  .filter(({i})=>s.cut[i]!<=Date.now()).sort((a,b)=>a.d-b.d)[0]
 function save(){
  if(ctx.profile){temporary=!ctx.profile.change();return !temporary}
  try{islandStorage.setItem(key,book.encode(s));temporary=false}
  catch{temporary=true;ctx.notice('저장 공간이 부족해 이번 접속 동안만 유지돼.')}
  return !temporary
 }
 const quest=questBook(ctx.profile,ctx.active,s,save,ctx.notice)
 function gather(){
  if(!ctx.onHome()||working()||panel.open)return
  const spot=nearFind(patches,s,ctx.player().position,Date.now())
  if(!spot)return
  const {name}=finds[spot.kind]
  return {label:name+' 줍기',run:()=>{
   if(!ctx.onHome()||working()||panel.open)return
   if(ctx.profile?.locked()){ctx.notice('저장 상태를 먼저 확인해 줘.');return}
   const actor=ctx.player()
   if(!pickPlant(s,spot,actor.position,Date.now()))return
   actor.rotation.y=Math.atan2(spot.x-actor.position.x,spot.z-actor.position.z)
   harvestEvent(spot.kind)
   save()
   ctx.notice(name+' +1 · 가방에 '+s.forage![spot.kind]+'개'+(temporary?' · 이번 접속 동안만 보관돼.':' · 15분 뒤에 다시 자라.'))
  }}
 }
 function findPlant(kind:keyof typeof finds){
  if(!ctx.onHome()){ctx.notice('꾸익 섬에서 채집할 수 있어.');return}
  const now=Date.now()
  const target=patches.filter(p=>p.kind===kind&&!regrowthLeft(s.forage,p.slot,now)&&!blocked(p.x,p.z))
   .sort((a,b)=>distance(a.x,a.z)-distance(b.x,b.z)).find(p=>!trees.some(([x,z])=>Math.hypot(p.x-x*span,p.z-z*span)<4.5))
  if(!target){ctx.notice('조금 뒤에 다시 찾아보자. 15분마다 새로 자라.');return}
  ctx.walk(target.x,target.z,()=>ctx.notice(finds[kind].name+' 옆이야. 걸어서 가까이 가서 줍기를 눌러 봐!'))
 }
 const saveDesign=()=>{save();if(ctx.profile)void ctx.profile.flush();return !temporary}
 const decor=villageDecor({home:ctx.home,stock:()=>s,player:()=>ctx.player().position,people:ctx.people,
  reset:ctx.reset,locked:()=>ctx.profile?.locked()??false,save:saveDesign})
 const yard=yardEditor({home:ctx.home,book,stock:()=>s,active:ctx.active,people:ctx.people,reset:ctx.reset,
  save:saveDesign,
  visit:()=>{
   const {x,z}=yardCell(ctx.active(),4,3)
   move(x,z,1.02,()=>ctx.notice('마당에 도착했어. 가방에서 소품을 더 꺼내 봐!'))
  }})
 function yardButton(host:HTMLElement){
  if(!ctx.onHome())return
  const entry=document.createElement('button')
  entry.id='openYard'
  entry.innerHTML=propPhoto('bloom')+'마당 꾸미기'
  entry.onclick=()=>{host.closest('dialog')?.close();yard.show()}
  const village=document.createElement('button')
  village.id='openDecor'
  village.innerHTML=propPhoto('fir')+'마을 꾸미기'
  village.onclick=()=>{host.closest('dialog')?.close();decor.show()}
  host.querySelector('h3')!.after(entry,village)
 }
 function spend(type:'cast'|'loot'|'letter',i=0,miles?:number){
  if(type==='cast'&&ctx.profile?.locked())return false
  const before=type==='cast'?{worms:s.worms,bait:s.bait?structuredClone(s.bait):undefined}:undefined
  if(!perform(s,{type,i,miles},Date.now()))return false
  if(!save()&&before){
   // Do not start a cast whose bait could not be stored for this device.
   s.worms=before.worms
   if(before.bait)s.bait=before.bait
   else delete s.bait
   return false
  }
  return true
 }
 function recordCatch(){perform(s,{type:'catch',i:0},Date.now());save()}
 function inventory(){return s}
 function move(x:number,z:number,d:number,arrive=()=>{}){
  ctx.walk(x,z+d,()=>{ctx.player().rotation.y=Math.PI;arrive()})
 }
 function approachWork(x:number,z:number,reach:number,arrive:()=>void){
  const actor=ctx.player(),target={x,z}
  const stance=workStance(actor.position,target,reach)
  const ready=()=>{
   if(actor!==ctx.player()||!atWorkReach(actor.position,target,reach)){
    ctx.notice('작업할 자리가 막혔어. 조금 옮겨서 다시 해 봐.');return
   }
   actor.rotation.y=Math.atan2(x-actor.position.x,z-actor.position.z)
   arrive()
  }
  if(stance.inPlace){ctx.reset();ready()}
  else ctx.walk(stance.x,stance.z,ready)
 }
 const riceBlocked=(i:number)=>!!ctx.garden&&i<bedsPerField&&seed===rice
 function pond(){patch=1;show(0)}
 function act(a:Action){
  const {type,i}=a
  if(type==='plant'&&riceBlocked(i))return pond()
  if(type==='bait'||type==='sell'||type==='axe'||type==='can'){
   if(!atShop()){ctx.notice('가게 앞에서만 거래할 수 있어.');return}
   if(perform(s,a,Date.now()))save()
   show(3);return
  }
  panel.close()
  async function begin(){
   const farm=farmAction(type)
   if((type==='build'||type==='upgrade')&&ctx.profile?.locked()){
    ctx.notice('저장 상태를 확인한 뒤 공사를 시작해 줘.');return
   }
   if(farm){
    patch=Math.floor(i/bedsPerField)
    const pos=ctx.player().position,[x,z]=plotCenters[i]!
    if(!atWorkReach(pos,{x,z},1.34)){ctx.notice('밭 앞이 막혔어. 자리가 나면 다시 시도해 줘.');return}
    if(ctx.profile?.locked()||(ctx.garden&&ctx.profile&&!ctx.profile.ready())){ctx.notice('새 기록을 불러온 뒤 텃밭을 돌봐 줘.');return}
   }
   pending=farm?{i,old:{...s.plots[i]!}}:undefined
   if(farm&&ctx.garden&&i<bedsPerField){
    requesting=true;el('game').classList.add('working')
    try{
     if(!await ctx.garden.apply(a)){
      ctx.notice('밭 상태가 바뀌었거나 도구가 부족해. 텃밭을 다시 확인해 줘.');return
     }
    }catch{ctx.notice('공동 텃밭 연결을 확인해 줘. 다시 불러오는 중이야.');void ctx.garden.refresh().catch(()=>{});return}
    finally{requesting=false;el('game').classList.remove('working')}
   }else{
    const now=farm?farmTime():Date.now()
    if(!perform(s,a,now+(type==='water'?farmContact*1000:0))){ctx.notice('필요한 도구와 재료를 확인해 줘.');return}
    if(type==='chop')harvestEvent('wood',3)
    if(type==='build'||type==='upgrade')harvestEvent('craft')
    save()
   }
   harvested=type==='harvest'?pending?.old.crop:undefined
   start=undefined;index=i;job=type
   el('game').classList.add('working')
  }
  if(type==='chop'){
   const [x,z]=trees[i]!
   approachWork(x*span,z*span,2.04,begin)
  }else if(type==='upgrade')approachHouse(i,begin)
  else if(type==='build')move(site.x,site.z,4.71,begin)
  else{
   const [x,z]=plotCenters[i]!
   approachWork(x,z,1.34,begin)
  }
 }
 function expandEast(){
  if(cell<12||working()||eastOpen(s))return
  panel.close()
  const site=meadows[1]
  move(site.x,site.z,5.7,()=>{
   if(ctx.profile?.locked()||(ctx.garden&&!ctx.profile?.ready())){ctx.notice('저장 상태를 확인해 줘.');return}
   if(!expandFarm(s)){ctx.notice('들판과 마일을 다시 확인해 줘.');return}
   save()
   pending=undefined;start=undefined;index=0;job='east'
   el('game').classList.add('working')
   ctx.notice('동쪽 들판 공사 중 · 돌과 잡초를 치우고 있어.')
  })
 }
 function freeLocked(){return !!ctx.profile?.locked()||!!(ctx.garden&&!ctx.profile?.ready())}
 function freeObstacle(x:number,z:number){
  return ctx.freeBlocked(x,z)||ctx.people().some(p=>p!==ctx.player().position&&Math.hypot(x-p.x,z-p.z)<.8)
 }
 function closeFree(){
  const p=ctx.player().position
  return regionPlots(s,ctx.region(),ctx.variant()).filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<2.65)
   .sort((a,b)=>distance(a.x,a.z)-distance(b.x,b.z))[0]
 }
 function digCandidate(){
  const p=ctx.player(),yaw=p.rotation.y
  const spot=freeSpot(p.position.x+1.5*Math.sin(yaw),p.position.z+1.5*Math.cos(yaw))
  if(distance(spot.x,spot.z)>3.5||!canTill(s,ctx.region(),ctx.variant(),spot,freeObstacle))return
  return spot
 }
 function openFree(spot:Point){freeCell={x:spot.x,z:spot.z};show(freePage)}
 function freeContent(){
  const p=freeCell&&findFree(s,ctx.region(),ctx.variant(),freeCell)
  if(!p)return '<p>이 자리에는 밭이 없어요. 삽을 들고 빈 땅 앞에서 F를 누르면 밭을 만들 수 있어요!</p>'
  const phase=stage(p,farmTime())
  const choices=crops.map((name,i)=>button('freeseed'+i,(seed===i?'✓ ':'')+name+' 씨앗 '+(s.seeds?.[i]??0))).join('')
  const action=p.crop<0?button('freeplant',produceName(seed)+' 심기',!s.seeds?.[seed])+button('freerestore','빈 밭을 잔디로 되돌리기'):
   phase===0?button('freewater','물 주기',!s.can):phase===3?button('freeharvest',produceName(p.crop)+' 수확 +20마일'):
    '<p>자라는 중 · '+Math.max(0,Math.ceil((p.watered+duration[p.crop]!-farmTime())/1000))+'초</p>'
  const connected=connectedField(s,p.region,p.seed,p).length
  const expansions=(Object.keys(fieldDirections) as FieldDirection[]).map(dir=>{
   const plan=freeExpansionPlan(s,p.region,p.seed,p,dir,freeObstacle)
   return button('freeexpand-'+dir,fieldDirections[dir].label+(plan?' · +'+plan.cells.length+'칸 · '+plan.cost+'마일':' · 확장 불가'),!plan)
  }).join('')
  return '<p><b>내 텃밭</b> · '+names[ids.indexOf(p.region)]+'<br>이어진 농지 '+connected+'칸 · 이 섬 '+regionPlots(s,p.region,p.seed).length+'/12 · 전체 '+(s.freePlots?.length??0)+'/48</p>'+
   '<div class="seeds">'+choices+'</div><div>'+action+'</div>'+
   '<section><h3>텃밭 확장하기</h3><p>밭의 바깥쪽 줄을 통째로 넓혀요. 기존 작물은 그대로 자라요. 한 칸 '+fieldExpansionCost+'마일.</p><div class="seeds">'+expansions+'</div><small>길·물·경사·다른 물건·한도·마일 부족 때문에 확장하지 못할 수 있어요.</small></section>'+
   '<small>씨앗과 물조리개는 본섬 상점에서 준비하세요. 작물을 심은 밭은 수확한 다음에만 잔디로 돌아가요.</small>'
 }
 function careFreeExpansion(dir:FieldDirection,spot:Point){
  if(working()||!ctx.freeVisible()||freeLocked())return
  const region=ctx.region(),variant=ctx.variant(),seat=ctx.active()
  const expected=freeExpansionPlan(s,region,variant,spot,dir,freeObstacle)
  if(!expected){ctx.notice('확장할 자리와 마일을 확인해 줘.');show(freePage);return}
  panel.close()
  approachWork(spot.x,spot.z,1.34,()=>{
   if(working()||freeLocked()||!ctx.freeVisible()||region!==ctx.region()||variant!==ctx.variant()||seat!==ctx.active())return
   freeBefore=structuredClone(s.freePlots)
   if(!expandFree(s,region,variant,spot,dir,freeObstacle,expected)){
    ctx.notice('밭의 상태가 바뀌었어. 다시 확인해 줘.');return
   }
   save()
   harvested=undefined;pending=undefined;start=undefined;index=-1
   freeJob=true;job='dig'
   villaNote=fieldDirections[dir].label+' 텃밭 '+expected.cells.length+'칸 확장 완료! · '+expected.cost+'마일 사용'
   el('game').classList.add('working')
  })
 }
 function careFree(type:Task,spot:Point){
  if(working()||!ctx.freeVisible()||freeLocked())return
  const region=ctx.region(),variant=ctx.variant(),seat=ctx.active(),crop=seed
  const before=findFree(s,region,variant,spot)
  if(type==='dig'&&!canTill(s,region,variant,spot,freeObstacle))return
  panel.close()
  approachWork(spot.x,spot.z,1.34,()=>{
   if(working()||freeLocked()||!ctx.freeVisible()||region!==ctx.region()||variant!==ctx.variant()||seat!==ctx.active())return
   freeBefore=structuredClone(s.freePlots)
   const oldCrop=before?.crop
   if(!tendFree(s,region,variant,spot,type,crop,farmTime()+(type==='water'?farmContact*1000:0),freeObstacle)){
    ctx.notice('밭의 상태를 확인하고 다시 해 주세요.');return
   }
   save()
   harvested=type==='harvest'?oldCrop:undefined;pending=undefined;start=undefined;index=-1
   freeJob=true;job=type==='restore'?'dig':type
   villaNote=type==='restore'?'잔디 복원 완료!':type==='dig'?'밭 한 뙈기 새로 일궜어요! 가까이 가면 씨 뿌리고 물 줄 수 있어요.':undefined
   el('game').classList.add('working')
  })
 }
 function care(type:Task){
  const i=cell,{x,z}=bedSites[i]!
  panel.close()
  approachWork(x,z,1.34,()=>{
   const p=ctx.player().position
   if(!atWorkReach(p,{x,z},1.34)){ctx.notice('밭 앞을 비워 줘.');return}
   if(ctx.profile?.locked()||(ctx.garden&&!ctx.profile?.ready())){ctx.notice('저장 상태를 확인해 줘.');return}
   previousMeadow=structuredClone(s.meadow)
   if(!tend(s,type,i,seed,farmTime()+(type==='water'?farmContact*1000:0))){
    ctx.notice('밭과 씨앗을 다시 확인해 줘.');return
   }
   save()
   harvested=type==='harvest'?previousMeadow?.beds[i]?.crop:undefined
   pending=undefined;start=undefined;index=plotCenters.length+i;job=type==='restore'?'dig':type
   el('game').classList.add('working')
  })
 }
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
    const error=orchardAction(s,expanding?'expand':'create',0,0,Date.now())
    if(error){ctx.notice(error);return}
    save()
    if(!expanding){show(grovePage);return}
    pending=undefined;start=undefined;index=-1;job='orchard'
    orchardJob={slot:-1,message:'북쪽 과수원 6칸 완성! 이제 열두 그루까지 심을 수 있어.'}
    el('game').classList.add('working')
   })
   return
  }
  const match=/^orchard-(buy|seed|plant|pick|store|chop)(\d+)$/.exec(code)
  if(!match)return
  const i=Number(match[2]),type=match[1]
  if(type==='buy'||type==='seed'){
   if(!fruitTrees[i])return
   if(type==='buy'){
    if(page!==3||!atShop()||ctx.profile?.locked())return
    const error=orchardAction(s,'buy',0,i,Date.now())
    if(error){ctx.notice(error);return}
    save()
   }
   const scroll=panel.scrollTop
   treeKind=i;show(page)
   panel.scrollTop=scroll
   return
  }
  if(page!==grovePage||!orchardSites[i]||(type!=='plant'&&type!=='pick'&&type!=='store'&&type!=='chop'))return
  const [x,z]=orchardSites[i],d=type==='chop'?2.04:1.34
  panel.close()
  approachWork(x,z,d,()=>{
   if(!ctx.onHome()||ctx.profile?.locked()||working())return
   if(!atWorkReach(ctx.player().position,{x,z},d)||type==='plant'&&ctx.people().some(p=>Math.hypot(p.x-x,p.z-z)<.8)){
    ctx.notice('나무 앞을 비워 줘.');return
   }
   const error=orchardAction(s,type,i,treeKind,Date.now())
   if(error){ctx.notice(error);return}
   const fruit=fruitTrees[s.orchard!.trees[i]!.kind]!
   if(type==='chop')harvestEvent('wood',3)
   save()
   pending=undefined;start=undefined;index=plotCenters.length+bedSites.length+i
   harvested=type==='pick'||type==='store'?crops.length+s.orchard!.trees[i]!.kind:undefined
   job=type==='pick'||type==='store'?'harvest':type
   orchardJob={slot:i,message:type==='plant'?fruit.name+'나무를 심었어! '+fruit.minutes+'분 뒤에 열매가 열려.':
    type==='store'?fruit.name+' 한 개를 담았어! 가방에서 먹어 봐.':type==='pick'?fruit.name+' 판매 · +'+fruit.sale+'마일':'목재 3개 · +30마일 · 1시간 뒤에 다시 자라.'}
   el('game').classList.add('working')
  })
 }
 function field(){
  const now=farmTime(),plots=visiblePlots(ctx.now())
  const first=patch*bedsPerField
  fieldKey=JSON.stringify(plots)
  const tabs=fields.map(({name},j)=>{
   const ripe=plots.slice(j*bedsPerField,(j+1)*bedsPerField).some(p=>stage(p,now)===3)
   const owner=ctx.garden?(j?'내 ':'공동 '):''
   return button('patch'+j,owner+name+(ripe?' ✓':''),patch===j)
  }).join('')
  const hint=ctx.garden&&!patch?'벼를 고르면 내 연못밭으로 이동해. 과수원밭과 남쪽 들판에서도 키울 수 있어.':
   seed===rice?'벼에 물을 한 번 주면 2분 30초 후에 쌀을 수확할 수 있어.':'물은 한 번만 줘. 벼를 키우면 쌀을 얻어.'
  return '<nav aria-label="텃밭 위치">'+tabs+'</nav><div>남쪽 들판 · '+(eastOpen(s)?'24칸':'12칸 · 확장 가능')+button('meadow','들판 가꾸기')+'</div><p>기본 밭은 씨앗이 무료야. '+hint+'</p><div class="seeds">'+crops.map((c,i)=>button('seed'+i,(i===seed?'✓ ':'')+c)).join('')+'</div>'+
   plots.slice(first,first+bedsPerField).map((p,j)=>{
    const i=first+j
    const n=stage(p,now),left=Math.ceil(((duration[p.crop]??0)+p.watered-now)/1000)
    const state=n<0?p.dug?'고른 흙':'빈 밭':crops[p.crop]+(n===0?' 씨앗':n===3?' 익었어':' · '+left+'초')
    const sow=riceBlocked(i)?button('patch1','내 연못밭으로'):button('plant'+i,crops[seed]+' 심기')
    const option=n<0?p.dug?sow:button('dig'+i,'삽질'):
     n===0?s.can?button('water'+i,'물 주기'):button('tab3','물뿌리개 사러 가기'):n===3?button('harvest'+i,p.crop===rice?'쌀 수확 +20':'수확 +20'): '자라는 중'
    return '<div><span>'+(i+1)+'번 · '+state+'</span>'+option+'</div>'
   }).join('')
 }
 function content(){
  if(page===freePage)return freeContent()
  if(page===grovePage)return orchardPage(s,treeKind,Date.now())
  if(page===meadowPage)return meadowPanel(s,cell,seed,farmTime(),button)
  if(page===bench)return '<p><b>제작대</b> · 목재와 마일로 도구를 만들어요.<br>강화한 검과 창은 야외 공격력 +1, 던전에서는 기본 공격력이에요.</p>'+
   recipes.map(plan=>{
    const reason=availability(s,plan)
    return '<div><span>'+plan.name+'<br><small>목재 '+plan.wood+'개 · '+plan.miles+'마일</small></span>'+
     button('craft-'+plan.id,reason||'만들기',!!reason)+'</div>'
   }).join('')+
   '<small role="status">첫 목재는 꾸익 섬 항구의 첫 항해 꾸러미에서 얻을 수 있어요.</small>'
  if(page===0)return field()
  if(page===1){
   if(!ctx.onHome()){
    const log=logBook.find(p=>p.id===ctx.region())!
    const tree=awayTree(Infinity)
    return '<p><b>'+names[ids.indexOf(ctx.region())]+' 숲 · '+log.name+'</b></p>'+
     '<p>한 그루에서 목재 3개, '+log.name+' 1개와 30마일을 얻어. 한 시간 뒤에 다시 자라.</p>'+
     '<p>가방의 채집 바구니에서 본섬 들꽃과 원목을 조합해 소품을 만들어 봐.</p>'+
     (!s.axe?button('away-axe',prices.axe+'마일로 도끼 구입',s.miles<prices.axe):
      tree?button('away-chop','가까운 나무로 걸어가서 베기'):'숲의 나무들이 다시 자라고 있어.')
   }
   const target=nearest()
   const left=remaining(Math.min(...s.cut)-Date.now())
   return '<div><span>서쪽 들판<br><small>사과 · 귤 · 복숭아</small></span>'+button('orchard-open',s.orchard?'내 과수원':'과수원 만들기')+'</div>'+
    '<p>가까운 사과나무로 이동해서 벨 거야. 한 그루에서 목재 3개와 30마일을 얻고, 1시간 뒤 새 나무가 자라. 다른 섬에서도 도끼를 누르면 그 섬의 원목을 얻을 수 있어!</p>'+
    (!s.axe?button('tab3','도끼 사러 가기'):target?button('chop'+target.i,'도끼로 나무 베기'):left+' 뒤에 다시 벨 수 있어.')
  }
  if(page===2)return '<p class="buildTools">'+button('decor','마을 꾸미기')+' '+button('yard','마당 꾸미기')+' '+button('bench','제작대')+'</p><p>집 앞에서 들어가면 방을 꾸밀 수 있어. 증축할 때마다 방이 넓어지고 새 가구가 생겨!</p>'+
   ['공동 별채',...owners].map((owner,j)=>{
    const level=j?s.levels[j-1]!:Number(s.built)
    const cost=j?upgradeCost(level):prices.build
    const done=j?level===3:s.built
    const current=houseSizes[level]!,next=houseSizes[level+1]
    const need=[s.wood<cost.wood?'목재 '+(cost.wood-s.wood)+'개':'',s.miles<cost.miles?(cost.miles-s.miles)+'마일':''].filter(Boolean)
    const size=j?current.width+' × '+current.depth+(next?' → '+next.width+' × '+next.depth+' · '+next.area+' 추가':' · 최대 확장'):'남서쪽에 함께 쓰는 집'
    const budget=done?'완공':'목재 '+cost.wood+'개 · '+cost.miles+'마일'+(need.length?'<br><em>'+need.join(' · ')+' 부족</em>':'')
    return '<div class="buildCard"><span><b>'+owner+(j?' · '+level+'단계':'')+'</b><br>'+size+'<br><small>'+budget+'</small></span><span>'+
     (j||done?button('visit'+j,'집 보기'):'')+
     (done?'':button(j?'upgrade'+(j-1):'build0',j?'증축':'새로 짓기',!!need.length))+'</span></div>'
   }).join('')
  return '<p>잡은 물고기는 판매할 때 마일리지 지급<br>누적 낚시 '+s.caught+'회 · 수확 '+s.harvested+'회</p>'+
   '<div>지렁이 × '+s.worms+button('bait0','5마일 구매',s.miles<5)+'</div>'+
   (['axe','can'] as const).map((tool,i)=>'<div>'+(i?'물뿌리개':'도끼')+button(tool+'0',s[tool]?'보유 중':prices[tool]+'마일 구매',s[tool]||s.miles<prices[tool])+'</div>').join('')+
   crops.map((_,i)=>'<div>'+produceName(i)+' × '+(s.stock[i]??0)+button('sell'+i,'판매 +'+prices.sale[i],!s.stock[i])+'</div>').join('')+
   seedShop(s,button)+button('meadow','들판 가꾸기')+treeSale(s)
 }
 function portPage(){
  const id=ctx.region(),item=stores[id],owned=s.badges.includes(id)
  const supplies=[item.wood?'목재 '+item.wood+'개':'',item.worms?'지렁이 '+item.worms+'마리':''].filter(Boolean).join(' · ')
  panel.innerHTML='<section><b>'+item.name+'</b>'+button('close','닫기')+'</section>'+
   '<div class="portTitle"><canvas width="600" height="600"></canvas><span>'+names[ids.indexOf(id)]+' 항구<br><strong>'+s.miles+' 마일</strong></span></div>'+
   '<article><div><span>'+item.gift+' 배지<br><small>이 섬 한정 · 한 번만 구매</small></span>'+button('gift',owned?'수집 완료':item.price+'마일 구매',owned||s.miles<item.price)+'</div>'+
   '<div><span>지렁이 한 마리<br><small>가방에 '+s.worms+'마리</small></span>'+button('bait','5마일 구매',s.miles<5)+'</div>'+
   '<div><span>'+item.pack+'<br><small>'+supplies+'</small></span>'+button('supply',item.cost+'마일 구매',s.miles<item.cost)+'</div>'+
   '<div><span>'+crops[item.crop]+' 매입<br><small>보유 '+s.stock[item.crop]+'개 · 한 개씩 판매</small></span>'+button('sell','+'+item.offer+'마일 판매',!s.stock[item.crop])+'</div></article>'+
   '<small>항구 배지 '+s.badges.length+' / '+ids.length+' · 목재 '+s.wood+'개 · 지렁이 '+s.worms+'마리</small>'+
   (temporary?'<p>이번 접속 동안만 저장돼요</p>':'')
  panel.querySelector<HTMLElement>('.portTitle')!.style.background='#'+colors[id].toString(16).padStart(6,'0')
  drawCrest(panel.querySelector('canvas')!.getContext('2d')!,id)
 }
 // One short line under each tool: what it can do for you right now.
 function toolNotes():ToolNotes{
  const home=ctx.onHome(),now=farmTime(),stages=s.plots.filter(p=>p.crop>=0).map(p=>stage(p,now)),ripe=stages.filter(n=>n===3).length
  return {
   fish:s.worms?'지렁이 '+s.worms+'마리':'미끼 없이도 가능',
   tab1:!s.axe?prices.axe+'마일에 구입':home&&!nearest()?'나무가 자라는 중':'나무 베기',
   tab2:!home?'꾸익 섬에서':s.built?'집 넓히고 꾸미기':'집 짓고 꾸미기',
   tab0:!home?'꾸익 섬에서':ripe?ripe+'칸 수확 가능':stages.length?stages.length+'칸 자라는 중':'씨앗 심기',
   tab3:atPort()?'항구 상점':atShop()?'사고팔기':'걸어서 가기',
   satchel:'가진 물건 보기'
  }
 }
 function show(tab=-1,focusTrees=false){
  const changingPage=!panel.open||tab!==page
  if(tab===4){
   if(!atPort()){panel.close();return}
   ctx.reset();page=4;portPage()
   if(!panel.open)panel.showModal()
   return
  }
  if(tab===3&&!atShop()){
   panel.close();move(shop.x,shop.z,0,()=>show(3,focusTrees));return
  }
  ctx.reset();page=tab;lastSecond=Math.floor(Date.now()/1000)
  const menu=page<0
  panel.innerHTML=toolHeader(owners[ctx.active()]!,s.miles,s.wood,!menu)+
   (menu?toolTiles(toolNotes()):
    '<nav>'+tabs.map((label,i)=>button('tab'+i,label,i===page)).join('')+'</nav><article>'+content()+'</article>')+
   (temporary?'<small>이번 접속 동안만 저장돼요</small>':'')
  if(menu)panel.append(hammerSetting(ctx.active()))
  if(!panel.open)panel.showModal()
  if(focusTrees)panel.querySelector('#orchard-seeds')?.scrollIntoView({block:'start'})
  else if(changingPage)panel.scrollTop=0
 }
 panel.onclick=e=>{
  const code=(e.target as HTMLElement).closest('button')?.dataset.job
  if(!code)return
  if(code==='close'){panel.close();return}
  if(code==='tools'){show();return}
  if(page===freePage&&code.startsWith('free')){
   if(!freeCell)return
   if(/^freeseed[0-3]$/.test(code)){seed=Number(code.at(-1));show(freePage);return}
   if(/^freeexpand-(north|east|south|west)$/.test(code)){careFreeExpansion(code.slice(11) as FieldDirection,freeCell);return}
   const action=({freeplant:'plant',freewater:'water',freeharvest:'harvest',freerestore:'restore'} as const)[code as 'freeplant']
   if(action)careFree(action,freeCell)
   return
  }
  if(page===4){
   if(!atPort()){panel.close();return}
   if(!ctx.profile?.locked()&&(code==='gift'||code==='supply'||code==='sell'||code==='bait')&&trade(s,ctx.region(),code))save()
   portPage();return
  }
  if(code==='tab3'&&atPort()){show(4);return}
  if(code==='fish'||code==='satchel'){panel.close();el(code).click();return}
  if(!ctx.onHome()&&code==='tab1'){show(1);return}
  if(!ctx.onHome()&&page===1&&code==='away-axe'){
   if(ctx.profile?.locked()){panel.close();ctx.notice('저장 상태를 확인해 줘.');return}
   if(perform(s,{type:'axe',i:0},Date.now()))save()
   show(1);return
  }
  if(!ctx.onHome()&&page===1&&code==='away-chop'){
   panel.close()
   awayTree(Infinity)?.run()
   return
  }
  if(!ctx.onHome()){panel.close();ctx.notice('농사와 공사는 꾸익 섬에서 할 수 있어!');return}
  if(code==='yard'){panel.close();yard.show();return}
  if(code==='decor'){panel.close();decor.show();return}
  if(code==='bench'){show(bench);return}
  if(code.startsWith('orchard-'))return workOrchard(code)
  if(code==='meadow'){show(meadowPage);return}
  if(page===meadowPage){
   if(code==='expandFarm')return expandEast()
   if(code==='till')return care('dig')
   if(code==='undo')return care('restore')
   if(code==='sow')return care('plant')
   if(code==='wet')return care('water')
   if(code==='pick')return care('harvest')
  }
  if(code.startsWith('craft-')){
   if(page!==bench)return
   const plan=recipes.find(r=>'craft-'+r.id===code)
   if(!plan)return
   const feedback=panel.querySelector<HTMLElement>('[role="status"]')!
   if(ctx.profile?.locked()){
    feedback.textContent='저장 상태를 먼저 확인해 줘.'
    return
   }
   if(craft(s,plan.id)){
    harvestEvent('craft')
    save()
    if(ctx.profile)void ctx.profile.flush()
    show(bench)
    panel.querySelector<HTMLElement>('[role="status"]')!.textContent=plan.name+' 완성! 가방에서 장착해 봐.'
   }else show(bench)
   return
  }
  const match=/^([a-z]+)(\d+)$/.exec(code)
  if(!match)return
  const i=Number(match[2]),type=match[1]
  if(type==='tab'){show(i);return}
  if(type==='patch'&&fields[i]){patch=i;show(0);return}
  if(type==='seed'&&crops[i]){
   seed=i
   if(page!==meadowPage&&riceBlocked(patch*bedsPerField))return pond()
   show(page===meadowPage?meadowPage:0);return
  }
  if(type==='seedbuy'){
   if(page!==3||!atShop()||ctx.profile?.locked())return
   if(buySeeds(s,i))save()
   show(3);return
  }
  if(page===meadowPage){
   if(type==='area'&&i<2){cell=i*12;show(meadowPage);return}
   if(type==='cell'&&bedSites[i]){cell=i;show(meadowPage);return}
   if(type==='rail'){
    if(ctx.profile?.locked()||(ctx.garden&&!ctx.profile?.ready())){ctx.notice('저장 상태를 확인해 줘.');return}
    if(turnRail(s,i,ctx.people())){save();show(meadowPage)}
    else ctx.notice('울타리를 놓을 자리를 비워 줘.')
    return
   }
  }
  if(type==='visit'){
   panel.close()
   if(i)approachHouse(i-1)
   else move(site.x,site.z,6.4)
   return
  }
  act({type:type as Action['type'],i,crop:seed})
 }
 panel.onclose=ctx.reset
 if(!ctx.profile)window.addEventListener('storage',e=>{if(e.key===key){refreshSettlement(s,load());yard.refresh();decor.refresh();if(panel.open)show(page)}})
 function tick(t:number){
  // A delayed reply may land between slow frames. Publish pose zero first.
  if(job&&start===undefined)start=t
  const dt=t-(start??t)
  const duration=job==='build'||job==='upgrade'?constructionDuration:
   job==='east'?expansionSeconds:job==='orchard'?orchardDuration:workDuration(job)
  if(job&&dt>=duration){
   el('game').classList.remove('working')
   ctx.notice(villaNote??orchardJob?.message??(job==='east'?'동쪽 들판 12칸 개간 완료! 도구에서 들판을 가꿔 봐.':
    job==='build'?'별채 완공!':job==='upgrade'?'집 확장 완료! 새로 넓어진 방을 둘러보자.':
    job==='chop'?'목재 3개 · +30마일':job==='harvest'?'수확 완료 · +20마일':job==='water'?'물 주기 완료! 자라는 동안 산책할까?':'완료! T로 도구를 열어 봐.'))
   job='';applePick=-1;orchardJob=undefined;villaNote=undefined;freeJob=false
  }
  ctx.forest.tick(job==='chop'&&index===-1?dt:Infinity)
  const plots=visiblePlots(t)
  if(panel.open&&(page===0||page===1||page===meadowPage||page===grovePage||page===freePage)&&(lastSecond!==Math.floor(Date.now()/1000)||page===0&&fieldKey!==JSON.stringify(plots))){
   lastSecond=Math.floor(Date.now()/1000)
   const article=panel.querySelector('article')!
   const next=document.createElement('article')
   next.innerHTML=content()
   // Keep unrelated controls stable while crop and regrowth timers advance.
   next.childNodes.forEach((row,i)=>{
    const old=article.childNodes[i]
    if(old&&!old.isEqualNode(row))old.replaceWith(row.cloneNode(true))
   })
  }
  const visual=plots===s.plots?s:{...s,plots}
  draw(visual,t,job,index,dt,farmTime(),Date.now(),job==='harvest'?applePick:-1)
  drawOrchard(s.orchard,Date.now(),orchardJob?.slot,job,dt)
  const onGrass=index>=plotCenters.length&&index<plotCenters.length+bedSites.length
  drawMeadow(job&&onGrass&&dt<farmContact?previousMeadow:s.meadow,farmTime(),t,eastOpen(s),job==='east'?dt:undefined)
  drawFree(ctx.region(),ctx.variant(),(freeJob&&dt<farmContact?freeBefore:s.freePlots)??[],farmTime(),t,ctx.freeVisible())
  ctx.tilled(regionPlots(s,ctx.region(),ctx.variant()))
  const construction=job==='build'||job==='upgrade'
  progress(job==='build'?'공동 별채':job==='upgrade'?owners[index]+' 집 증축':'',dt)
  const hammer=construction||job==='east'||job==='orchard'
  return {action:hammer?'build':job,crop:job==='harvest'?harvested:undefined,plot:farmAction(job)&&index>=0&&index<bedsPerField?index:undefined,dt:hammer?dt%farmDuration:dt,
   expanding:job==='east',construction:construction?dt:undefined,orchardExpansion:job==='orchard',siteTime:dt}
 }
 // Pick only the fruit or fell the tree: the same question for every fruit tree.
 function pickApple(i:number){
  if(working()||panel.open||!ctx.onHome())return
  const [a,b]=trees[i]!
  approachWork(a*span,b*span,2.04,()=>{
   if(working()||!ctx.onHome())return
   if(ctx.profile?.locked()){ctx.notice('저장 상태를 확인한 뒤 사과를 따 줘.');return}
   const got=pickApples(s,i,Date.now())
   if(!got){ctx.notice('아직 사과가 익지 않았어.');return}
   save()
   pending=undefined;start=undefined;index=plotCenters.length+bedSites.length+orchardSites.length+i
   applePick=i;harvested=crops.length;job='harvest'
   orchardJob={slot:-1,message:'사과 '+got+'개를 가방에 담았어! 나무는 그대로 있고 '+wait(appleRest)+' 뒤에 또 열려.'}
   el('game').classList.add('working')
  })
 }
 const fell=(run:()=>void)=>({key:'fell',text:'나무 베기',note:s.axe?'목재 3개 · +30마일':'도끼가 필요해',run:s.axe?run:undefined})
 function appleTree(i:number){
  const left=fruitReady(s,i)-Date.now(),ripe=left<=0
  choice.show('사과나무',ripe?'사과가 빨갛게 익었어. 어떻게 할까?':'사과는 '+wait(left)+' 뒤에 다시 열려. 어떻게 할까?',[
   {key:'pick',text:'사과만 따기',note:ripe?'사과 '+applesPerTree+'개 · 나무는 그대로':wait(left)+' 뒤에',main:ripe,run:ripe?()=>pickApple(i):undefined},
   fell(()=>act({type:'chop',i}))])
 }
 function groveTree(i:number){
  const tree=s.orchard!.trees[i]!,fruit=fruitTrees[tree.kind]!,left=tree.ready-Date.now(),ripe=left<=0
  const job=(code:string)=>()=>{page=grovePage;workOrchard('orchard-'+code+i)}
  choice.show(fruit.name+'나무',ripe?fruit.name+'가 먹음직스럽게 익었어. 어떻게 할까?'.replace(/^귤가/,'귤이'):fruit.name+' 열매는 '+wait(left)+' 뒤에 익어. 어떻게 할까?',[
   {key:'pick',text:fruit.name+'만 따기',note:ripe?'가방에 담기':wait(left)+' 뒤에',main:ripe,run:ripe?job('store'):undefined},
   {key:'sell',text:'따서 바로 팔기',note:'+'+fruit.sale+'마일',run:ripe?job('pick'):undefined},
   fell(job('chop')),
   {key:'grove',text:'과수원 살펴보기',note:'',run:()=>show(grovePage)}])
 }
 function nearGrove(){
  const {x,z}=ctx.player().position,now=Date.now()
  if(s.orchard&&nearOrchard(x,z)){
   const close=s.orchard.trees.map((tree,i)=>{const [a,b]=orchardSites[i]!;return {i,tree,d:distance(a,b)}}).filter(({tree,d})=>tree&&tree.grown<=now&&d<2.6).sort((a,b)=>a.d-b.d)[0]
   if(close)return {label:fruitTrees[close.tree!.kind]!.name+'나무 살펴보기',run:()=>groveTree(close.i)}
  }
  if(nearOrchard(x,z))return {label:s.orchard?'내 과수원':'과수원 만들기',run:()=>show(grovePage)}
 }
 function nearGrass(){
  const {x,z}=ctx.player().position
  if(!nearMeadow(x,z))return
  const i=bedSites.reduce((best,p,j)=>distance(p.x,p.z)<distance(bedSites[best]!.x,bedSites[best]!.z)?j:best,0)
  return {label:'들판 가꾸기',run:()=>{cell=i;show(meadowPage)}}
 }
 function awayTree(range:number,asked=false):{label:string,run:()=>void}|undefined{
  const {x,z}=ctx.player().position,tree=ctx.forest.nearest(x,z,range)
  if(!tree)return
  const rest=ctx.forest.fruit(tree)
  if(rest!==undefined&&!asked)return {label:'야자나무 살펴보기',run:()=>choice.show('야자나무',rest?'코코넛은 '+wait(rest)+' 뒤에 다시 열려. 어떻게 할까?':'코코넛이 주렁주렁 열렸어. 어떻게 할까?',[
   {key:'pick',text:'코코넛만 따기',note:rest?wait(rest)+' 뒤에':'+'+coconut.miles+'마일 · 나무는 그대로',main:!rest,run:rest?undefined:()=>tendVilla('harvest',tree,()=>{
    if(ctx.profile?.locked()){ctx.notice('저장 상태를 확인한 뒤 코코넛을 따 줘.');return}
    const note=ctx.forest.pick(tree,s)
    if(!note){ctx.notice('아직 코코넛이 익지 않았어.');return}
    save();return note
   },true)},
   fell(()=>awayTree(range,true)?.run())])}
  if(!s.axe)return {label:'도끼 구입',run:()=>show(1)}
  const log=logBook.find(p=>p.id===ctx.region())
  return {label:log?log.name+' 베기':'나무 베기',run:()=>{
   if(working()||ctx.onHome()||panel.open)return
   tendVilla('chop',tree,()=>{
    if(ctx.profile?.locked()){ctx.notice('저장 상태를 확인한 뒤 나무를 베어 줘.');return}
    const note=ctx.forest.chop(tree,s)
    if(!note){ctx.notice('나무 상태를 다시 확인해 줘.');return}
    harvestEvent('wood',3)
    save();return note
   })
  }}
 }
 function quick(tool:Tool):{label:string,run:()=>void}|undefined{
  if(!working()&&!panel.open&&!yard.open()&&!decor.open()&&ctx.freeVisible()&&(tool==='shovel'||tool==='can')){
   const p=closeFree()
   if(p){
    if(tool==='can'&&p.crop>=0&&stage(p,farmTime())===0&&s.can)return {label:'내 밭 물 주기',run:()=>careFree('water',p)}
    return {label:'내 밭 돌보기',run:()=>openFree(p)}
   }
   if(tool==='shovel'){
    const spot=digCandidate()
    if(spot)return {label:'새 밭 일구기',run:()=>careFree('dig',spot)}
   }
  }
  if(!ctx.onHome()&&tool==='axe'&&!working()&&!panel.open)return awayTree(Infinity)
  const enabled=()=>ctx.onHome()&&!working()&&!panel.open&&!yard.open()&&!decor.open()
  if(!enabled())return
  if(tool==='shovel'||tool==='axe'){
   const grove=nearGrove()
   if(grove)return grove
  }
  if(tool==='shovel'||tool==='can'){
   const meadow=nearGrass()
   if(meadow)return meadow
  }
  const suggestion=fieldShortcut(tool,s,ctx.player().position,plotCenters,seed,farmTime(),Date.now())
  if(!suggestion)return
  if('action' in suggestion&&suggestion.action.type==='chop'){
   const i=suggestion.action.i
   if(fruitReady(s,i)<=Date.now())return {label:'사과나무 살펴보기',run:()=>{if(enabled())appleTree(i)}}
  }
  if('action' in suggestion&&suggestion.action.type==='plant'&&riceBlocked(suggestion.action.i))
   return {label:'벼 · 내 연못밭으로',run:()=>{if(enabled())pond()}}
  return {label:suggestion.label,run:()=>{
   if(!enabled())return
   if('tab' in suggestion)show(suggestion.tab)
   else act(suggestion.action)
  }}
 }
 function nearby(){
  if(atPort())return {label:stores[ctx.region()].name,run:()=>show(4)}
  const free=ctx.freeVisible()?closeFree():undefined
  if(free)return {label:'내 밭 돌보기',run:()=>openFree(free)}
  if(!ctx.onHome())return awayTree(3.55)
  if(atShop())return {label:'마일 상점',run:()=>show(3)}
  const grove=nearGrove()
  if(grove)return grove
  const meadow=nearGrass()
  if(meadow)return meadow
  for(const [i,home] of houses.entries()){
   const {x,z}=ctx.player().position
   if(atHomeDoor(home.role,x,z))
    return {label:home.name+'의 집 들어가기',run:()=>ctx.enter(i,s.levels[i]??0)}
  }
  const annex=distance(site.x,site.z+4.45)
  if(s.built&&annex<2.65)return {label:'공동 별채 들어가기',run:()=>ctx.enter(2,0)}
  if(!s.built&&annex<3)return {label:'별채 짓기',run:()=>show(2)}
  const bed=plotCenters.map(([x,z],i)=>({i,d:distance(x,z)})).sort((a,b)=>a.d-b.d)[0]!
  if(bed.d<2.55){
   const i=bed.i,p=visiblePlots(ctx.now())[i]!,n=stage(p,farmTime())
   const use=(label:string,type:Action['type'])=>({label,run:()=>act({type,i,crop:seed})})
   if(n<0&&p.dug&&riceBlocked(i))return {label:'벼 · 내 연못밭으로',run:pond}
   if(n<0)return p.dug?use(crops[seed]+' 심기','plant'):use('삽질','dig')
   if(n===0)return s.can?use('물 주기','water'):{label:'물뿌리개 사러 가기',run:()=>show(3)}
   if(n===3)return use(produceName(p.crop)+' 수확','harvest')
   return {label:'텃밭 살피기',run:()=>{patch=Math.floor(i/bedsPerField);show(0)}}
  }
  const {x,z}=yardCell(ctx.active(),4,1.5)
  if(Math.abs(ctx.player().position.x-x)<8.2&&Math.abs(ctx.player().position.z-z)<4.1)return {label:'마당 꾸미기',run:yard.show}
  const tree=nearest()
  if(tree&&tree.d<3.55)return {label:'사과나무 살펴보기',run:()=>appleTree(tree.i)}
 }
 const blocked=(x:number,z:number)=>decor.blocked(x,z)||treeBlocks(s.orchard,x,z)||book.blocked(x,z)||(s.built&&Math.abs(x-site.x)<4.2&&Math.abs(z-site.z)<3.5)||(Math.abs(x-shop.x)<2.65&&Math.abs(z-shop.z+2.6)<1.52)||railBlocks(s.meadow,x,z)
 return {decor,yard,book,yardButton,tendVilla,save,quest,quick,spend,observe,peerAge,state:()=>s,nearby,gather,findPlant,show,tick,inventory,recordCatch,working,blocked,open:()=>panel.open||choice.open()}
}
