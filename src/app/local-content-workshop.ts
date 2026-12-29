import {yardPrices,yardBag,buyYardProp,placeYardProp,retrieveYardProp,validYardBag,type LocalDecoration,type YardToken} from './local-yard-inventory.ts'
import {seatRole} from '../render/island-storage.ts'
import {gardenInteriorCanPlace} from '../world/construction/garden-interior.ts'
import {homeTimers,houseWorksite} from './local-home-upgrades.ts'
import {tickConstruction} from './local-construction-motion.ts'
import {nativeBotanical,koreanHour} from './local-botany-sources.ts'
import {localSpecialty} from './local-specialty.ts'
import * as T from 'three'
import {cost,materials,projects,items,type Material,type ProjectKind,type ItemKind} from '../world/construction/catalog.ts'
import {command,target,type Board,type Project} from '../world/construction/project.ts'
import {gardenAction,withdrawExhibit,gardenView,species,growthStage,type Seed,type Garden,type Species,type Habitat,type Season,type Weather} from '../world/construction/garden.ts'
import {linkSurvey,planPath,planFence,planBridge,bridgeFloor,type Point,type FencePlan,type PathPlan,type BridgePlan} from '../world/custom-links.ts'
import type {Region} from '../world/terrain.ts'
import {customFence,customLink} from '../render/custom-links.ts'
import {drySoil,homePath} from '../world/placement.ts'
import type {Settlement} from '../world/settlement.ts'
import {islandIds,tiers,type Tier} from '../world/gear-dungeon/gear.ts'
import {craftKinds,specialty,type CraftKind} from '../world/gear-dungeon/specialty-craft.ts'
import {perkDemo} from '../world/gear-dungeon/island-passives.ts'
import {localSite,localSiteAt,rotatedFootprint,capePermission,withinSite,wallet,changeWallet,type Site} from './local-content-state.ts'
import {projectVisual,anchor,stageProject,stagePlant,stageItem,stageTool,disposeVisual,worldMetreLayer} from './local-content-visual.ts'
type Context={scene:T.Scene,notice:(s:string)=>void,home:T.Scene,host:HTMLElement,player:()=>T.Object3D,active:()=>0|1,region:()=>Region,seed:()=>number,available:()=>boolean,ground:(x:number,z:number)=>number|null,blocked:(x:number,z:number)=>boolean,purse:()=>Settlement,save:()=>boolean,reset:()=>void,now:()=>number,weather:()=>Weather,gardenOpen?:()=>boolean}
type Parcel={site:Site,project:ProjectKind,yaw?:number}
type PlantSite={id:string,site:Site};type InteriorPlant={id:string,x:number,z:number,source:Seed['source']}
type Decoration=LocalDecoration
type State={board:Board,parcels:Parcel[],garden:Garden,plants:PlantSite[],gardenInterior?:InteriorPlant[],decor:Decoration[],decorBag?:YardToken[],paths:PathPlan[],fences:FencePlan[],bridges:BridgePlan[]}
const sharedConstructionEnabled=false // Deliberately paused; preserve data and art without live funding actions.
const key='kkuik.local-content.single-world.v1',members=['a','b'],worldId='local-single-world'
const empty=():State=>({board:{worldId,revision:0,members,wallets:{a:cost(),b:cost()},reserved:[],history:[]},parcels:[],garden:{worldId,revision:0,members,inventory:[],specimens:[],collected:[]},plants:[],decor:[],paths:[],fences:[],bridges:[]})
function load():State{try{const s=JSON.parse(localStorage.getItem(key)??'null') as State|null
 if(s&&s.board.worldId===worldId&&s.garden.worldId===worldId&&Array.isArray(s.parcels)&&s.parcels.length<=25&&Array.isArray(s.plants)&&s.plants.length<=50&&Array.isArray(s.decor)&&s.decor.length<=24&&Array.isArray(s.paths)&&Array.isArray(s.fences)&&s.paths.length<=8&&s.fences.length<=8)return {...s,decorBag:validYardBag(s.decorBag),gardenInterior:Array.isArray(s.gardenInterior)&&s.gardenInterior.length<=16?s.gardenInterior.filter(p=>p&&typeof p.id==='string'&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&['seed','sapling'].includes(p.source)):[],bridges:Array.isArray(s.bridges)&&s.bridges.length<=8?s.bridges:[]}
 }catch{}return empty()}
const elem=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{const x=document.createElement(tag);x.textContent=text;return x}
const button=(label:string,f:()=>void)=>{const b=elem('button',label);b.type='button';b.onclick=f;return b}
const select=(rows:readonly [string,string][])=>{const s=elem('select');for(const [id,label] of rows){const o=elem('option',label);o.value=id;s.append(o)}return s}
export function localContent(c:Context){
 let phaseKey='',state=load(),candidate:Parcel|null=null,preview:T.Group|undefined,sequence=Date.now(),marks:Point[]=[],placeMark:Point|undefined,placeYaw=0,lastTick=0
 const layer=worldMetreLayer(c.home);const homeJobs=homeTimers({storage:localStorage,purse:c.purse,save:c.save,active:c.active,now:c.now,notice:c.notice}),worksite=houseWorksite(layer,homeJobs);let homeTick=-Infinity
 const completed=new T.Group(),plantsLayer=new T.Group(),deco=new T.Group(),paths=new T.Group();layer.add(completed,plantsLayer,deco,paths)
 const message=elem('output'),status=elem('p'),near=button('생활공방',()=>open());near.id='localContentButton';c.host.append(near)
 const dialog=elem('dialog');dialog.id='localContentDialog'
 const project=select(Object.entries(projects).map(([id,p])=>[id,p.name])),material=select([['wood','목재'],['iron','철광석'],['stone','돌'],['miles','마일리지']])
 const speciesList=select(Object.entries(species).map(([id,s])=>[id,s.name])),habitat=select(['woodland','tropical','alpine','desert','coastal','night'].map(x=>[x,x]))
 const plantZone=select([['personal','내 개인 섬 식재 (공동 식재는 기존 식물원)']])
 const item=select(Object.entries(yardPrices).map(([id,price])=>[id,items[id as ItemKind].name+' · '+price+'마일']))
 const ownedProp=select([]),placedProp=select([])
 ownedProp.setAttribute('aria-label','가방 소품');placedProp.setAttribute('aria-label','내 배치 소품');item.setAttribute('aria-label','구매할 정원 소품')
 const kind=select(craftKinds.map(k=>[k,k])),island=select(islandIds.map(k=>[k,k])),tier=select(tiers.map(t=>[String(t),t+'단계']))
 const style=select([['stone','돌길'],['brick','벽돌길'],['timber','나무길']])
 const amount=elem('input');amount.type='number';amount.min='1';amount.value='5'
 const say=(t:string)=>{message.textContent=t;if(!dialog.open)c.notice(t)}
 const wild=nativeBotanical(c.scene,c)
 const who=()=>members[c.active()]!, gear=localSpecialty(c.purse,c.save,who), onHome=()=>c.region()==='home'&&c.available()
 const surface={floor:(x:number,z:number)=>c.ground(x,z),blocked:(x:number,z:number)=>c.blocked(x,z)||homePath(x,z,.2)||!drySoil('home',c.seed(),x,z,.18)||(sharedConstructionEnabled&&state.parcels.some(p=>withinSite(p.site,x,z)))||state.decor.some(p=>withinSite(p.site,x,z))||state.plants.some(p=>withinSite(p.site,x,z))}
 const capeSurface=(area:'personal'|'public'|'route')=>({floor:surface.floor,blocked:(x:number,z:number)=>!capePermission(seatRole(c.active()),area,x,z)||surface.blocked(x,z)})
 const save=(next:State)=>{try{localStorage.setItem(key,JSON.stringify(next));state=next;return true}catch{say('로컬 기록 저장 실패');return false}}
 function transact(next:State,delta?:ReturnType<typeof cost>,sign=1){
  if(delta&&!changeWallet(c.purse(),delta,sign)){say('재료가 부족해요');return false}
  if(delta&&!c.save()){changeWallet(c.purse(),delta,-sign);say('기존 지갑 저장 실패');return false}
  if(!save(next)){if(delta){changeWallet(c.purse(),delta,-sign);c.save()}return false}
  return true
 }
 function currentArgs(){return {worldId,actor:who(),now:c.now(),revision:state.board.revision}}
 function act(cmd:Parameters<typeof command>[2]){
  if(!sharedConstructionEnabled)return
  if(!onHome()){say('본섬에서만 건설할 수 있어요');return}
  const board={...state.board,wallets:{...state.board.wallets,[who()]:wallet(c.purse())}}
  const next=command(board,currentArgs(),cmd)
  if(!next){say('조건·잔액·투표·공사 시간을 확인해 주세요');return}
  const old=state.board.project,delta=cmd.type==='donate'?{...cost(),[cmd.material]:cmd.amount}:cmd.type==='cancel'?old?.funded:undefined
  let parcels=state.parcels
  if(cmd.type==='propose'&&candidate)parcels=[...parcels,candidate]
  if(cmd.type==='cancel'&&old)parcels=parcels.filter(p=>p.site.id!==old.site)
  if(!transact({...state,board:next,parcels},delta,cmd.type==='cancel'?1:-1))return
  say('반영했어요');if(cmd.type==='propose'){candidate=null;clearPreview()}rebuild();refresh()
 }
 function clearPreview(){candidate=null;if(preview){disposeVisual(preview);preview=undefined}}
 function previewSite(exact=false){
  if(!sharedConstructionEnabled)return
  if(!onHome())return say('본섬에서 후보지를 찾아 주세요')
  clearPreview()
  if(exact&&!placeMark)return say('먼저 원하는 위치를 직접 지정하세요')
  const k=project.value as ProjectKind,model=projectVisual(k,placeYaw),id='site-'+(++sequence)
  const s=exact?localSiteAt(surface,placeMark!,model.w,model.d,id):localSite(surface,c.player().position,model.w,model.d,id)
  if(!s)return say('길과 집을 비켜 설 평평한 땅을 찾아 이동해 주세요')
  candidate={site:s,project:k,yaw:placeYaw};preview=anchor(model.root,s);layer.add(preview);say('후보지 '+s.x.toFixed(1)+' / '+s.z.toFixed(1)+' · 닫고 현장을 확인하세요')
 }
  function plantFrame(){
  for(const root of [...plantsLayer.children])if(root instanceof T.Group)disposeVisual(root)
  for(const p of state.plants){const v=state.garden.specimens.find(x=>x.id===p.id);if(v)stagePlant(plantsLayer,p.site,v.species,growthStage(v,c.now()))}
  phaseKey=state.garden.specimens.map(p=>growthStage(p,c.now())).join('/')
 }
 function rebuild(){
  for(const root of [...completed.children,...deco.children,...paths.children])if(root instanceof T.Group)disposeVisual(root);else root.removeFromParent()
  if(sharedConstructionEnabled)for(const p of state.parcels){const record=state.board.project?.site===p.site.id?state.board.project:state.board.history.find(h=>h.site===p.site.id)
   if(record&&record.phase!=='cancelled')stageProject(completed,p.site,p.project,record.phase,p.yaw??0)}
  plantFrame()
  for(const p of state.decor)stageItem(deco,p.site,p.kind,p.yaw)
  for(const p of [...state.paths,...state.bridges])paths.add(customLink(p))
  for(const p of state.fences)paths.add(customFence(p))
 }
 const gardenArgs=()=>({worldId,actor:who(),now:c.now(),revision:state.garden.revision})
 const season=():Season=>['winter','spring','summer','autumn','winter'][Math.floor((new Date(c.now()).getMonth()+1)/3)] as Season
 function discover(type:'discover'|'collect'){
  const r=c.region();if(r==='home')return say('바깥섬을 방문해서 실제 식물을 발견해 보세요')
  const site=wild.near(speciesList.value as Species);if(!site)return say('먼저 가까이 보이는 해당 야생 식물까지 걸어가세요')
  const next=gardenAction(state.garden,state.board,gardenArgs(),{type,species:speciesList.value as Species,region:r,hour:koreanHour(c.now()),weather:c.weather(),source:'seed'} as Parameters<typeof gardenAction>[3])
  if(next&&save({...state,garden:next})){if(type==='collect')wild.harvest(site);say(type==='discover'?'도감에 등록했어요':'씨앗을 챙겼어요');refresh()}else say('해당 섬의 식물·시간·날씨·첫 발견을 확인하세요')
 }
 function plant(){
  if(!onHome())return say('본섬에서 심어 주세요')
  const seed=state.garden.inventory.find(x=>x.owner===who()&&x.species===speciesList.value)
  if(!seed)return say('먼저 씨앗을 가져오세요')
  const area=capeSurface('personal'),id='plant-'+(++sequence);const s=placeMark?localSiteAt(area,placeMark,1.6,1.4,id):localSite(area,c.player().position,1.6,1.4,id)
  if(!s)return say('내 개인 섬의 평평한 위치를 지정해 주세요')
  const next=gardenAction(state.garden,state.board,gardenArgs(),{type:'plant',id:seed.id,zone:plantZone.value as 'personal'|'public',habitat:habitat.value as Habitat,season:season(),weather:c.weather()})
  if(next&&save({...state,garden:next,plants:[...state.plants,{id:seed.id,site:s}]})){rebuild();refresh();say('식재 완료')}else say('온실 완공·식재 권한·전시 중복 여부를 확인하세요')
 }
 function water(){const v=state.garden.specimens.find(p=>p.species===speciesList.value&&(p.owner===who()||p.zone==='public'));if(!v)return say('선택한 식물이 없어요')
  const next=gardenAction(state.garden,state.board,gardenArgs(),{type:'water',id:v.id})
  if(next&&save({...state,garden:next})){say('물을 주었어요');refresh()}else say('이미 물을 줬거나 다 자랐어요')}
 function mark(){if(!onHome())return;const p=c.player().position;if(marks.length<8)marks.push({x:p.x,z:p.z});say('경유점 '+marks.length+'개 · 닫고 다음 지점까지 걸어가세요')}
 function link(fence:boolean){if(!onHome())return;const survey=linkSurvey('home',c.seed(),capeSurface('route').blocked)
  if(fence){const plan=planFence(survey,marks);if(!plan||state.fences.length>=8)return say('구배·기둥·기존 통로를 확인하세요');if(save({...state,fences:[...state.fences,plan]})){marks=[];rebuild();say('울타리를 연결했어요')}}
  else{const result=planPath(survey,marks,1.2,style.value as 'stone'|'brick'|'timber');if(!result.ok||state.paths.length>=8)return say('경사·물·기존 길을 확인하세요');if(save({...state,paths:[...state.paths,result.plan]})){marks=[];rebuild();say('길을 놓았어요')}}
 }
 function bridge(){
  if(!onHome()||marks.length!==2||state.bridges.length>=8)return say('다리의 양쪽 마른 둑 두 곳만 기록하세요')
  const survey=linkSurvey('home',c.seed(),(x,z)=>!capePermission(seatRole(c.active()),'route',x,z)||c.blocked(x,z)||state.bridges.some(p=>bridgeFloor(p,x,z)!==null))
  const result=planBridge(survey,marks[0]!,marks[1]!,1.5,style.value as 'stone'|'brick'|'timber')
  if(!result.ok)return say('다리 둑·수심·경사·통로를 다시 확인하세요')
  const len=result.plan.stations.at(-1)!.distance,price=cost(Math.ceil(len*2),0,Math.ceil(len),15)
  if(transact({...state,bridges:[...state.bridges,result.plan]},price,-1)){marks=[];rebuild();say('다리가 놓였어요. 방향키로 건너갈 수 있어요')}
 }
 function buyProp(){
  if(!onHome())return say('본섬에서 구매하세요')
  const next=buyYardProp(state,who(),item.value,crypto.randomUUID())
  if(!next)return say('구매 종류와 가방 수량을 확인하세요')
  if(transact({...state,decor:next.decor,decorBag:next.decorBag},cost(0,0,0,next.price),-1)){refresh();ownedProp.value=next.decorBag.at(-1)!.id;say('소품을 구매했어요. 가방에서 하나씩 골라 배치하세요')}
 }
 function decorate(exact=false){if(!onHome()||state.decor.length>=24)return
  const token=yardBag(state,who()).find(v=>v.id===ownedProp.value)
  if(!token)return say('먼저 내 가방의 구매한 소품을 골라 주세요')
  const k=token.kind,v=items[k],yaw=exact?placeYaw:c.player().rotation.y,b=rotatedFootprint(v.w+.25,v.d+.25,yaw),id='decor-'+(++sequence)
  if(exact&&!placeMark)return say('먼저 원하는 위치를 직접 지정하세요')
  const area=capeSurface('personal'),s=exact?localSiteAt(area,placeMark!,b.w,b.d,id):localSite(area,c.player().position,b.w,b.d,id);if(!s)return say('빈 땅을 찾지 못했어요')
  const p=c.player().position;if(Math.abs(p.x-s.x)<s.w/2+.7&&Math.abs(p.z-s.z)<s.d/2+.7)return say('지정한 위치에서 한 걸음 이동한 뒤 배치해 주세요')
  const next=placeYardProp(state,who(),token.id,s,yaw)
  if(next&&save({...state,...next})){rebuild();refresh();say('가방의 소품 하나를 실제 마당에 설치했어요')}
 }
 function retrieveProp(){
  if(!onHome())return
  const next=retrieveYardProp(state,who(),placedProp.value)
  if(!next)return say('내가 배치한 소품만 회수할 수 있어요')
  if(save({...state,...next})){rebuild();refresh();say('가방에 그대로 돌아왔어요. 원하는 곳에 다시 배치하세요')}
 }
 function refreshProps(){
  const prior=ownedProp.value,placed=placedProp.value
  ownedProp.replaceChildren(new Option('가방 소품 선택',''),...yardBag(state,who()).map(v=>new Option(items[v.kind].name,v.id)))
  placedProp.replaceChildren(new Option('내 배치 소품 선택',''),...state.decor.filter(d=>d.owner===who()).map(d=>new Option(items[d.kind].name+' · '+d.site.x.toFixed(1)+', '+d.site.z.toFixed(1),d.site.id)))
  if([...ownedProp.options].some(o=>o.value===prior))ownedProp.value=prior
  if([...placedProp.options].some(o=>o.value===placed))placedProp.value=placed
 }
 const toolChoice=()=>({island:island.value as SpecialtyIsland,kind:kind.value as CraftKind,tier:Number(tier.value) as Tier})
 function craft(equip=false){
  if(!onHome())return say('본섬 공방에서 제작·착용하세요')
  const c=toolChoice()
  if(!gear.act(c,equip))return say('섬 채집 목재·마일·고등급 섬 퀘스트·소유 여부를 확인하세요')
  say(equip?'착용 설정 완료':'실제 섬 재료로 제작 완료');refresh()
 }
 function tool(){if(!onHome())return say('본섬에서 미리보기를 열어요');clearPreview();const choice=toolChoice(),s=localSite(surface,c.player().position,2.1,1.6,'tool')
  if(!s)return say('미리보기 공간이 부족해요');preview=stageTool(layer,s,choice);const spec=specialty(choice),perk=perkDemo(choice);say(gear.resourceName(choice)+' '+gear.resource(choice)+'/'+spec.cost.units+' · '+spec.cost.miles+'마일 · '+(gear.snapshot().owned.includes(spec.id)?'보유 · ':'미보유 · ')+(perk?.title??'특화 제작 미리보기'))}
 type SpecialtyIsland=typeof islandIds[number]
 function block(title:string,...nodes:HTMLElement[]){const s=elem('section');s.append(elem('h3',title),...nodes);dialog.append(s)}
 dialog.append(elem('h2','생활공방'),elem('p','기존 본섬 로컬 초안. 개인 꾸미기와 섬 도구, 식물 수집에 필요한 공방입니다.'),status,message)
 if(sharedConstructionEnabled)block('공동 건설',project,button('후보지 미리보기',()=>previewSite()),button('지정 위치 미리보기',()=>previewSite(true)),button('사업 제안',()=>candidate?act({type:'propose',id:'project-'+(++sequence),kind:candidate.project,site:candidate.site.id}):say('후보지 먼저 확인')),button('찬성',()=>act({type:'vote',vote:'yes'})),material,amount,button('재료 기부',()=>act({type:'donate',material:material.value as Material,amount:Number(amount.value)})),button('역할 지정',()=>act({type:'role',material:material.value as Material})),button('완공 확인',()=>act({type:'finish'})),button('취소·환불',()=>act({type:'cancel'})))
 block('식목원',speciesList,button('첫 발견',()=>discover('discover')),button('씨앗 채집',()=>discover('collect')),plantZone,habitat,button('식재·기증',plant),button('물주기',water))
 block('직접 배치',button('현재 위치 지정',()=>{if(onHome()){const p=c.player().position;placeMark={x:p.x,z:p.z};say('배치 지점 지정 '+p.x.toFixed(1)+' / '+p.z.toFixed(1))}}),button('45도 회전',()=>{placeYaw=(placeYaw+Math.PI/4)%(Math.PI*2);say('배치 방향 '+Math.round(placeYaw*180/Math.PI)+'도')}),button('지정 해제',()=>{placeMark=undefined;placeYaw=0;clearPreview();say('직접 배치 초기화')}))
 block('지형과 장식',style,button('현재 지점 기록',mark),button('길 설치',()=>link(false)),button('울타리 설치',()=>link(true)),button('다리 설치',bridge),button('경유점 지우기',()=>{marks=[];say('지점 초기화')}),item,button('소품 구매',buyProp),ownedProp,button('소품 설치',()=>decorate()),button('지정 위치 소품',()=>decorate(true)),placedProp,button('소품 회수',retrieveProp))
 block('섬별 도구 미리보기',island,kind,tier,button('현장 모델 보기',tool),button('실제 재료로 제작',()=>craft()),button('착용',()=>craft(true)))
 dialog.append(button('닫기',()=>dialog.close()));c.host.append(dialog)
 const css=elem('style');css.textContent='#localContentButton{position:absolute;right:12px;top:224px;z-index:3;border:0;border-radius:12px;background:#ead8af;color:#40523d;padding:10px 14px;font-weight:700}#localContentDialog{width:min(720px,94vw);max-height:82vh;overflow:auto;background:#fff7e1;color:#445342;border:3px solid #ac986e;border-radius:18px;padding:14px}#localContentDialog section{padding:7px;border-top:1px solid #cabc98}#localContentDialog h3{margin:5px 0}#localContentDialog select,#localContentDialog button,#localContentDialog input{padding:6px;margin:3px;min-height:32px;border-radius:7px;border:1px solid #bcab82;background:#fffdf0;color:inherit}#localContentDialog output{display:block;font-weight:700}';document.head.append(css)
 function refresh(){refreshProps();const p=state.board.project,w=wallet(c.purse()),g=gardenView(state.garden,worldId,who(),c.now())
  status.textContent='주민 '+(c.active()+1)+' · 목재 '+w.wood+' 철 '+w.iron+' 돌 '+w.stone+' 마일 '+w.miles+' · '+(sharedConstructionEnabled?(p?p.phase+' '+materials.map(k=>p.funded[k]+'/'+target(state.board,p.kind)[k]).join(' '):'사업 없음')+' · ':'')+'도감 '+(g?.discovered.length??0)+' / '+Object.keys(species).length+' · 공동 성목 '+(g?.sharedSpecies??0)}
 const gardenInventory=()=>state.garden.inventory.filter(s=>s.owner===who())
 const gardenInteriorStock=()=>(state.gardenInterior??[]).flatMap(p=>{
  const s=state.garden.specimens.find(q=>q.id===p.id&&q.zone==='public')
  return s?[{...p,species:s.species,stage:growthStage(s,c.now()),owner:s.owner}]:[]
 })
 function gardenDonate(id:string,x:number,z:number,habitat:Habitat){
  if(!c.gardenOpen?.()||!gardenInteriorCanPlace(x,z,state.gardenInterior??[]))return false
  const player=c.player().position;if(Math.hypot(player.x-x,player.z-z)>2.1)return false
  const seed=gardenInventory().find(s=>s.id===id);if(!seed)return false
  const next=gardenAction(state.garden,state.board,gardenArgs(),{type:'plant',id,zone:'public',habitat,season:season(),weather:c.weather()},{existingConservatory:true,publicCapacity:16})
  return !!next&&save({...state,garden:next,gardenInterior:[...(state.gardenInterior??[]),{id,x,z,source:seed.source}]})
 }
 function gardenWater(id:string){
  if(!c.gardenOpen?.())return false
  const q=(state.gardenInterior??[]).find(p=>p.id===id),p=c.player().position
  if(!q||Math.hypot(q.x-p.x,q.z-p.z)>2.1)return false
  const next=gardenAction(state.garden,state.board,gardenArgs(),{type:'water',id})
  return !!next&&save({...state,garden:next})
 }
 function gardenWithdraw(id:string){
  if(!c.gardenOpen?.())return false
  const q=(state.gardenInterior??[]).find(p=>p.id===id),p=c.player().position
  if(!q||Math.hypot(q.x-p.x,q.z-p.z)>2.1)return false
  const next=withdrawExhibit(state.garden,gardenArgs(),id,q.source)
  return !!next&&save({...state,garden:next,gardenInterior:state.gardenInterior!.filter(p=>p.id!==id)})
 }
 function open(){if(c.available()&&!dialog.open&&!document.querySelector('dialog[open]')){c.reset();refresh();dialog.showModal()}}
 rebuild()
 return {gardenOwner:who,gardenInventory,gardenInteriorStock,gardenDonate,gardenWater,gardenWithdraw,requestHouse:(seat:number)=>onHome()&&homeJobs.start(seat),houseRemaining:homeJobs.remaining,nearby:()=>{const s=wild.near();if(!s)return;const seen=(state.garden.discovered?.[who()]??[]).includes(s.species);return {label:species[s.species].name+(seen?' 씨앗 채집':' 발견'),run:()=>{speciesList.value=s.species;discover(seen?'collect':'discover')}}},specialty:()=>({rod:gear.equipped('rod'),float:gear.equipped('float'),weather:c.weather()}),bridgeFloor:(x:number,z:number)=>{for(const b of state.bridges){const y=bridgeFloor(b,x,z);if(y!==null)return y}return null},blocked:(x:number,z:number)=>(sharedConstructionEnabled&&state.parcels.some(p=>(state.board.history.some(h=>h.site===p.site.id&&h.phase==='complete')||state.board.project?.site===p.site.id&&state.board.project.phase==='building')&&withinSite(p.site,x,z)))||state.decor.some(p=>withinSite(p.site,x,z))||state.plants.some(p=>withinSite(p.site,x,z)),
  opened:()=>dialog.open,afterFrame(){wild.refresh();if(c.now()-homeTick>=1000||c.now()<homeTick){homeTick=c.now();homeJobs.tick()}if(c.region()==='home'){if(sharedConstructionEnabled)tickConstruction(completed,performance.now()/1000);worksite(performance.now()/1000);}near.hidden=!c.available();layer.visible=c.region()==='home';if(c.now()-lastTick>15000){lastTick=c.now();if(phaseKey!==state.garden.specimens.map(p=>growthStage(p,c.now())).join('/'))plantFrame();if(dialog.open)refresh()}}}
}
