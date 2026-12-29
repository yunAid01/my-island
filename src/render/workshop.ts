import {restoreTransport,encodeTransport} from '../world/local-transport.ts'
import {relicRank as readRelicRank,rankReason,upgradeRelic} from '../world/gear-dungeon/native-relic-ranks.ts'
import {chosenRare} from '../world/rare-weapons.ts'
import type {IslandId} from '../world/islands.ts'
import type {Tier} from '../world/gear-dungeon/gear.ts'
import {woodlandFor} from './woodland.ts'
import {fellWoodland,nearestWoodland} from '../world/home-woodland.ts'
import {lavaRodSale,localLavaDraft} from '../world/fishing/lava-fishing.ts'
import {ownsRod,equipRod} from '../world/fishing/gear/fishing-rods.ts'
import {nativeEquippedSpecialty} from '../app/local-specialty.ts'
import {extraWood,nativeToolEffects} from '../world/gear-dungeon/native-tools.ts'
import {islandSky} from '../island-time.ts'
import {localAdventure,claimLocalReward} from '../world/local-monster-loot.ts'
import {lootItems,type LootDrop} from '../world/monster-bonus-loot.ts'
import type {Region} from '../world/terrain.ts'
import {islandNow} from '../island-time.ts'
import {axeReach} from '../world/island-trees.ts';import {marketMenus} from './market-square/market-menus.ts'
import {atWorkReach,workStance} from '../world/work-stance.ts'
import {logBook} from '../world/forage.ts'
import {harvested as harvestEvent} from './harvest-events.ts'
import {islandStorage,seatNames,legacyHouseRole,guestStorage} from './island-storage.ts'
import {atHomeDoor,mainHomes} from '../world/main-homes.ts';import {memberWorld} from '../world/house-lots.ts'
import {toolHeader,toolTiles,type ToolNotes} from './tool-menu.ts'
import {questBook} from './quest-book.ts'
import {craft,recipes} from '../world/workbench.ts'
import {fieldShortcut} from '../world/farming/field-shortcut.ts'
import {fixedFieldScope} from '../world/farming/field-access.ts';import {clearTownGround} from '../world/new-town.ts'
import type {FieldDirection,Point} from '../world/farming/free-farm.ts'
import {freeFarmView} from './farming/free-farm-view.ts'
import {bedsPerField,fields,plotCenters} from '../world/farming/fields.ts'
import {bedSites,buySeeds,nearMeadow,railBlocks,tend,turnRail,type Meadow,type Task} from '../world/farming/meadow.ts'
import {meadowView,expansionSeconds} from './farming/meadow.ts'
import {meadows,eastOpen,expandFarm} from '../world/farming/meadow.ts'
import {appleRest,applesPerTree,coconut,fruitReady,pickApples,wait} from '../world/farming/fruit-picking.ts'
import {orchardSites,treeBlocks} from '../world/farming/orchard.ts'
import {treeChoice} from './tree-choice.ts'
import {orchardView,orchardDuration} from './farming/orchard-view.ts'
import {constructionDuration,constructionMeter} from './construction.ts'
import type {Tool} from '../world/equipment.ts'
import {yardBook} from './yard-book.ts'
import {yardStudio} from './yard-studio.ts'
import {villageDecor} from './village-decor.ts'
import {propPhoto} from './prop-photo.ts'
import {yardCell} from '../world/yard.ts'
import {atCounter,stores,trade} from '../world/port-shops.ts'
import {market} from './market.ts'
import {mileageShopDoor,nearMileageShop,mileageShopBlocked} from '../world/mileage-shop.ts'
import {crops,perform,prices,produceName,rice,refreshSettlement,settlement,stage,type Action} from '../world/settlement.ts'
import {retireAnnex} from '../world/annex.ts'
import {span} from '../world/harbor.ts'
import {trees} from '../world/walk.ts'
import {settlementView} from './settlement-view.ts'
import {farmAction} from './farming/garden-sync.ts'
import {farmContact,farmDuration,farmMotion,workDuration} from '../world/farming/farm-motion.ts'
import type {Pose} from '../world/pair.ts'
import type {Host,OrchardMotion} from './workshop/contracts.ts'
import {button,tabs,bench,meadowPage,grovePage,freePage,renderWorkshopPanel} from './workshop/panel-content.ts'
import {freePlotControls} from './workshop/free-plot-controls.ts'
import {orchardControls} from './workshop/orchard-controls.ts'; import {commonFarmPanel} from './workshop/common-farm-panel.ts'; import {fixedFarmPanel} from './workshop/fixed-farm-panel.ts'
import {forageControls} from './workshop/forage-controls.ts'
const key='kkuik.homestead.v1'
const el=(id:string)=>document.getElementById(id)!
export function workshop(ctx:Host){
 const owners=seatNames()
 const houses=legacyHouseRole(0)<0?[]:owners.map((_,i)=>mainHomes[legacyHouseRole(i)])
 function approachHouse(i:number,arrive?:()=>void){
  const lot=houses[i];if(!lot)return ctx.notice('집 위치를 확인하고 있어요.');const {x,z}=lot.door
  move(x,z,0,arrive)
 }
 const book=yardBook(ctx.profile)
 let savedRaw:string|null=null
 const load=()=>{
  let raw:string|null=null
  try{raw=islandStorage.getItem(key)}catch{ /* no local store */ }
  savedRaw=raw;book.restore(raw)
  const home=settlement(raw);restoreTransport(home,raw,ctx.localTransport===true);return home
 }
 const s=ctx.profile?.state.home??load();clearTownGround(s);retireAnnex(s)
 const resources=ctx.resources;if(resources)ctx.forest.shared(resources)
 const localWoods=!ctx.profile&&!resources&&typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('localContent')==='1'?woodlandFor(ctx.home):undefined
 let woodlandJob=-1
 const visibleForage=()=>resources?.forage(s.forage)??s.forage
 const resourceState=()=>resources?{...s,cut:resources.cuts('home',0,s.cut.length),forage:visibleForage()}:s
 let page=-1,seed=0,patch=0,lastSecond=-1
 market(ctx.home)
 const atPort=()=>atCounter(ctx.region(),ctx.variant(),ctx.player().position)
 const atShop=()=>ctx.onHome()&&nearMileageShop(ctx.player().position.x,ctx.player().position.z)
 const draw=settlementView(ctx.home,ctx.orchard)
 const progress=constructionMeter()
 const drawMeadow=meadowView(ctx.home)
 const drawFree=freeFarmView(ctx.home.parent??ctx.home,ctx.tilled,ctx.profile?.commonFarm?60:ctx.profile?.personalFarm?48:undefined)
 let freeCell:Point|undefined,freeBefore:typeof s.freePlots,freeJob=false
 const drawOrchard=orchardView(ctx.home)
 let orchardJob:OrchardMotion|undefined
 let cell=0,previousMeadow:Meadow|undefined
 const panel=document.createElement('dialog')
 panel.id='studio'
 document.body.append(panel);const beginShared=(action:string,crop:number|undefined)=>{pending=undefined;start=undefined;index=-1;harvested=crop;job=action;freeJob=false;el('game').classList.add('working')};const common=commonFarmPanel(ctx,s,panel,()=>working(),beginShared),fixed=fixedFarmPanel(ctx,s,panel,()=>working(),beginShared,approachWork,()=>{patch=0;show(0)})
 const farmTime=()=>ctx.garden?.now()??islandNow()
 const motion=farmMotion()
 let pending:{i:number,old:typeof s.plots[number]}|undefined,requesting=false
 const peerAge=(p:Pose)=>farmAction(p.action)?motion.age(ctx.now()):p.age
 function observe(p:Pose|null,farmHint=false){
  motion.observe(p&&farmAction(p.action)?p:null,ctx.now(),s.plots,ctx.garden?.revision()??0)
  ctx.garden?.tick(p?.garden??0);common.personalTick(farmHint||!!p&&farmAction(p.action))
 }
 let job='',start:number|undefined,index=0,temporary=false,workTempo=1
 const jobAge=(t:number)=>(t-(start??t))*workTempo
 let resourceJob:{region:ReturnType<Host['region']>,seed:number,kind:'tree'|'flower'|'mushroom',slot:number}|undefined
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
 const visiblePlots=(t:number)=>motion.display(s.plots,t,requesting||(job&&jobAge(t)<farmContact)?pending:undefined)
 let fieldKey=''
 const working=()=>requesting||job!==''
 const distance=(x:number,z:number)=>Math.hypot(ctx.player().position.x-x,ctx.player().position.z-z)
 const nearest=()=>trees.map(([x,z],i)=>({i,d:distance(x*span,z*span)}))
  .filter(({i})=>resources?resources.can('home',0,'tree',i):s.cut[i]!<=islandNow()).sort((a,b)=>a.d-b.d)[0]
 function save(){
  if(ctx.profile){temporary=!ctx.profile.change();return !temporary}
  try{const raw=encodeTransport(s,book.encode(s));islandStorage.setItem(key,raw);savedRaw=raw;temporary=false}
  catch{temporary=true;ctx.notice('저장 공간이 부족해 이번 접속 동안만 유지돼.')}
  return !temporary
 }
 function saveTransport(){
  if(ctx.profile||!ctx.localTransport)return false
  try{if(islandStorage.getItem(key)!==savedRaw){ctx.notice('다른 창에서 저장했어요. 새로고침 후 다시 구매해 줘.');return false}}catch{return false}
  return save()
 }
 const quest=questBook(ctx.profile,ctx.active,s,save,ctx.notice)
 const {gather,findPlant}=forageControls({ctx,s,panel,working,resourceState,save,temporary:()=>temporary,distance,blocked:(x,z)=>blocked(x,z),
  begin(kind,slot){resourceJob={region:'home',seed:0,kind,slot};pending=undefined;harvested=undefined;job='harvest';index=-1;start=undefined;el('game').classList.add('working')}})
 const saveDesign=()=>{save();if(ctx.profile)void ctx.profile.flush();return !temporary}
 const markets=marketMenus({stock:()=>s,locked:()=>!!ctx.profile?.locked(),save:saveDesign,reset:ctx.reset})
 const decor=villageDecor({home:ctx.home,taken:(x,z)=>yard.blocked(x,z),stock:()=>s,player:()=>ctx.player().position,people:ctx.people,
  reset:ctx.reset,locked:()=>ctx.profile?.locked()??false,save:saveDesign})
 const yard=yardStudio({home:ctx.home,book,stock:()=>s,active:ctx.active,people:ctx.people,reset:ctx.reset,
  locked:()=>ctx.profile?.locked()??false,save:saveDesign,notice:ctx.notice})
 const adventureLoot=()=>!ctx.profile&&!resources&&localAdventure()
 function specialtyWood(){
  if(!adventureLoot())return false
  const c=nativeEquippedSpecialty(ctx.active(),'axe',true),hour=(new Date(islandNow()).getUTCHours()+9)%24
  return extraWood(s,c,{region:ctx.region(),weather:islandSky().rain>0?'rain':'clear',hour},Math.random())
 }
 const relicRank=(id:IslandId|undefined,owner=ctx.active())=>adventureLoot()&&[0,1].includes(owner)?readRelicRank(book.loot(owner),s.relics,id):1 as Tier
 const equippedRelicRank=(tool:Tool,owner=ctx.active())=>relicRank(chosenRare(s,tool),owner)
 const relicUpgradeReason=(id:IslandId,wins:number)=>!adventureLoot()?'로컬 모드에서만 강화할 수 있어요.':rankReason(s,book.loot(ctx.active()),id,wins)
 function rankRelic(id:IslandId,wins:number,expected:Tier){
  if(!adventureLoot()||ctx.region()!==id||![0,1].includes(ctx.active()))return '이 섬 제작소에서만 강화할 수 있어요.'
  const owner=ctx.active(),old=book.loot(owner)
  return upgradeRelic(s,old,id,wins,expected,next=>{
   book.setLoot(owner,next);if(save())return true;book.setLoot(owner,old);return false
  })
 }
 function claimLoot(region:Region,token:string,drop:LootDrop|null,item?:number,miles?:number){
  if(!adventureLoot()||ctx.region()!==region||region==='home')return false
  const owner=ctx.active(),old=book.loot(owner)
  return claimLocalReward(s,old,region,token,drop,islandNow(),next=>{
   book.setLoot(owner,next);if(save())return true;book.setLoot(owner,old);return false
  },item,miles)
 }
 function lootJournal(host:HTMLElement){
  if(!adventureLoot())return
  const card=document.createElement('details');card.className='warehouse';card.id='monsterLootJournal'
  const title=document.createElement('summary');title.textContent='섬 전리품 수첩';card.append(title)
  const counts=book.loot(ctx.active()).counts,rows=Object.entries(counts)
  if(!rows.length){const tip=document.createElement('p');tip.textContent='외부 섬 수호자와 몬스터가 드물게 여러 전리품을 남겨요.';card.append(tip)}
  for(const [id,n] of rows){const item=lootItems[id];if(!item)continue;const row=document.createElement('p');row.dataset.loot=id;row.textContent=item.name+' × '+n+' · '+({material:'재료',decoration:'장식품 수집',blueprint:'설계도 수집',pet:'펫 장식 수집'}[item.kind]);card.append(row)}
  host.append(card)
 }
 function yardButton(host:HTMLElement){
  lootJournal(host)
  if(!ctx.onHome())return
  const entry=document.createElement('button')
  entry.id='openYard'
  entry.innerHTML=propPhoto('bloom')+'내 섬 꾸미기'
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
  if(!perform(s,{type,i,miles},islandNow()))return false
  if(!save()&&before){
   // Do not start a cast whose bait could not be stored for this device.
   s.worms=before.worms
   if(before.bait)s.bait=before.bait
   else delete s.bait
   return false
  }
  return true
 }
 function recordCatch(){perform(s,{type:'catch',i:0},islandNow());save()}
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
  const {type,i}=a;if(i<bedsPerField&&ctx.profile?.commonFarm?.fixed.status()?.draining&&(type==='dig'||type==='plant')){ctx.notice('기존 밭은 정산 전용이에요.');return}
  if(type==='plant'&&riceBlocked(i))return pond()
  if(type==='bait'||type==='sell'||type==='axe'||type==='can'){
   if(!atShop()){ctx.notice('가게 앞에서만 거래할 수 있어.');return}
   if(perform(s,a,islandNow()))save()
   show(3);return
  }
  panel.close()
  async function begin(){
   const farm=farmAction(type)
   if(type==='upgrade'){
    const timed=ctx.timedUpgrade?.(i)
    if(timed!==undefined){if(!timed)ctx.notice('내 집·공사 중 여부와 필요한 재료를 확인하세요.');return}
   }
   if(type==='upgrade'&&ctx.profile?.locked()){
    ctx.notice('저장 상태를 확인한 뒤 공사를 시작해 줘.');return
   }
   if(farm){
    patch=Math.floor(i/bedsPerField)
    const pos=ctx.player().position,[x,z]=plotCenters[i]!
    if(!atWorkReach(pos,{x,z},1.34)){ctx.notice('밭 앞이 막혔어. 자리가 나면 다시 시도해 줘.');return}
    if(fixedFieldScope(i,!!ctx.profile||guestStorage(),!!ctx.garden)==='unavailable'||ctx.profile?.locked()||(ctx.garden&&ctx.profile&&!ctx.profile.ready())){ctx.notice('공동 텃밭 연결과 저장 상태를 확인하고 다시 돌봐 줘.');return}
   }
   if(type==='chop'&&resources){
    if(!s.axe||!resources.can('home',0,'tree',i)){ctx.notice('공동 나무가 아직 자라거나 연결을 기다리고 있어.');return}
    resourceJob={region:'home',seed:0,kind:'tree',slot:i};pending=undefined;job='chop';index=i;start=undefined;el('game').classList.add('working');return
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
    const now=farm?farmTime():islandNow()
    if(!perform(s,a,now+(type==='water'?farmContact*1000:0))){ctx.notice('필요한 도구와 재료를 확인해 줘.');return}
    if(type==='chop')harvestEvent('wood',3)
    if(type==='upgrade')harvestEvent('craft')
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
 const free=freePlotControls({ctx:{...ctx,freeBlocked:(x,z)=>ctx.freeBlocked(x,z)||common.occupied(x,z)},s,panel,working,distance,farmTime,seed:()=>seed,save,show,select:spot=>{freeCell=spot},approachWork,
  begin(previous,type,crop,notice){
   freeBefore=previous;harvested=crop;pending=undefined;start=undefined;index=-1
   freeJob=true;job=type;villaNote=notice
   el('game').classList.add('working')
  }
 })
 const {freeObstacle,closeFree,digCandidate,openFree,careFreeExpansion,careFree}=free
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
 const orchard=orchardControls({ctx,s,panel,page:()=>page,setPage:value=>{page=value},working,show,atShop,save,distance,choice,move,approachWork,
  begin(i,type,crop,motion){
   pending=undefined;start=undefined;index=i;harvested=crop;job=type;orchardJob=motion
   el('game').classList.add('working')
  }
 })
 const {workOrchard,nearGrove}=orchard
 function renderPanel(){
  const plots=page===0?visiblePlots(ctx.now()):s.plots
  if(page===0)fieldKey=JSON.stringify(plots)
  return renderWorkshopPanel({ctx,panel,s:resourceState(),owners,page,patch,seed,cell,treeKind:orchard.treeKind(),temporary,freeCell,plots,
   farmTime,freeObstacle,riceBlocked,nearest,awayTree})
 }
 const content=()=>renderPanel().content()
 const portPage=()=>renderPanel().portPage()
 // One short line under each tool: what it can do for you right now.
 function toolNotes():ToolNotes{
  const home=ctx.onHome(),now=farmTime(),stages=s.plots.filter(p=>p.crop>=0).map(p=>stage(p,now)),ripe=stages.filter(n=>n===3).length
  return {
   fish:s.worms?'지렁이 '+s.worms+'마리':'미끼 없이도 가능',
   tab1:!s.axe?prices.axe+'마일에 구입':home&&!nearest()?'나무가 자라는 중':'나무 베기',
   tab2:!home?'꾸익 섬에서':'집 넓히고 꾸미기',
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
   panel.close();move(mileageShopDoor.x,mileageShopDoor.z,0,()=>show(3,focusTrees));return
  }
  ctx.reset();page=tab;lastSecond=Math.floor(islandNow()/1000)
  const menu=page<0
  panel.innerHTML=toolHeader(owners[ctx.active()]!,s.miles,s.wood,!menu)+
   (menu?toolTiles(toolNotes()):
    '<nav>'+tabs.map((label,i)=>button('tab'+i,label,i===page)).join('')+'</nav><article>'+content()+'</article>')+
   (temporary?'<small>이번 접속 동안만 저장돼요</small>':'')
  if(menu)panel.append(common.entry(),fixed.entry())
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
   if(code==='lava-rod'&&!ctx.profile&&!resources&&localLavaDraft()&&ctx.region()==='lava'){
    const old=s.rodRack,miles=s.miles,ok=ownsRod(s,'lava')?equipRod(s,'lava'):lavaRodSale(true,ctx.region(),ctx.variant(),ctx.player().position,s)
    if(ok&&!save()){s.miles=miles;if(old)s.rodRack=old;else delete s.rodRack}
    portPage();return
   }
   if(!ctx.profile?.locked()&&(code==='gift'||code==='supply'||code==='sell'||code==='bait')&&trade(s,ctx.region(),code))save()
   portPage();return
  }
  if(code==='tab3'&&atPort()){show(4);return}
  if(code==='fish'||code==='satchel'){panel.close();el(code).click();return}
  if(!ctx.onHome()&&code==='tab1'){show(1);return}
  if(!ctx.onHome()&&page===1&&code==='away-axe'){
   if(ctx.profile?.locked()){panel.close();ctx.notice('저장 상태를 확인해 줘.');return}
   if(perform(s,{type:'axe',i:0},islandNow()))save()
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
   approachHouse(i)
   return
  }
  act({type:type as Action['type'],i,crop:seed})
 }
 panel.onclose=ctx.reset
 if(!ctx.profile)window.addEventListener('storage',e=>{if(e.key===key){refreshSettlement(s,load());yard.refresh();decor.refresh();if(panel.open)show(page)}})
 function tick(t:number){
  if(typeof document==='undefined'||!document.hidden)resources?.tick()
  if(job&&start===undefined){
   start=t;workTempo=1
   if(job==='dig'&&adventureLoot()){
    const c=nativeEquippedSpecialty(ctx.active(),'shovel',true),hour=(new Date(islandNow()).getUTCHours()+9)%24
    workTempo=1/nativeToolEffects(c,{region:ctx.region(),weather:islandSky().rain>0?'rain':'clear',hour}).shovelTime
   }
  }
  const dt=jobAge(t)
  const duration=job==='upgrade'?constructionDuration:
   job==='east'?expansionSeconds:job==='orchard'?orchardDuration:workDuration(job)
  if(resourceJob&&job&&dt>=duration){
   const claim=resourceJob,actor=ctx.player();resourceJob=undefined;job='';requesting=true
   const valid=claim.region===ctx.region()&&claim.seed===ctx.variant()
   void (valid?resources!.claim(claim.region,claim.seed,claim.kind,claim.slot,{x:actor.position.x,z:actor.position.z,yaw:actor.rotation.y}):Promise.resolve(false)).then(ok=>{
    if(ok){harvestEvent(claim.kind==='tree'?'wood':claim.kind,claim.kind==='tree'?3:1);ctx.notice(claim.kind==='tree'?'목재 3개 · +30마일':'채집 +1 · 공동 자원 갱신!')}
    else ctx.notice('공동 자원이 바뀌었거나 저장을 확인해야 해.')
   }).finally(()=>{requesting=false;el('game').classList.remove('working');void resources!.refresh()})
  }else if(job&&dt>=duration){
   el('game').classList.remove('working')
   ctx.notice(villaNote??orchardJob?.message??(job==='east'?'동쪽 들판 12칸 개간 완료! 도구에서 들판을 가꿔 봐.':
    job==='upgrade'?'집 확장 완료! 새로 넓어진 방을 둘러보자.':
    job==='chop'?'목재 3개 · +30마일':job==='harvest'?'수확 완료 · +20마일':job==='water'?'물 주기 완료! 자라는 동안 산책할까?':'완료! T로 도구를 열어 봐.'))
   job='';applePick=-1;orchardJob=undefined;villaNote=undefined;freeJob=false;woodlandJob=-1
  }
  ctx.forest.tick(job==='chop'&&index===-1&&woodlandJob<0?dt:Infinity)
  localWoods?.(book.woods(),woodlandJob,woodlandJob>=0&&job==='chop'?dt:Infinity,islandNow())
  const plots=visiblePlots(t)
  if(panel.open&&(page===0||page===1||page===2||page===meadowPage||page===grovePage||page===freePage)&&(lastSecond!==Math.floor(islandNow()/1000)||page===0&&fieldKey!==JSON.stringify(plots))){
   lastSecond=Math.floor(islandNow()/1000)
   const article=panel.querySelector('article')!
   const next=document.createElement('article')
   next.innerHTML=content()
   // Keep unrelated controls stable while crop and regrowth timers advance.
   next.childNodes.forEach((row,i)=>{
    const old=article.childNodes[i]
    if(old&&!old.isEqualNode(row))old.replaceWith(row.cloneNode(true))
   })
  }
  const base=resourceState(),fixedVisual=fixed.display(plots,dt),visual=fixedVisual===base.plots?base:{...base,plots:fixedVisual}
  draw(visual,t,job,index,dt,fixed.active()?fixed.now():farmTime(),islandNow(),job==='harvest'?applePick:-1)
  drawOrchard(s.orchard,islandNow(),orchardJob?.slot,job,dt)
  const onGrass=index>=plotCenters.length&&index<plotCenters.length+bedSites.length
  drawMeadow(job&&onGrass&&dt<farmContact?previousMeadow:s.meadow,farmTime(),t,eastOpen(s),job==='east'?dt:undefined)
  drawFree(ctx.region(),ctx.variant(),common.display((freeJob&&dt<farmContact?freeBefore:s.freePlots)??[],dt),ctx.profile?.commonFarm?common.now():farmTime(),t,ctx.freeVisible())
  const construction=job==='upgrade'
  progress(job==='upgrade'?owners[index]+' 집 증축':'',dt)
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
   if(resources&&resources.until('home',0,'tree',i)>islandNow())return
   const got=pickApples(s,i,islandNow())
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
  const left=fruitReady(resourceState(),i)-islandNow(),ripe=left<=0
  choice.show('사과나무',ripe?'사과가 빨갛게 익었어. 어떻게 할까?':'사과는 '+wait(left)+' 뒤에 다시 열려. 어떻게 할까?',[
   {key:'pick',text:'사과만 따기',note:ripe?'사과 '+applesPerTree+'개 · 나무는 그대로':wait(left)+' 뒤에',main:ripe,run:ripe?()=>pickApple(i):undefined},
   fell(()=>act({type:'chop',i}))])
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
   if(resources){
    const region=ctx.region(),seed=ctx.variant(),slot=ctx.forest.slot(tree)
    if(slot<0||!resources.can(region,seed,'tree',slot)){ctx.notice('공동 원정 나무의 등록 또는 연결을 기다려 줘.');return}
    approachWork(tree.x,tree.z,axeReach,()=>{if(working()||region!==ctx.region()||seed!==ctx.variant()||!resources.can(region,seed,'tree',slot))return
     resourceJob={region,seed,kind:'tree',slot};pending=undefined;job='chop';index=-1;start=undefined;el('game').classList.add('working')})
    return
   }
   tendVilla('chop',tree,()=>{
    if(ctx.profile?.locked()){ctx.notice('저장 상태를 확인한 뒤 나무를 베어 줘.');return}
    const note=ctx.forest.chop(tree,s)
    if(!note){ctx.notice('나무 상태를 다시 확인해 줘.');return}
    const bonus=specialtyWood();harvestEvent('wood',bonus?4:3)
    save();return note+(bonus?' · 섬 특화 도끼 목재 +1':'')
   })
  }}
 }
 function woodlandAction(){
  if(!localWoods||!ctx.onHome())return
  const pos=ctx.player().position,tree=nearestWoodland(book.woods(),islandNow(),pos.x,pos.z)
  if(!tree)return
  return {label:s.axe?'나무 베기':'도끼 사러 가기',run:()=>{
   if(working()||panel.open||!ctx.onHome())return
   if(!s.axe){show(3);return}
   approachWork(tree.x,tree.z,axeReach,()=>{
    if(working()||!ctx.onHome()||!atWorkReach(ctx.player().position,tree,axeReach))return
    const cuts=book.woods(),old=cuts[tree.index]!,wood=s.wood,miles=s.miles
    if(!fellWoodland(s,cuts,tree.index,islandNow()))return
    const bonus=specialtyWood()
    if(!save()){cuts[tree.index]=old;s.wood=wood;s.miles=miles;return}
    harvestEvent('wood',bonus?4:3);if(bonus)villaNote='섬 특화 도끼로 목재 4개 · +30마일';pending=undefined;start=undefined;index=-1;job='chop'
    woodlandJob=tree.index;el('game').classList.add('working')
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
  if(tool==='axe'){const chop=woodlandAction();if(chop)return chop}
  const suggestion=fieldShortcut(tool,resourceState(),ctx.player().position,plotCenters,seed,farmTime(),islandNow())
  if(!suggestion)return
  if('action' in suggestion&&suggestion.action.type==='chop'){
   const i=suggestion.action.i
   if(fruitReady(resourceState(),i)<=islandNow())return {label:'사과나무 살펴보기',run:()=>{if(enabled())appleTree(i)}}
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
  if(atShop())return {label:'꾸익 상점',run:()=>show(3)}
  const grove=nearGrove()
  if(grove)return grove
  const meadow=nearGrass()
  if(meadow)return meadow
  for(const [i,home] of houses.entries()){
   const {x,z}=ctx.player().position
   if(home&&(!memberWorld()||i===ctx.active())&&atHomeDoor(home.role,x,z))
    return {label:home.name+'의 집 들어가기',run:()=>ctx.enter(i,s.levels[i]??0)}
  }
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
  if(Math.abs(ctx.player().position.x-x)<8.2&&Math.abs(ctx.player().position.z-z)<4.1)return {label:'내 섬 꾸미기',run:yard.show}
  const tree=nearest()
  if(tree&&tree.d<3.55)return {label:'사과나무 살펴보기',run:()=>appleTree(tree.i)}
  return woodlandAction()
 }
 const blocked=(x:number,z:number)=>decor.blocked(x,z)||treeBlocks(s.orchard,x,z)||book.blocked(x,z)||mileageShopBlocked(x,z)||railBlocks(s.meadow,x,z)
 return {markets,decor,yard,book,yardButton,adventureLoot,claimLoot,relicRank,equippedRelicRank,relicUpgradeReason,rankRelic,tendVilla,save,saveTransport,quest,quick,spend,observe,peerAge,state:()=>s,visibleForage,nearby,gather,findPlant,show,tick,inventory,recordCatch,working,blocked,open:()=>panel.open||choice.open()||markets.open()}
}
