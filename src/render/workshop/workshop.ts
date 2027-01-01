import {treeControls} from './tree-controls.ts'
import type {ToolNotes} from '../hud/tool-menu.ts'
import { workshopSave } from './workshop-save.ts'
import { workshopRewards } from './workshop-rewards.ts'
import { lavaRodSale,localLavaDraft } from '../../world/fishing/lava-fishing.ts'
import { ownsRod,equipRod } from '../../world/fishing/gear/fishing-rods.ts'
import { nativeEquippedSpecialty } from '../../app/local-specialty.ts'
import { nativeToolEffects } from '../../world/gear-dungeon/native-tools.ts'
import { portShelf } from '../halls/port-shelf.ts'
import { islandNow,islandSky } from '../../island-time.ts'
import { axeReach } from '../../world/land/island-trees.ts'
import { marketMenus } from '../market-square/market-menus.ts'
import { atWorkReach,workStance } from '../../world/forge/work-stance.ts'
import { harvested as harvestEvent } from '../online/harvest-events.ts'
import { seatRole,seatNames,legacyHouseRole,guestStorage } from '../online/island-storage.ts'
import { atHomeDoor,mainHomes } from '../../world/homes/main-homes.ts'
import { memberWorld,seatLimit } from '../../world/homes/house-lots.ts'
import { onIslet,othersGround } from '../../world/farming/home-beds.ts'
import { savedIn } from '../../world/homestead/isle-frame.ts'
import { toolHeader,toolTiles } from '../hud/tool-menu.ts'
import { questBook } from '../quests/quest-book.ts'
import { craft,recipes } from '../../world/forge/workbench.ts'
import { fieldShortcut } from '../../world/farming/field-shortcut.ts'
import { fixedFieldScope } from '../../world/farming/field-access.ts'
import type { FieldDirection,Point } from '../../world/farming/free-farm.ts'
import { freeFarmView } from '../farming/free-farm-view.ts'
import { bedsPerField } from '../../world/farming/fields.ts'
import { farmCenters,farmHalf,farmSoil,meadowFrom,nearestBed,workPlot } from '../../world/farming/farm-beds.ts'
import { buySeeds,haveSeed,railBlocks,railClear,refundEast,tend,turnRail,type Meadow,type Task } from '../../world/farming/meadow.ts'
import { meadowView } from '../farming/meadow.ts'
import { treeBlocks } from '../../world/farming/orchard.ts'
import { growingBlocked } from '../../world/farming/growing-grounds.ts'
import { orchardView,orchardDuration } from '../farming/orchard-view.ts'
import { constructionDuration,constructionMeter } from '../homes/construction.ts'
import type { Tool } from '../../world/forge/equipment.ts'
import { yardStudio } from '../homes/yard-studio.ts'
import { villageDecor } from '../plaza/village-decor.ts'
import { atCounter,stores,trade } from '../../world/shops/port-shops.ts'
import { isleBaitPress } from '../fishing/market/isle-bait-row.ts'
import { crops,perform,prices,produceName,rice,refreshSettlement,stage,type Action } from '../../world/land/settlement.ts'
import { settlementView } from '../homes/settlement-view.ts'
import { farmAction } from '../farming/garden-sync.ts'
import { farmContact,farmDuration,farmMotion,workDuration } from '../../world/farming/farm-motion.ts'
import type { Pose } from '../../world/talk/pair.ts'
import type { Host,OrchardMotion } from './contracts.ts'
import { button,tabs,bench,grovePage,freePage,renderWorkshopPanel } from './panel-content.ts'
import { before } from '../../world/farming/till-aim.ts'
import { clearBed } from './clear-bed.ts'
import { freePlotControls } from './free-plot-controls.ts'
import { orchardControls } from './orchard-controls.ts'
import { commonFarmPanel } from './common-farm-panel.ts'
import { fixedFarmPanel } from './fixed-farm-panel.ts'
import { forageControls } from './forage-controls.ts'
import { sowing } from './sowing.ts'
import { tilling } from './tilling.ts'
const key='kkuik.homestead.v1'
const el=(id:string)=>document.getElementById(id)!
export function workshop(ctx:Host){
 const owners=seatNames()
 const houses=legacyHouseRole(0)<0?[]:owners.map((_,i)=>mainHomes[legacyHouseRole(i)])
 function approachHouse(i:number,arrive?:()=>void){
  const lot=houses[i];if(!lot)return ctx.notice('집 위치를 확인하고 있어요.');const {x,z}=lot.door
  move(x,z,0,arrive)
 }
 const {book,s,save,saveTransport,load,temporary}=workshopSave(ctx,key)
 const shared=ctx.garden?.wide?ctx.garden:undefined // every bed of 꾸익섬 is the whole world's
 if(!shared&&refundEast(s))save()
 const resources=ctx.resources;if(resources)ctx.forest.shared(resources)
 const visibleForage=()=>resources?.forage(s.forage)??s.forage
 const resourceState=()=>resources?{...s,cut:resources.cuts('home',0,s.cut.length),forage:visibleForage()}:s
 let page=-1,seed=0,lastSecond=-1
 const atPort=()=>atCounter(ctx.region(),ctx.variant(),ctx.player().position)
 // The mile shop is a page of the tool menu, open anywhere on 꾸익섬.
 const atShop=()=>ctx.onHome()
 const draw=settlementView(ctx.home)
 const progress=constructionMeter()
 const drawMeadow=meadowView(ctx.home)
 const drawFree=freeFarmView(ctx.home.parent??ctx.home,ctx.tilled,()=>ctx.player().position)
 let freeCell:Point|undefined,freeBefore:typeof s.freePlots,freeJob=false
 const drawOrchard=orchardView(ctx.home)
 let orchardJob:OrchardMotion|undefined
 let slot=farmHalf(false)[0]!,previousMeadow:Meadow|undefined
 const panel=document.createElement('dialog')
 panel.id='studio'
 document.body.append(panel);const beginShared=(action:string,crop:number|undefined)=>{pending=undefined;start=undefined;index=-1;harvested=crop;job=action;freeJob=false;el('game').classList.add('working')};const common=commonFarmPanel(ctx,s,panel,()=>working(),beginShared),fixed=fixedFarmPanel(ctx,s,panel,()=>working(),beginShared,approachWork,()=>{slot=0;show(0)})
 const farmTime=()=>ctx.garden?.now()??islandNow()
 const motion=farmMotion()
 let pending:{i:number,old:typeof s.plots[number]}|undefined,requesting=false
 const peerAge=(p:Pose)=>farmAction(p.action)?motion.age(ctx.now()):p.age
 function observe(p:Pose|null,farmHint=false){
  motion.observe(p&&farmAction(p.action)?p:null,ctx.now(),s.plots,ctx.garden?.revision()??0)
  ctx.garden?.tick(p?.garden??0);common.personalTick(farmHint||!!p&&farmAction(p.action))
 }
 let job='',start:number|undefined,index=0,workTempo=1
 const jobAge=(t:number)=>(t-(start??t))*workTempo
 let resourceJob:{region:ReturnType<Host['region']>,seed:number,kind:'tree'|'flower'|'mushroom',slot:number}|undefined
 let harvested:number|'coconut'|undefined
 let villaNote:string|undefined
 function tendVilla(type:'plant'|'water'|'harvest'|'chop',spot:{x:number,z:number},apply:()=>string|undefined,crop?:number|'coconut'){
  if(working())return
  const region=ctx.region(),seed=ctx.variant(),seat=ctx.active(),tree=type==='chop'||crop!==undefined,reach=tree?axeReach:1.34
  approachWork(spot.x,spot.z,reach,()=>{
   if(working()||region!==ctx.region()||seed!==ctx.variant()||seat!==ctx.active())return
   if(!atWorkReach(ctx.player().position,spot,reach)){ctx.notice(tree?'나무 앞을 비워 줘.':'밭 앞을 비워 줘.');return}
   const note=apply()
   if(!note)return
   villaNote=note;harvested=crop;pending=undefined
   start=undefined;index=-1;job=type
   el('game').classList.add('working')
  })
 }
 const visiblePlots=(t:number)=>motion.display(s.plots,t,requesting||(job&&jobAge(t)<farmContact)?pending:undefined)
 let fieldKey=''
 const working=()=>requesting||job!==''
 const distance=(x:number,z:number)=>Math.hypot(ctx.player().position.x-x,ctx.player().position.z-z)
 const forest=treeControls({ctx,s,bonus:()=>specialtyWood(),busy:()=>working()||panel.open,show:i=>show(i),save:()=>save(),tend:tendVilla,approach:(x,z,reach,arrive)=>approachWork(x,z,reach,arrive),
  claim(slot){resourceJob={region:ctx.region(),seed:ctx.onHome()?0:ctx.variant(),kind:'tree',slot};pending=undefined;harvested=undefined;job='chop';index=-1;start=undefined;el('game').classList.add('working')}})
 const {awayTree,choice}=forest
 const quest=questBook(ctx.profile,ctx.active,s,save,ctx.notice)
 const {gather,findPlant}=forageControls({ctx,s,panel,working,resourceState,save,temporary,distance,blocked:(x,z)=>blocked(x,z),
  begin(kind,slot){resourceJob={region:'home',seed:0,kind,slot};pending=undefined;harvested=undefined;job='harvest';index=-1;start=undefined;el('game').classList.add('working')}})
 const saveDesign=()=>{save();if(ctx.profile)void ctx.profile.flush();return !temporary()}
 const markets=marketMenus({stock:()=>s,locked:()=>!!ctx.profile?.locked(),save:saveDesign,reset:ctx.reset})
 const decor=villageDecor({home:ctx.home,taken:(x,z)=>yard.blocked(x,z)||common.beds(x,z),stock:()=>s,player:()=>ctx.player().position,people:ctx.people,
  reset:ctx.reset,locked:()=>ctx.profile?.locked()??false,save:saveDesign})
 const yard=yardStudio({home:ctx.home,book,stock:()=>s,active:ctx.active,people:ctx.people,player:()=>ctx.player().position,onHome:ctx.onHome,reset:ctx.reset,
  locked:()=>ctx.profile?.locked()??false,save:saveDesign,notice:ctx.notice,beds:common.beds})
 const {adventureLoot,specialtyWood,relicRank,equippedRelicRank,relicUpgradeReason,rankRelic,claimLoot,yardButton,spend,recordCatch,inventory}=workshopRewards(ctx,s,book,save,yard,decor)
 function move(x:number,z:number,d:number,arrive=()=>{}){
  ctx.walk(x,z+d,()=>{ctx.player().rotation.y=Math.PI;arrive()})
 }
 function approachWork(x:number,z:number,reach:number,arrive:()=>void){
  const actor=ctx.player(),target={x,z}
  const stance=workStance(actor.position,target,reach,ctx.onHome()?(u,v)=>growingBlocked(u,v)||railBlocks(s.meadow,u,v):undefined)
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
 type Errand=Action|{type:'restore',i:number,crop?:number}
 function act(errand:Errand):void{
  const a=errand as Action,{i}=a,type:Errand['type']=errand.type;if(!shared&&farmAction(type)&&i>=meadowFrom)return care(type as Task,i,a.crop)
  if(i<bedsPerField&&ctx.profile?.commonFarm?.fixed.status()?.draining&&(type==='dig'||type==='plant')){ctx.notice('기존 밭은 정산 전용이에요.');return}
  if(type==='bait'||type==='sell'||type==='axe'||type==='can'){
   if(!atShop()){ctx.notice('꾸익 섬에서 거래할 수 있어.');return}
   if(perform(s,a,islandNow()))save()
   show(3);return
  }
  panel.close()
  async function begin(){
   const farm=farmAction(type)||type==='restore'
   if(type==='upgrade'){
    const timed=ctx.timedUpgrade?.(i)
    if(timed!==undefined){if(!timed)ctx.notice('내 집·공사 중 여부와 필요한 재료를 확인하세요.');return}
   }
   if(type==='upgrade'&&ctx.profile?.locked()){
    ctx.notice('저장 상태를 확인한 뒤 공사를 시작해 줘.');return
   }
   if(farm){
    slot=i
    const pos=ctx.player().position,[x,z]=farmCenters[i]!
    if(!atWorkReach(pos,{x,z},1.34)){ctx.notice('밭 앞이 막혔어. 자리가 나면 다시 시도해 줘.');return}
    if(fixedFieldScope(i,!!ctx.profile||guestStorage(),!!ctx.garden)==='unavailable'||ctx.profile?.locked()||(ctx.garden&&ctx.profile&&!ctx.profile.ready())){ctx.notice('공동 텃밭 연결과 저장 상태를 확인하고 다시 돌봐 줘.');return}
   }
   pending=farm&&s.plots[i]?{i,old:{...s.plots[i]!}}:undefined;previousMeadow=structuredClone(s.meadow)
   if(farm&&ctx.garden&&(shared||i<bedsPerField)){
    requesting=true;el('game').classList.add('working')
    try{
     if(!await ctx.garden.apply(a)){
      ctx.notice('밭 상태가 바뀌었거나 도구가 부족해. 텃밭을 다시 확인해 줘.');return
     }
    }catch{ctx.notice('공동 텃밭 연결을 확인해 줘. 다시 불러오는 중이야.');void ctx.garden.refresh().catch(()=>{});return}
    finally{requesting=false;el('game').classList.remove('working')}
   }else{
    const now=farm?farmTime():islandNow()
    if(type==='plant'&&i>=bedsPerField&&!haveSeed(s,a.crop??0)){ctx.notice('씨앗을 살 마일이 모자라.');return}
    if(!workPlot(s,a,now+(type==='water'?farmContact*1000:0))){ctx.notice('필요한 도구와 재료를 확인해 줘.');return}
    if(type==='upgrade')harvestEvent('craft')
    save()
   }
   harvested=type==='harvest'?(pending?.old??previousMeadow?.beds[i-meadowFrom])?.crop:undefined
   start=undefined;index=i;job=type==='restore'?'dig':type
   el('game').classList.add('working')
  }
  if(type==='upgrade')approachHouse(i,begin)
  else{
   const [x,z]=farmCenters[i]!
   approachWork(x,z,1.34,begin)
  }
 }
 const sower=sowing({ctx,s,last:()=>seed,busy:()=>working()||panel.open,plant(i,crop){seed=crop;act({type:'plant',i,crop})}})
 const request=(on:boolean)=>{requesting=on;el('game').classList.toggle('working',on)}
 const free=freePlotControls({ctx:{...ctx,freeBlocked:(x,z)=>ctx.freeBlocked(x,z)||common.occupied(x,z)||ctx.onHome()&&(yard.covers(x,z)||othersGround(seatRole(ctx.active()),seatLimit(),x,z))},s,panel,working,farmTime,seed:()=>seed,choose:crop=>{seed=crop},ask:sower.ask,save,show,select:spot=>{freeCell=spot},approachWork,
  request,
  begin(previous,type,crop,notice){
   freeBefore=previous;harvested=crop;pending=undefined;start=undefined;index=-1
   freeJob=true;job=type;villaNote=notice
   el('game').classList.add('working')
  }
 })
 const {freeObstacle,closeFree,chore,openFree,careFreeExpansion,careFree}=free,lawn=clearBed()
 const till=tilling({ctx,s,beds:free.beds,tillable:free.tillable,view:el('view'),scene:ctx.home.parent??ctx.home,free:p=>careFree('dig',p),farm:i=>act({type:'dig',i})})
 // The meadow's own beds, by their slot on the farm.
 function care(type:Task,at:number,crop=seed):void{
  if(shared)return act({type,i:at,crop})
  const i=at-meadowFrom,[x,z]=farmCenters[at]!;slot=at
  panel.close()
  approachWork(x,z,1.34,()=>{
   const p=ctx.player().position
   if(!atWorkReach(p,{x,z},1.34)){ctx.notice('밭 앞을 비워 줘.');return}
   if(ctx.profile?.locked()||(ctx.garden&&!ctx.profile?.ready())){ctx.notice('저장 상태를 확인해 줘.');return}
   if(type==='plant'&&!haveSeed(s,crop)){ctx.notice('씨앗을 살 마일이 모자라.');return}
   previousMeadow=structuredClone(s.meadow)
   if(!tend(s,type,i,crop,farmTime()+(type==='water'?farmContact*1000:0))){
    ctx.notice('밭과 씨앗을 다시 확인해 줘.');return
   }
   save()
   harvested=type==='harvest'?previousMeadow?.beds[i]?.crop:undefined
   pending=undefined;start=undefined;index=at;job=type==='restore'?'dig':type
   el('game').classList.add('working')
  })
 }
 const orchard=orchardControls({ctx,s,panel,page:()=>page,setPage:value=>{page=value},working,show,atShop,save,distance,choice,move,approachWork,request,
  begin(i,type,crop,motion){
   pending=undefined;start=undefined;index=i;harvested=crop;job=type;orchardJob=motion
   el('game').classList.add('working')
  }
 })
 const {workOrchard,nearGrove}=orchard
 function renderPanel(){
  const plots=page===0?visiblePlots(ctx.now()):s.plots
  if(page===0)fieldKey=JSON.stringify(plots)
  return renderWorkshopPanel({ctx,panel,s:page===freePage?free.whole():resourceState(),owners,page,seed,slot,treeKind:orchard.treeKind(),temporary:temporary(),freeCell,plots,
   farmTime,freeObstacle,awayTree})
 }
 const content=()=>renderPanel().content()
 const portPage=()=>{renderPanel().portPage();portShelf(panel,s,ctx.region(),{now:islandNow,locked:()=>!!ctx.profile?.locked(),bought(){save();portPage()}})}
 // One short line under each tool: what it can do for you right now.
 function toolNotes():ToolNotes{
  const home=ctx.onHome(),now=farmTime(),stages=s.plots.filter(p=>p.crop>=0).map(p=>stage(p,now)),ripe=stages.filter(n=>n===3).length
  return {
   fish:s.worms?'지렁이 '+s.worms+'마리':'미끼 없이도 가능',
   tab1:!s.axe?prices.axe+'마일에 구입':!awayTree(Infinity)?'나무가 자라는 중':'나무 베기',
   tab2:!home?'꾸익 섬에서':'집 넓히고 꾸미기',
   tab0:!home?'꾸익 섬에서':ripe?ripe+'칸 수확 가능':stages.length?stages.length+'칸 자라는 중':'씨앗 심기',
   tab3:!home?'꾸익 섬에서':'사고팔기',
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
   ctx.notice('마일 상점은 꾸익 섬에서 열 수 있어.');return
  }
  ctx.reset();page=tab;lastSecond=Math.floor(islandNow()/1000)
  const menu=page<0
  panel.innerHTML=toolHeader(owners[ctx.active()]!,s.miles,s.wood,!menu)+
   (menu?toolTiles(toolNotes()):
    '<nav>'+tabs.map((label,i)=>button('tab'+i,label,i===page)).join('')+'</nav><article>'+content()+'</article>')+
   (temporary()?'<small>이번 접속 동안만 저장돼요</small>':'')
  if(menu){
   panel.append(common.entry(),fixed.entry());const near=ctx.freeVisible()?closeFree():undefined
   if(near){freeCell={x:near.x,z:near.z};panel.insertAdjacentHTML('beforeend',button('freeopen','옆에 있는 밭 넓히기 · 잔디로 되돌리기'))}
  }
  if(!panel.open)panel.showModal()
  if(focusTrees)panel.querySelector('#orchard-seeds')?.scrollIntoView({block:'start'})
  else if(changingPage)panel.scrollTop=0
 }
 panel.onclick=e=>{
  const code=(e.target as HTMLElement).closest('button')?.dataset.job
  if(!code)return
  if(code==='close'){panel.close();return}
  if(code==='tools'){show();return}
  if(code==='freeopen'){show(freePage);return}
  if(page===freePage&&code.startsWith('free')){
   if(!freeCell)return
   if(/^freeseed[0-3]$/.test(code)){seed=Number(code.at(-1));show(freePage);return}
   if(/^freeexpand-(north|east|south|west)$/.test(code)){careFreeExpansion(code.slice(11) as FieldDirection,freeCell);return}
   const action=({freeplant:'plant',freewater:'water',freeharvest:'harvest',freerestore:'restore'} as const)[code as 'freeplant']
   if(action)careFree(action,freeCell)
   return
  }
  if(page===4){
   if(!atPort()){panel.close();return}if(code.startsWith('isleBait-')){if(!ctx.profile?.locked()&&isleBaitPress(s,ctx.region(),code))save();portPage();return}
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
  if(page===1&&code==='away-chop'){
   panel.close()
   forest.fellNearest()
   return
  }
  if(!ctx.onHome()){panel.close();ctx.notice('농사와 공사는 꾸익 섬에서 할 수 있어!');return}
  if(code==='yard'){panel.close();yard.show();return}
  if(code==='decor'){panel.close();decor.show();return}
  if(code==='bench'){show(bench);return}
  if(code.startsWith('orchard-'))return workOrchard(code)
  if(page===0&&code==='undo'&&slot>=meadowFrom)return care('restore',slot)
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
  if(type==='area'&&i<2){slot=farmHalf(i===1)[0]!;show(0);return}
  if(type==='cell'&&farmCenters[i]){slot=i;show(0);return}
  if(type==='seed'&&crops[i]){seed=i;show(0);return}
  if(type==='seedbuy'){
   if(page!==3||!atShop()||ctx.profile?.locked())return
   if(buySeeds(s,i))save()
   show(3);return
  }
  if(type==='rail'&&page===0){
   if(ctx.profile?.locked()||(ctx.garden&&!ctx.profile?.ready())){ctx.notice('저장 상태를 확인해 줘.');return}
   if(shared){
    const set=!s.meadow?.rails.includes(i)
    if(set&&!railClear(i,ctx.people()))ctx.notice('울타리를 놓을 자리를 비워 줘.')
    else void shared.rail(i,set).then(ok=>{if(!ok)ctx.notice('울타리가 방금 바뀌었어. 다시 봐 줘.');if(panel.open&&page===0)show(0)},()=>ctx.notice('밭 연결을 확인해 줘.'))
   }else if(turnRail(s,i,ctx.people())){save();show(0)}
   else ctx.notice('울타리를 놓을 자리를 비워 줘.')
   return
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
   job==='orchard'?orchardDuration:workDuration(job)
  if(resourceJob&&job&&dt>=duration){
   const claim=resourceJob,actor=ctx.player();resourceJob=undefined;job='';requesting=true
   const valid=claim.region===ctx.region()&&claim.seed===ctx.variant()
   void (valid?resources!.claim(claim.region,claim.seed,claim.kind,claim.slot,{x:actor.position.x,z:actor.position.z,yaw:actor.rotation.y}):Promise.resolve(false)).then(ok=>{
    if(ok){harvestEvent(claim.kind==='tree'?'wood':claim.kind,claim.kind==='tree'?3:1);ctx.notice(claim.kind==='tree'?'목재 3개 · +30마일':'채집 +1 · 공동 자원 갱신!')}
    else ctx.notice('공동 자원이 바뀌었거나 저장을 확인해야 해.')
   }).finally(()=>{requesting=false;el('game').classList.remove('working');void resources!.refresh()})
  }else if(job&&dt>=duration){
   el('game').classList.remove('working')
   ctx.notice(villaNote??orchardJob?.message??(job==='upgrade'?'집 확장 완료! 새로 넓어진 방을 둘러보자.':
    job==='chop'?'목재 3개 · +30마일':job==='harvest'?'수확 완료! 작물은 농산물 시장에서 팔아 봐.':job==='water'?'물 주기 완료! 자라는 동안 산책할까?':'완료! T로 도구를 열어 봐.'))
   job='';orchardJob=undefined;villaNote=undefined;freeJob=false
  }
  ctx.forest.tick(job==='chop'&&index===-1?dt:Infinity);forest.tick();till.tick(t,lawn.marked())
  const plots=visiblePlots(t)
  if(panel.open&&(page===0||page===1||page===2||page===grovePage||page===freePage)&&(lastSecond!==Math.floor(islandNow()/1000)||page===0&&fieldKey!==JSON.stringify(plots))){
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
  draw(visual,t,job,index,dt,fixed.active()?fixed.now():farmTime())
  drawOrchard(s.orchard,shared?farmTime():islandNow(),orchardJob?.slot,job,dt)
  const onGrass=index>=meadowFrom&&index<farmCenters.length
  drawMeadow(job&&onGrass&&dt<farmContact?previousMeadow:s.meadow,farmTime(),t)
  drawFree(ctx.region(),ctx.variant(),common.display((freeJob&&dt<farmContact?freeBefore:free.plots())??[],dt),ctx.profile?.commonFarm?common.now():farmTime(),t,ctx.freeVisible())
  const construction=job==='upgrade'
  progress(job==='upgrade'?owners[index]+' 집 증축':'',dt)
  const hammer=construction||job==='orchard'
  return {action:hammer?'build':job,crop:job==='harvest'?harvested:undefined,plot:farmAction(job)&&index>=0&&index<bedsPerField?index:undefined,dt:hammer?dt%farmDuration:dt,
   construction:construction?dt:undefined,orchardExpansion:job==='orchard',siteTime:dt}
 }
 function quick(tool:Tool):{label:string,run:()=>void}|undefined{
  if(tool==='pick')return {label:'곡괭이 쓰는 곳',run:()=>ctx.notice('곡괭이는 본섬 북쪽 반짝이 광산에서 써요. 지도에서 광산을 찾아봐요!')}
  if(!working()&&!panel.open&&!yard.open()&&!decor.open()&&ctx.freeVisible()&&(tool==='shovel'||tool==='can')){
   const square=tool==='shovel'&&!(ctx.onHome()&&nearGrove())?till.aim():undefined,p=closeFree()
   if(square)return square
   if(p){
    if(tool==='can'&&p.crop>=0&&stage(p,farmTime())===0&&s.can)return {label:'밭 물 주기',run:()=>careFree('water',p)}
    return p.crop<0?chore(p):{label:'밭 돌보기',run:()=>openFree(p)}
   }
  }
  if(!ctx.onHome()&&tool==='axe'&&!working()&&!panel.open)return awayTree(Infinity,true)
  const enabled=()=>ctx.onHome()&&!working()&&!panel.open&&!yard.open()&&!decor.open()
  if(!enabled())return
  if(tool==='shovel'||tool==='axe'){
   const grove=nearGrove()
   if(grove)return grove
   if(tool==='axe')return awayTree(Infinity,true)
  }
  if(tool!=='hammer'&&onIslet(savedIn('home',ctx.player().position)??ctx.player().position))return // the village fields are a long walk away
  const suggestion=fieldShortcut(tool,{can:s.can,plots:farmSoil(s)},ctx.player().position,farmCenters,seed,farmTime())
  if(!suggestion)return
  if('action' in suggestion&&suggestion.action.type==='plant')return sower.bed(suggestion.action.i)
  return {label:suggestion.label,run:()=>{
   if(!enabled())return
   if('tab' in suggestion)show(suggestion.tab)
   else act(suggestion.action)
  }}
 }
 function nearby(){
  if(atPort())return {label:stores[ctx.region()].name,run:()=>show(4)}
  const free=ctx.freeVisible()?closeFree():undefined
  if(free)return chore(free)
  if(!ctx.onHome())return awayTree(3.55)
  const grove=nearGrove()
  if(grove)return grove
  for(const [i,home] of houses.entries()){
   const {x,z}=ctx.player().position
   if(home&&(!memberWorld()||i===ctx.active())&&atHomeDoor(home.role,x,z))
    return {label:home.name+'의 집 들어가기',run:()=>ctx.enter(i,s.levels[i]??0)}
  }
  const me=ctx.player(),front=before({x:me.position.x,z:me.position.z,yaw:me.rotation.y},1),faced=nearestBed(front.x,front.z,1.7)
  const i=faced<0?nearestBed(me.position.x,me.position.z):faced,p=farmSoil(s,visiblePlots(ctx.now()))[i]
  if(p){
   const n=stage(p,farmTime())
   const use=(label:string,type:Action['type'])=>({label,run:()=>act({type,i,crop:seed})})
   if(n<0)return p.dug?sower.bed(i):use('밭 일구기','dig')
   if(n===0)return s.can?use('물 주기','water'):{label:'물뿌리개 사러 가기',run:()=>show(3)}
   if(n===3)return use(produceName(p.crop)+' 수확','harvest')
   if(n>=0)return {label:'농장 살피기',run:()=>{slot=i;show(0)}}
  }
  return awayTree(3.55)
 }
 const blocked=(x:number,z:number)=>decor.blocked(x,z)||treeBlocks(s.orchard,x,z)||book.blocked(x,z)||railBlocks(s.meadow,x,z)
 // The sheet names a bed; walking there, checks and rewards stay with the workshop.
 const desk={ready:()=>ctx.onHome()&&ctx.freeVisible(),state:()=>s,now:farmTime,bed:(type:Task,i:number,crop=seed)=>{if(type!=='restore'){seed=crop;act({type,i,crop})}},
  grass:(type:Task,i:number,crop=seed)=>{seed=crop;care(type,meadowFrom+i,crop)},free:(type:Task,p:Point,crop=seed)=>{seed=crop;careFree(type,p)}}
 /** Asked every frame, also when nothing is on offer, so that the button goes. */
 const offerClearing=(ready:boolean)=>lawn.offer(ready&&!yard.open()&&!decor.open()?free.clearing():undefined)
 return {offerClearing,desk,markets,decor,yard,book,yardButton,adventureLoot,claimLoot,relicRank,equippedRelicRank,relicUpgradeReason,rankRelic,tendVilla,save,saveTransport,quest,quick,spend,observe,peerAge,state:()=>s,visibleForage,nearby,gather,findPlant,show,tick,inventory,recordCatch,working,blocked,open:()=>panel.open||choice.open()||markets.open()||sower.open()}
}
