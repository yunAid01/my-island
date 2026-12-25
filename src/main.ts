import {lifeCalendar} from './render/life-calendar.ts'
import {snowfall,rainfall} from './render/snowfall.ts'
import {graphicsQuality} from './render/graphics-quality.ts'
import {warmShaders} from './render/warm-shaders.ts'
import {clearWorkView} from './render/work-view.ts'
import {onHarvest} from './render/harvest-events.ts'
import {streetLamp} from './render/street-light.ts'
import {furnitureExtras} from './render/furniture-extras.ts'
import {highStreet} from './render/high-street.ts'
import {shops,streetBlocked} from './world/high-street.ts'
import {clearForge} from './world/forge-site.ts'
import {chosenRare,selectRare} from './world/rare-weapons.ts'
import type {EquipRare} from './render/equip-menu.ts'
import {plazaFir,frameFir} from './render/plaza-fir.ts'
import {plazaTree} from './world/walk.ts'
import {provisions} from './render/island-provisions.ts'
import {carpool} from './render/carpool.ts'
import {villagePost} from './render/village-post.ts'
import {landmarkView} from './render/landmark-view.ts'
import {laterRoom} from './app/later-room.ts'
import {nearTown,town,townBlocked} from './world/new-town.ts'
import {cityTour,countryStation} from './render/city.ts'
import {travelDestination,canFollowDestination} from './world/travel-companion.ts'
import {travelMenu} from './render/travel-menu.ts'
import {shopCrewView} from './render/shop-crew.ts'
import {fishMarketView} from './render/fish-market.ts'
import {fishMarketBlocked,nearFishMarket} from './world/fish-market.ts'
import {fishingStoreBlocked,nearFishingStore} from './world/fishing-store.ts'
import {walkInShops,type WalkInShops} from './render/walk-in-shops.ts'
import {fishingStoreExterior} from './render/fishing-store.ts'
import {waterparkReserved,waterparkSwimming,nearWaterparkSlide,waterparkRide,inSwimPose,inSlidePose,waterparkPools} from './world/waterpark.ts'
import {waterparkFrame} from './render/waterpark.ts'
import {watercraftRide,watercraftSign} from './render/watercraft-ride.ts'
import {watercraftMooring} from './render/watercraft-mooring.ts'
import {nearWatercraft} from './world/watercraft-site.ts'
import {nearSupplies} from './world/shop-crew.ts'
import {stationBlocked,nearStation,stationDoor,canBoardCity,stationClosedMessage} from './world/city.ts'
import {themePark} from './render/theme-park.ts'
import {fareWindow} from './render/fare-window.ts'
import {skylineSite,clearLandmark} from './world/skyline.ts'
import {avatarPicker} from './render/avatar-picker.ts'
import {applyAvatar,avatarChoices} from './render/player-avatar.ts'
import {villageGarage} from './render/village-garage.ts'
import {nearGarage,garageBlocked,garageSpot} from './world/village-garage.ts'
import {petSkills} from './render/pet-skills.ts'
import {advanceSnack,type Snack} from './world/snack.ts'
import {tastingFocus} from './render/snack-motion.ts'
import {workDuration} from './world/farm-motion.ts'
import {yardVisitors} from './render/yard-visitors.ts'
import {mailWalk} from './render/mail-walk.ts'
import {houseMailboxes} from './render/house-mailboxes.ts'
import {mailboxBlocked} from './world/mailbox.ts'
import {createRenderContext} from './app/render-context.ts'
import {tailorMenu} from './render/tailor-menu.ts'
import {tailorShop} from './render/tailor-shop.ts'
import {dressPlayer} from './render/player-clothes.ts'
import {tailorBlocked,nearTailor} from './world/tailor-shop.ts'
import {nursery} from './render/nursery.ts'
import {nurseryBlocked,nearNursery} from './world/boksul-yard.ts'
import {handTools} from './render/hand-tools.ts'
import {islandHud} from './render/island-hud.ts'
import {workJournal} from './render/work-journal.ts'
import {barbecuePark} from './render/barbecue-park.ts'
import {barbecueMenu} from './render/barbecue-menu.ts'
import {barbecueCenter,barbecueSpot,barbecueBlocked,nearBarbecue} from './world/barbecue.ts'
import {retreatBlocked,retreatSites} from './world/retreat-sites.ts'
import {crew} from './render/crew.ts'
import {islandStorage,selectGuestStorage,seatRole} from './render/island-storage.ts'
import {parkPetVisitors} from './world/park-pet-play.ts'
import {onlineVisitors} from './render/online-visitors.ts'
import {postOffice} from './render/post-office.ts'
import {postStore} from './render/post-store.ts'
import {retreatPanel} from './render/retreat-panel.ts'
import {retreatStore} from './render/retreat-store.ts'
import {isleMap} from './render/isle-map.ts'
import {harborGuide} from './render/harbor-guide.ts'
import {movePetTeams} from './render/pet-trails.ts'
import {wrapHeading} from './world/stride.ts'
import {neighbors as newResidents} from './render/neighbors.ts'
import {equipMenu} from './render/equip-menu.ts'
import {isWeapon,availableTool,type Tool} from './world/equipment.ts'
import {readSpot,resumeOnMap,routeVersion} from './world/resume.ts'
import {sharedGarden,farmAction} from './render/garden-sync.ts'
import {startProfile} from './render/profile.ts'
import {islandChat} from './render/chat.ts'
import {together} from './render/together.ts'
import {playMenu} from './render/play-menu.ts'
import {hammerControls} from './render/toy-hammer.ts'
import {isPlay,playNames} from './world/play.ts'
import {connect} from './render/live.ts'
import {samePlace,islandClock,peerLift,type Pose} from './world/pair.ts'
import {ids,names} from './world/terrain.ts'
import {autoWalk} from './render/autowalk.ts'
import {roommates,indoorPose,type IndoorView} from './render/roommates.ts'
import {interior} from './render/room.ts'
import {errands} from './render/errands.ts'
import {concertStage} from './render/concert-stage.ts'
import {frameExpansion} from './render/meadow.ts'
import {stageBlocked} from './world/concert.ts'
import {mount} from './render/mount.ts'
import {garage} from './render/garage.ts'
import {isVehicle} from './world/garage.ts'
import {drive,clearance} from './world/driving.ts'
import {workshop} from './render/workshop.ts'
import {frameConstruction} from './render/construction.ts'
import {fishingPool} from './render/pond.ts'
import {fishing} from './render/fishing.ts'
import {walkCamera} from './render/walk-camera.ts'
import {viewYaw} from './world/view.ts'
import {movementInput} from './app/movement-input.ts'
import {angleDelta,frontWorkView} from './world/work-stance.ts'
import {galaxy} from './render/galaxy.ts'
import {airtime,jumpHeight} from './world/moon.ts'
import {petTeams} from './render/pet-teams.ts'
import {rosters,wearPetClothes} from './world/pet-looks.ts'
import {petMirror} from './render/pet-mirror.ts'
import {contactShade} from './render/daylight.ts'
import {community} from './render/community.ts'
import {weatherClock,rainStrength} from './world/island-weather.ts'
import {phenomenon,settle} from './world/community.ts'
import {life} from './render/life.ts'
import {pier} from './render/pier.ts'
import {harbor} from './world/harbor.ts'
import {breeze} from './render/breeze.ts'
import {walkingGround,advance,span,rise} from './world/journey.ts'
import {atlas} from './render/atlas.ts'
import {landscape} from './render/land.ts'
import {landmarks} from './render/landmarks.ts'
import * as T from 'three'
import {friend} from './render/friends.ts'
import {village} from './render/village.ts'
import {places} from './world/walk.ts'

const el=(id:string)=>document.getElementById(id)!
const role=Number(document.body.dataset.role)
const guest=role===2||role===3
selectGuestStorage(role)
const token=(guest?document.body.dataset.village:document.body.dataset.profile)??''
const hostToken=guest?'':document.body.dataset.host||token
const privateChannel=document.body.dataset.privateChannel
const guestChannel=document.body.dataset.neighbors
delete document.body.dataset.neighbors
delete document.body.dataset.village
delete document.body.dataset.host
delete document.body.dataset.privateChannel
delete document.body.dataset.profile
const profile=role===0||role===1||guest&&!!token?await startProfile(role%2,token,el('saveState') as HTMLButtonElement):null
const {renderer,software,scene,camera,light,drawWorld}=createRenderContext(el('view'),devicePixelRatio,innerWidth)
const quality=graphicsQuality(renderer,light.sun,!!software,()=>reset(),()=>warmShaders(renderer,scene,camera))
const milkyWay=galaxy(scene)
const home=new T.Scene()
scene.add(home)
const water=landscape(home,'home',0)
landmarks(home,'home',0)
const orchard:T.Group[]=[]
const gifts=village(home,orchard),players=[friend(scene,false),friend(scene,true)] as const
const fir=plazaFir(home)
let firPortrait=false,firBlend=0
const setFir=(show:boolean)=>{
 firPortrait=show
 el('game').classList.toggle('firPortrait',show)
 el('firBack').hidden=!show
}
el('firBack').onclick=()=>setFir(false)
const gust=breeze(home)
const stage=concertStage(home)
tailorShop(home)
const showroom=villageGarage(home)
const daycare=nursery(home)
countryStation(home)
const fishMarket=fishMarketView(home)
fishingStoreExterior(home)
watercraftSign(home)
let fishMarketNext=0
const crewShops=shopCrewView(home)
let yardFocus=0
const park=barbecuePark(home,barbecueCenter.x,barbecueCenter.z)
let skewer:{portable?:boolean,bite:Snack,start:number,seat:number,yaw:number}|undefined
const bbq=barbecueMenu(notice,kind=>{
 reset()
 skewer={bite:{kind,age:0},start:clock.elapsedTime,seat:active,yaw:players[active].root.rotation.y}
},{held:()=>angler.heldFish(),consume:name=>angler.consumeFish(name)})
function picnic(){reset();rides.dismount();bbq.open()}
const mounts=players.map(actor=>mount(actor))
players[0].root.position.set(-.86,0,1.6)
players[1].root.position.set(.86,0,1.6)
const companions=petTeams(scene,profile)
const {pets,teams}=companions
const footprints=players.map(actor=>contactShade(actor.root,1.65))
for(const pet of pets)contactShade(pet.root,1.3)()
pets.forEach((pet,i)=>pet.root.position.set(i?1.75:-1.75,.025,3.22))
for(const team of teams)for(const pet of team.pets)contactShade(pet.root,1.16)()
let active:0|1=0, wave=0,zoom=1,until=0
const live=(role===0||role===1||guest)&&document.body.dataset.channel?connect(role,document.body.dataset.channel,()=>profile?.locked()?null:profile?.revision()??0,privateChannel,guestChannel):null
delete document.body.dataset.channel
const badge=el('linkState')
if(live){
 active=role===1||role===3?1:0
 if(guest){
  players[0].root.position.set(-2.87,0,2.25)
  players[1].root.position.set(2.87,0,2.25)
 }
 players[1-active]!.root.visible=false
 document.body.classList.add('online')
 badge.hidden=false
 window.addEventListener('pagehide',e=>{if(!e.persisted)live.stop()})
}
const choices=avatarChoices()
const picker=avatarPicker(()=>choices.get(active)??'default',key=>{
 const saved=choices.choose(active,key)
 applyAvatar(players[active].root,key)
 notice(saved?'새 모습으로 산책하자!':'이번 산책에만 적용했어.')
},reset,()=>active)
const school=yardVisitors(companions,!!live,active,reset)
const clock=new T.Clock(),flume=waterparkRide()
const movement=movementInput(el('pad'),el('knob'),window)
function reset(){movement.reset()}
const jumps=[-Infinity,-Infinity]
function leap(){
 const now=clock.elapsedTime
 if(tour.trip.where()==='moon'&&!tour.trip.busy()&&!tour.visible()&&now-jumps[active]!>=airtime)jumps[active]=now
}
el('leap').onclick=leap
const visitors=live?onlineVisitors(scene,players,role):null
const chat=islandChat(visitors?.ordered??players,()=>live?role:active,live,reset)
function specialMenu(){return fares.open()||boats.inside()||boats.open()||flume.busy()||gearShop.inside()||extras.open()||street.opened()||kiosk.open()||convoy.open()||fair.open()||city.open()||picker.opened()||mailbox.open()||school.opened()||studio.quest.open()||bbq.opened()||tailor.open()||belt.open()||!!newTown.ready()?.open()}
window.onkeydown=e=>{
 if(quality.open())return
 if(firPortrait){
  setFir(false)
  if(e.code==='Escape'||e.code==='Space'){e.preventDefault();return}
 }
 if(boats.inside()){
  if(chat.key(e))return
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)boats.exit()}else movement.press(e.code)
  return
 }
 if(gearShop.inside()){
  if(document.querySelector('dialog[open]')||chat.key(e))return
  if(e.code==='Escape'||e.code==='Space'){e.preventDefault();if(!e.repeat){if(e.code==='Escape')gearShop.exit();else gearShop.use()}}else movement.press(e.code)
  return
 }
 if(room.editing()||jobs.reading()||specialMenu()||residents.cottage.inside())return
 if(roster?.open()||post?.open()||away.open()||localMap.opened()||calendar.isOpen()||guide.open()||studio.yard.open()||studio.decor.open()||rides.open()||chat.key(e)||residents.open())return
 if(pair?.blocked()||fun.key(e))return
 if(walks.busy()){
  if(e.code==='Escape'||e.code==='Space'){e.preventDefault();walks.cancel()}
  return
 }
 if(room.inside()){
  if(e.code==='Escape'||e.code==='Space'){e.preventDefault();if(!e.repeat){if(e.code==='Escape')room.exit();else room.use()}}
  else movement.press(e.code)
  return
 }
 if(tour.trip.busy()||tour.chart.opened())return
 if(tour.visible()){
  if(e.code==='Escape')el('back').click()
  if(e.code==='ArrowRight')el('next').click()
  if(e.code==='ArrowLeft')el('prev').click()
  return
 }
 if(studio.open()||studio.working())return
 if(hammer.key(e))return
 if(!angler.busy()&&e.code==='KeyF'&&shortcut){
  e.preventDefault()
  if(!e.repeat)shortcut.run()
  return
 }
 if(angler.key(e)||e.repeat)return
 if(e.code==='KeyV'&&convoy.riding()){convoy.leave();return}
 if(e.code==='KeyV'&&!angler.busy()&&!fun.packet(clock.elapsedTime).action){rides.toggle();return}
 if(e.code==='KeyG'){belt.show();return}
 if(e.code==='KeyJ'){el('quests').click();return}
 if(e.code==='KeyM'){localMap.show();return}
 if(e.code==='KeyR'){orbit.reset();return}
 if(e.code==='KeyT'){studio.show();return}
 if(e.code==='KeyE'){
  const p=players[active].root.position,port=harbor(tour.trip.where(),tour.trip.seed())
  if(Math.abs(p.x-port.x)<2&&p.z>port.start-.5)guide.find()
  else notice('남쪽 깃발이 보이는 부두로 가거나 오른쪽 위 메뉴를 눌러 줘!')
  return
 }
 movement.press(e.code)
 if(e.code==='Space'){e.preventDefault();if(action)action.run();else if(tour.trip.where()==='moon')leap();else greet()}
 if(e.code==='KeyQ')swap()
}
window.onkeyup=e=>movement.release(e.code)
function notice(text:string){
 el('note').textContent=text
 until=clock.elapsedTime+3.4
 el('note').hidden=false
}
function greet(){wave=clock.elapsedTime+1.65;players[active].root.rotation.y=0}
function swap(){
 if(live||tour.trip.solo()>=0)return
 active=active===0?1:0
 el('switch').textContent=(active?'박꾸익':'윤꾸익')+'  ⇄'
 notice(active?'박꾸익의 산책':'윤꾸익의 산책')
 greet()
}
const walkLens=new T.PerspectiveCamera(43,1,.1,360)
function resize(){
 quality.resize()
 walkLens.aspect=innerWidth/innerHeight
 walkLens.updateProjectionMatrix()
 const a=innerWidth/innerHeight,h=(a<1?Math.max(6.6,4.45/a):5.35)*zoom
 Object.assign(camera,{top:h,bottom:-h,left:-h*a,right:h*a})
 camera.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
el('switch').onclick=swap
el('wave').onclick=greet
el('zoom').onclick=()=>{
 zoom=zoom===1?1.85:1
 el('zoom').textContent=zoom===1?'멀리 보기':'가까이 보기'
 resize()
}
resize()
const bag=new Set<number>(profile?.state.gifts)
for(const i of bag)if(gifts[i])gifts[i]!.visible=false
function saveGifts(){
 if(profile){profile.state.gifts=[...bag];profile.change()}
}
function score(){
 el('score').textContent='선물  '+bag.size+' / '+gifts.length
 el('again').hidden=bag.size!==gifts.length
}
el('again').onclick=()=>{bag.clear();saveGifts();gifts.forEach(g=>g.visible=true);score();notice('선물을 다시 숨겼어!')}
const target=new T.Vector3(0,0,.18)
const {points:flakes,tick:tickSnowfall}=snowfall(scene)
const {tick:tickRainfall}=rainfall(scene)
const neighbors=community(home,'home',0)
const residents=newResidents(scene,profile,(x,z,arrive)=>walk(x,z,()=>{
 players[active].root.rotation.y=Math.PI
 arrive()
}), (i,name)=>jobs.letter(i,name),reset,i=>tailor.wearing(i),choices.get,(id,event)=>jobs.meet(id,event))
el('residents').onclick=()=>{reset();residents.show()}
const animateHome=life(home,'home',0,()=>studio.state().forage)
const pool=fishingPool(home,'home')!
const homeBanner=pier(home,'home',0)
home.scale.set(span,rise,span)
const room=interior(scene,reset,()=>active,()=>studio.state(),()=>studio.save(),()=>!!profile?.locked())
const company=roommates(),indoorHud=el('game')
let action:{label:string,run:()=>void}|undefined
el('use').onclick=()=>{if(gearShop.inside())gearShop.use();else if(room.inside())room.use();else action?.run()}
function toDock(arrive:()=>void,alone:boolean){walks.dock(arrive,alone)}
const fares=fareWindow({state:()=>studio.state(),save:()=>studio.save(),locked:()=>!!profile?.locked(),reset,notice})
const tour=atlas(scene,home,camera,()=>{reset();resize()},players.map(p=>p.root),target,toDock,()=>active,live?(i,v)=>pair?.ask(i,v):undefined,guest,fares)
function walk(x:number,z:number,arrive:()=>void){walks.walk(x,z,arrive)}
const garden=profile&&token?sharedGarden(profile,token):null
const studio=workshop({forest:tour.forest,profile,garden,home,orchard,
 people:()=>players.filter(p=>p.root.visible).map(p=>p.root.position),active:()=>active,player:()=>players[active].root,
 region:tour.trip.where,variant:tour.trip.seed,onHome:()=>tour.trip.where()==='home',reset,notice,walk,enter:(id,level)=>room.enter(players[active].root,id,level),now:()=>clock.elapsedTime,freeBlocked:(x,z)=>scenery(x,z),tilled:tour.tilled,freeVisible:()=>!tour.visible()&&!tour.trip.busy()&&!room.inside()&&!fair.open()&&!city.open()})
const builtSites=(x:number,z:number)=>fishingStoreBlocked(x,z)||fishMarketBlocked(x,z)||stationBlocked(x,z)||streetBlocked(x,z)||barbecueBlocked(x,z)||tailorBlocked(x,z)||townBlocked(x,z)||garageBlocked(x,z)||nurseryBlocked(x,z)||mailboxBlocked(x,z,!!live)
const homeBlocked=(x:number,z:number)=>studio.blocked(x,z)||residents.blocked(x,z)||stageBlocked(x,z)||builtSites(x,z)
function scenery(x:number,z:number){
 const id=tour.trip.where(),seed=tour.trip.seed(),home=id==='home',key=id+'/'+seed
 if(villageKey!==key){villageKey=key;homes=settle(id,seed).residents}
 return (home?homeBlocked(x,z):away.blocked(x,z)||tour.forest.blocked(x,z))||homes.some(h=>Math.abs(h.x-x)<(home?2.04:1.67)&&Math.abs(h.z-1.45-z)<(home?1.86:1.42))
}
// Assembled below, once the menus it opens exist.
let gearShop:WalkInShops
function enterShop(key:Parameters<WalkInShops['enter']>[0]){reset();rides.dismount();fun.clear();gearShop.enter(key,players[active].root)}
const rides=garage({leave:()=>gearShop.exit(),state:studio.state,save:studio.save,active:()=>active,locked:()=>!!profile?.locked(),notice,reset,
 canMount:kind=>{
  const {x,z}=players[active].root.position
  return !(tour.trip.where()==='home'&&waterparkReserved(x,z))&&clearance(tour.trip.where(),tour.trip.seed(),x,z,kind,scenery)&&!walks.busy()&&!studio.working()&&!angler.busy()
 }})
const convoy=carpool({actors:visitors?.ordered??players,role:()=>live?role:active,get:live?.get,
 vehicle:i=>rides.current(i%2),reset,notice,blocked:scenery})
const walks=autoWalk(players.map(p=>p.root),pets.map(p=>p.root),()=>active,reset,notice,tour.trip.where,tour.trip.seed,homeBlocked,!!live,guest,scenery)
const jobs=errands(scene,studio,notice,()=>active,reset,profile,tour.trip.where)
onHarvest(jobs.harvest)
const pathLamp=streetLamp(home)
const street=highStreet(home,{chapters:jobs.chapters,stock:studio.state,save:studio.save,meet:jobs.meet,locked:()=>!!profile?.locked(),
 reset:()=>{reset();rides.dismount();fun.clear()},decorate:()=>{gearShop.exit();studio.decor.show()},enter:enterShop,
 snack:kind=>{if(!gearShop.eat(kind))skewer={bite:{kind,age:0},start:clock.elapsedTime,seat:active,yaw:players[active].root.rotation.y,portable:true}}
})
const tools:Tool[]=['','']
if(profile){
 tools[active]=availableTool(profile.state.tool,studio.state())
 const spot=clearForge(clearLandmark(resumeOnMap(profile.state.spot,active,guest)))
 if(spot.zone==='home'?!homeBlocked(spot.x,spot.z):!retreatBlocked(retreatSites(spot.zone,spot.seed),spot.x,spot.z))tour.resume(spot)
}else{
 try{for(const i of [0,1])tools[i]=availableTool(islandStorage.getItem('kkuik.tool.'+i),studio.state())}catch{}
}
const tailor=tailorMenu(profile,()=>active,studio.state(),studio.save,notice,choices.get)
const extras=furnitureExtras({stock:studio.state,save:studio.save,locked:()=>!!profile?.locked(),
 dress:()=>tailor.show(true),notice:room.notice,taste:room.taste})
room.setExtras(extras)
function hold(tool:Tool){
  tools[active]=tool
  if(profile){profile.state.tool=tool;profile.change()}
  else try{islandStorage.setItem('kkuik.tool.'+active,tool)}catch{}
}
const swapRare:EquipRare=(type,id)=>{
 if(profile?.locked()){notice('저장 상태를 확인해 줘.');return}
 if(!selectRare(studio.state(),type,id))return
 hold(type)
 studio.save()
}
const belt=handTools(studio.state(),()=>tools[active]!,hold,()=>{
 if(tour.trip.where()==='home')studio.show(3)
 else notice('본섬으로 돌아가서 마일 상점에 들러 줘.')
},reset,swapRare)
const kiosk=provisions({home:studio.state,locked:()=>!!profile?.locked(),save:studio.save,reset,
 canEat:()=>!room.inside()&&!fair.open()&&!city.open()&&!vehicleBusy()&&!tour.trip.busy()&&!tour.visible()&&!walks.busy()&&!studio.working()&&!skewer&&!angler.busy()&&!fun.packet(clock.elapsedTime).action,
 eat:kind=>{
  reset()
  if(gearShop.eat(kind))return
  skewer={bite:{kind,age:0},start:clock.elapsedTime,seat:active,yaw:players[active].root.rotation.y,portable:true}
 }
})
const moor=watercraftMooring(home,studio.state)
const boats=watercraftRide({leave:()=>gearShop.exit(),state:studio.state,save:studio.save,locked:()=>!!profile?.locked(),reset,notice,
 canLaunch:()=>gearShop.shop()==='boats'||tour.trip.where()==='home'&&!flume.busy()&&!gearShop.inside()&&!room.inside()&&!fair.open()&&!city.open()&&!tour.trip.busy()&&!tour.visible()&&!walks.busy()&&!angler.busy()&&!studio.working()&&nearWatercraft(players[active].root.position.x,players[active].root.position.z),
 role:()=>live?role:active,avatar:()=>choices.get(active),wearing:()=>tailor.wearing(active),hat:()=>tailor.hat(active)})
function vehicleBusy(){return !!rides.current()||convoy.riding()}
function equip(host:HTMLElement){
 kiosk.attach(host)
 equipMenu(host,studio.state(),tools[active]!,hold,false,swapRare)
 picker.button(host)
 rides.button(host)
 studio.yardButton(host)
 const story=document.createElement('button')
 story.id='openTales'
 story.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true" fill="#fff5ce" stroke="#6b4638" stroke-width="1.6" stroke-linejoin="round"><path d="M2 8Q9 5 16 9Q23 5 30 8V27Q23 24 16 28Q9 24 2 27Z" fill="#e7b66a"/><path d="M4 5Q10 3 16 7Q22 3 28 5V23Q22 21 16 25Q10 21 4 23ZM16 7V25"/><path d="M10 9L11 12L14 13L11 14L10 18L9 14L6 13L9 12Z" fill="#fdb846"/><path d="M19 11H25M19 15H24M19 19H22"/></svg>꾸익섬 등불 축제<span>이야기 수첩  ›</span>'
 story.onclick=()=>{host.closest('dialog')?.close();jobs.openBook()}
 host.append(story)
}
function captureSpot(){
 if(!profile||profile.locked()||boats.inside()||flume.busy()||gearShop.inside()||room.inside()||tour.trip.busy()||tour.visible()||fair.open()||city.open()||walks.busy()||angler.casting())return
 const a=players[active].root,{x,z}=a.position
 const round=(v:number)=>Math.round(v*1000)/1000
 const zone=tour.trip.where(),seed=tour.trip.seed(),prev=profile.state.spot
 if((zone==='home'||prev.route===routeVersion)&&zone===prev.zone&&seed===prev.seed&&Math.hypot(x-prev.x,z-prev.z)<.01&&Math.abs(wrapHeading(a.rotation.y-prev.yaw))<.01)return
 const next=readSpot({zone,seed,route:routeVersion,x:round(x),z:round(z),yaw:round(wrapHeading(a.rotation.y))})
 if(next){profile.state.spot=next;profile.change()}
}
const islandSeconds=islandClock()
let worldTime=0
const tricks=petSkills(companions,()=>active,school.staying,notice,()=>clock.elapsedTime)
const mirror=petMirror(companions,()=>active,tricks.button)
const angler=fishing(scene,{profile,equip,mirror,worldTime:()=>worldTime,active:()=>active,players:players.map(p=>p.root),region:tour.trip.where,
 seed:tour.trip.seed,reset,notice,now:()=>clock.elapsedTime,walk,restock:()=>kiosk.show(),bait:()=>studio.spend('cast'),inventory:studio.inventory,saveInventory:studio.save,findPlant:studio.findPlant,holdNet:()=>hold('net'),recordCatch:studio.recordCatch})
const boxes=houseMailboxes(home,!!live)
let deposited:number|undefined
const mailRole=()=>live?role:active
const post=postOffice(guest?null:postStore(profile,()=>active,token),mailRole,reset,owner=>{deposited=owner},live?villagePost(token):null)
const newTown=laterRoom(()=>import('./render/new-town.ts').then(m=>m.newTown({home,scene,family:{pets:()=>rosters[active],wear:(id,n)=>companions.wear(active,id,n),current:id=>companions.closets[active].current(id),refresh:companions.refresh},state:studio.state,save:studio.save,locked:()=>!!profile?.locked(),now:()=>garden?.now()??Date.now(),notice,say:text=>gearShop.say(text)})),notice)
companions.rail({rack:()=>studio.state().petRack,wear:(id,n)=>!profile?.locked()&&wearPetClothes(studio.state(),id,n)&&(studio.save(),true)})
gearShop=walkInShops(scene,reset,{
 exchange:item=>newTown.ready()?.desk.exchange(item),pets:item=>newTown.ready()?.desk.pets(item),
 mineshop:item=>newTown.ready()?.desk.mineshop(item),mine:item=>newTown.ready()?.desk.mine(item),
 fishing:kiosk.showFishing,supplies:kiosk.show,market:angler.openMarket,boats:boats.show,
 cafe:item=>item==='tea'||item==='cookie'?street.serve(item):street.open(0),
 furniture:item=>street.open(1,Number(item)||0),
 tailor:item=>tailor.show(false,Number(item)||undefined),
 garage:item=>rides.show(isVehicle(item)?item:undefined)
},{fish:angler.heldFish},key=>newTown.ready()?.scene(key))
const mailbox=mailWalk({post,active:mailRole,full:!!live,walk,position:()=>players[active].root.position,notice,
 reset:()=>{reset();rides.dismount()},canGo:()=>tour.trip.where()==='home'&&!tour.visible()&&!tour.trip.busy()&&!room.inside()&&!walks.busy()&&!angler.busy()&&!studio.working()})
el('openPost').onclick=mailbox.show
const away=retreatPanel(retreatStore(profile,()=>active,studio),()=>active,()=>tools[active]!,{scene,hold,wearing:()=>tailor.wearing(active),avatar:()=>choices.get(active),tend:studio.tendVilla,player:()=>players[active].root,reset:()=>{reset();convoy.stop();rides.dismount()},notice})
const calendar=lifeCalendar({home:studio.state,now:()=>garden?.now()??Date.now(),canWish:()=>tour.trip.where()==='home'&&!room.inside()&&!tour.trip.busy()&&!city.open()&&!fair.open(),locked:()=>!!profile?.locked(),save:studio.save,notice})
const localMap=isleMap({calendar:calendar.open,players,walk,viewFir:()=>setFir(true),active:()=>active,region:tour.trip.where,seed:tour.trip.seed,peer:live?.partner,role:live?role:undefined,others:live?.others,reset})
const guide=harborGuide(scene,{walk,busy:walks.busy,path:walks.path,reset,notice,travel:()=>el('openAtlas').click()})
el('openIsleMap').onclick=()=>localMap.show()
el('portGuide').onclick=()=>guide.find()
el('quests').onclick=()=>{
 reset();studio.quest.show()
 const panel=document.querySelector<HTMLDialogElement>('#questPages')
 if(!panel||panel.querySelector('#questTales'))return
 const tab=document.createElement('button')
 tab.id='questTales'
 tab.textContent='꾸익섬 등불 축제 · 이야기 수첩  ›'
 tab.style.cssText='margin:10px 16px 0;background:#a0532d;box-shadow:none'
 tab.onclick=()=>{panel.close();jobs.openBook()}
 panel.querySelector('.cover')?.after(tab)
}
let shortcut:typeof action
const quick=el('quick')
quick.onclick=()=>shortcut?.run()
const cardRoom=laterRoom(()=>import('./render/fair-table.ts').then(m=>m.fairTable(live?role:null,token)),notice)
const tables={open:()=>cardRoom.use(t=>t.open()),tick:(peers:Parameters<NonNullable<ReturnType<typeof cardRoom.ready>>['tick']>[0])=>cardRoom.ready()?.tick(peers),packet:()=>cardRoom.ready()?.packet()}
const fair=themePark({petVisitors:()=>parkPetVisitors({role:seatRole(active),...companions.packet(active),...school.packet(active)}),online:!!live,now:()=>garden?.now()??Date.now(),openBoard:tables.open,inventory:studio.state,save:studio.save,locked:()=>!!profile?.locked(),openBait:()=>kiosk.show(),seat:()=>active,avatar:()=>choices.get(active),wearing:()=>tailor.wearing(active),hat:()=>tailor.hat(active),reset,
 begin:()=>{rides.dismount();guide.hide();skewer=undefined;fun.clear()},leave:()=>notice('꾸익 섬에 돌아왔어!')})
document.querySelector('#funfair .bar .return')!.before(chat.parkToggle)
const city=cityTour({sellReturn:go=>fares.offer('city','home',()=>{fares.collect('city','home');go()}),petVisitors:()=>parkPetVisitors({role:seatRole(active),...companions.packet(active),...school.packet(active)}),role:()=>live?role:active,avatar:()=>choices.get(active),wearing:()=>tailor.wearing(active),hat:()=>tailor.hat(active),online:!!live,openChat:()=>chat.parkToggle.click(),reset,
 leave:()=>notice('꾸익역에 도착했어!')})
function rideCity(){
 if(!canBoardCity()){notice(stationClosedMessage);return}
 if(tour.trip.where()!=='home'||tour.visible()||tour.trip.busy()||fair.open()||city.open()||walks.busy()||studio.working()||angler.busy()||room.inside())return
 reset()
 fares.offer('home','city',()=>{
  rides.dismount();convoy.stop();guide.hide();skewer=undefined;fun.clear()
  captureSpot() // store the valid home platform before a transient journey
  fares.collect('home','city')
  city.enter()
 })
}
const stationTrip=document.createElement('button')
stationTrip.id='cityTrain'
stationTrip.textContent=canBoardCity()?'꾸익역 · 미래도시 열차':'🚧 꾸익역 · 공사 중'
stationTrip.disabled=!canBoardCity()
stationTrip.title=canBoardCity()?'미래도시행 열차':stationClosedMessage
stationTrip.onclick=()=>{el('fold').click();if(tour.visible())el('back').click()
 if(tour.trip.where()==='home'&&!walks.busy()&&!tour.trip.busy())walk(stationDoor.x,stationDoor.z,rideCity)}
el('chart').querySelector('.legend > div')!.append(stationTrip)
function sailToPark(){
 if(fair.open()||city.open())return
 if(tour.trip.where()!=='home'||tour.visible()||tour.trip.busy()||walks.busy()||studio.working()||angler.busy()||room.inside()){
  notice('본섬에서 산책할 때 배를 타러 가자.');return
 }
 fair.enter()
}
const ferry=document.createElement('button')
ferry.id='ferryPark'
ferry.textContent='꾸버랜드행 배 타기'
ferry.onclick=()=>{el('fold').click();if(tour.visible())el('back').click();sailToPark()}
el('chart').querySelector('.legend > div')!.append(ferry)
const fun=playMenu(players,()=>active,()=>clock.elapsedTime,
 ()=>!walks.busy()&&!angler.busy()&&!studio.open()&&!studio.working()&&!tour.visible()&&!tour.trip.busy()&&!tour.chart.opened()&&!room.inside()&&!rides.open()&&!studio.decor.open(),reset,notice,!!live,()=>tour.trip.where()==='home',walks.stage,()=>walk(barbecueSpot.x,barbecueSpot.z,picnic),sailToPark,i=>{const {door}=shops[i];walk(door.x,door.z,()=>enterShop(shops[i].id))})
const hammer=hammerControls({players,fun,active:()=>active,now:()=>clock.elapsedTime,button:el('toyHammer'),notice,
 get:live?.get,zone:tour.trip.where,seed:tour.trip.seed,riding:rides.current,
 blocked:()=>convoy.riding()||!!skewer||jobs.attack(clock.elapsedTime)>=0||specialMenu()||residents.cottage.inside()||!!document.querySelector('dialog[open]')})
const pair=live?together(live.partner,
 ()=>!fair.open()&&!city.open()&&tour.trip.where()==='home'&&!tour.trip.busy()&&!room.inside()&&!walks.busy()&&!angler.busy()&&!studio.open()&&!studio.working()&&!fun.open()&&!document.querySelector('dialog[open]:not(#chart,#together)'),
 tour.pairDock,walks.busy,walks.cancel,tour.pairSail,reset,role,live.others,0):null
const canFollowPeer=(peer:Pose)=>!city.open()&&!fair.open()&&!walks.busy()&&!tour.trip.busy()&&!tour.visible()&&!room.inside()&&!angler.busy()&&!studio.working()&&canFollowDestination(peer,tour.trip.where()==='home')
const roster=live?crew(live,role,hostToken,reset,peer=>{
 if(!canFollowPeer(peer))return
 const destination=travelDestination(peer)
 if(destination==='city'){
  if(!canBoardCity()){notice(stationClosedMessage);return}
  walk(stationDoor.x,stationDoor.z,rideCity)
  return
 }
 if(destination==='park'){sailToPark();return}
 if(peer.zone==='room'||peer.zone==='travel')return
 if(samePlace(peer,tour.trip.where(),tour.trip.seed())){
  if(players[active].root.position.distanceTo(new T.Vector3(peer.x,peer.y,peer.z))<2.6){greet();return}
  walk(peer.x+(role%2?1.32:-1.32),peer.z,greet)
 }else if(tour.trip.where()==='home')tour.join(ids.indexOf(peer.zone),peer.seed)
 else el('openAtlas').click()
},canFollowPeer):null
const portable=travelMenu({walking:()=>city.walking()||fair.open()&&document.getElementById('funfair')?.dataset.mode==='walk',chat:chat.open,bag:angler.travelBag,quests:()=>studio.quest.show(),calendar:calendar.open,friends:roster?.show,quality:()=>el('graphicsQuality').click()})
if(profile){
 setInterval(captureSpot,1200)
 const finish=()=>{captureSpot();return profile.flush()}
 addEventListener('pagehide',finish)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)void finish()})
 el('leave').onclick=async()=>{
  await finish()
  if(!profile.pending()||confirm('서버에 아직 저장되지 않았어. 이대로 나갈까?'))location.reload()
 }
}
el('tools').onclick=()=>studio.show()
el('view').addEventListener('click',e=>{
 if(city.open()||fair.open()||walks.busy()||room.inside()||tour.trip.busy()||tour.visible()||tour.chart.opened()||angler.busy()||studio.working())return
 const rect=el('view').getBoundingClientRect()
 const lens=zoom===1?walkLens:camera
 let best=Infinity,picked=-1
 players.forEach(({root},i)=>{
  if(!root.visible)return
  const point=root.position.clone()
  point.y+=1.18
  const top=point.clone();top.y+=1
  point.project(lens);top.project(lens)
  const dist=Math.hypot((point.x+1)*rect.width/2+rect.left-e.clientX,(1-point.y)*rect.height/2+rect.top-e.clientY)
  if(dist<best&&dist<Math.max(22,Math.abs(top.y-point.y)*rect.height*.63)){
   best=dist;picked=i
  }
 })
 if(picked<0)return
 if(picked!==active&&live){greet();return}
 if(picked!==active)swap()
 studio.show()
})
badge.onclick=()=>{
 const peer=live?.partner()
 if(!peer||peer.zone==='room'||peer.zone==='travel')return
 if(samePlace(peer,tour.trip.where(),tour.trip.seed())){localMap.show();return}
 if(tour.trip.where()!=='home'){el('openAtlas').click();return}
 tour.join(ids.indexOf(peer.zone),peer.seed)
}
let previous=0,sampleTime=0
let lastPeer:Pose|null|undefined
const workingLabels:Record<string,string>={dig:'삽질 중',plant:'씨앗 심는 중',water:'물 주는 중',harvest:'수확 중',chop:'벌목 중',build:'망치질 중',sword:'검 휘두르는 중',spear:'창 쓰는 중'}
function describePeer(p:Pose|null|undefined,action:string){
 const details={avatar:p?.avatar??'',wearing:String(p?.wearing??0),yard:String(p?.yard?.filter(Array.isArray).length??0),outfits:JSON.stringify({...p?.petOutfits,...p?.petWear}),boksul:p?.boksul??'',zone:p?.zone??'',tool:p?.tool??'',action,plot:action&&p?.plot!==undefined?String(p.plot):'',
  x:p?.x.toFixed(1)??'',z:p?.z.toFixed(1)??''}
 for(const [key,value] of Object.entries(details))if(badge.dataset[key]!==value)badge.dataset[key]=value
}
let villageKey=''
let homes:{x:number,z:number}[]=[]
const label=el('encounter')
let conversation=0,groupFraming=0
const visitEye=new T.Vector3(),visitAim=new T.Vector3()
const orbit=walkCamera(el('view'),()=>!tour.visible()&&!tour.trip.busy()&&!fair.open()&&!city.open()&&!room.inside()&&!residents.cottage.inside()&&!firPortrait&&!document.querySelector('dialog[open]'))
const closeView=new T.Vector3()
const farView=new T.Vector3(0,18,20)
const scratchFocus=new T.Vector3(),scratchA=new T.Vector3(),scratchB=new T.Vector3(),scratchC=new T.Vector3()
const residentsBtn=el('residents'),leapBtn=el('leap'),tipsEl=el('tips'),gameEl=el('game'),noteEl=el('note')
const portraitBodies=players.map(a=>a.root.getObjectByName('portrait-body')!)
let slowDraw=false,workViewMix=0,workViewAngle=0,workOpen:number|undefined
function frame(){
 const dialogOpen=!!document.querySelector('dialog[open]')
 quality.frame(performance.now(),!document.hidden&&!dialogOpen&&!localMap.opened()&&!tour.trip.busy())
 const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime
 const elapsed=t-previous;previous=t
 const wallTime=live?(garden?.now()??Date.now()):Date.now()
 const sharedSeconds=islandSeconds(t,live?wallTime:undefined)
 // Bound shader uniforms for float precision, keeping every island in sync.
 worldTime=sharedSeconds%weatherClock
 localMap.tick(city.open()||fair.open()||boats.inside()||gearShop.inside()||room.inside()||residents.cottage.inside()||tour.trip.busy()||tour.visible()||firPortrait||studio.working()||dialogOpen)
 portable.tick()
 if(boats.inside()){
  const input=movement.axes(),p=players[active].root
  if(live)live.update({role,avatar:choices.get(active),wearing:tailor.wearing(active),hat:tailor.hat(active),zone:'travel',seed:0,x:p.position.x,y:p.position.y,z:p.position.z,yaw:p.rotation.y,action:'',age:0,wave:false,...companions.packet(active),...school.packet(active)})
  boats.frame(renderer,input.x,input.z,dt,t);chat.draw();return
 }
 if(city.open()){
  roster?.tick()
  city.frame(renderer,elapsed,sharedSeconds,live?.others()??[])
  angler.gallery(renderer,t)
  chat.draw(city.walking()?city.chatView():undefined,city.speaker,true)
  if(live&&city.open())live.update({role,avatar:choices.get(active),wearing:tailor.wearing(active),hat:tailor.hat(active),zone:'travel',seed:0,
   ...(city.walking()?{city:true}:{}),...city.point(),action:'',age:0,wave:false,...companions.packet(active),...school.packet(active)})
  return
 }
 if(fair.open()){
  roster?.tick()
  convoy.stop()
  const nearby=live?.others()??[]
  tables.tick(nearby)
  fair.frame(renderer,elapsed,nearby)
  angler.gallery(renderer,t)
  chat.draw(fair.chatView(),fair.speaker,true)
  if(live){
   const a=fair.point(),pos=a.position
   live.update({role,avatar:choices.get(active),wearing:tailor.wearing(active),hat:tailor.hat(active),zone:'travel',seed:0,
    ...(fair.walking()?{park:true,table:tables.packet(),fair:fair.packet(),snack:fair.snack()}:{}),x:pos.x,y:pos.y,z:pos.z,yaw:a.rotation.y,action:'',age:0,wave:false,...companions.packet(active),...school.packet(active)})
  }
  return
 }
 const me=players[active].root
 const peer=live?.partner()
 belt.refresh()
 players.forEach((actor,i)=>{
  applyAvatar(actor.root,live&&i!==active?peer?.avatar:choices.get(i))
  dressPlayer(actor.root,live&&i!==active?peer?.wearing:tailor.wearing(i),live&&i!==active?peer?.hat:tailor.hat(i))
 })
 const sampled=peer!==lastPeer
 if(sampled){
  lastPeer=peer;sampleTime=t
  school.observe(peer)
  if(peer){
   const housemate=guest?{...peer,role:peer.role%2}:peer
   companions.observe(housemate);studio.book.observe(housemate);studio.decor.observe(peer.decor)
  }
 }
 const sampleAge=t-sampleTime
 const here=peer&&samePlace(peer,'home',0)?peer:null
 studio.observe(here)
 const remoteAge=peer&&!here&&farmAction(peer.action)?peer.age+sampleAge:peer?studio.peerAge(peer):0
 const peerAction=peer&&!(farmAction(peer.action)&&remoteAge>=workDuration(peer.action))?peer.action:''
 if(live&&(sampled||badge.dataset.action!==peerAction))describePeer(peer,peerAction)
 roster?.tick()
 pair?.tick()
 fun.tick(t)
 const playing=fun.packet(t)
 const indoors=gearShop.inside()||room.inside()||residents.cottage.inside()
 if(indoors||tour.visible()||tour.trip.busy())guide.hide()
 if(indoors){convoy.stop();skewer=undefined;rides.dismount();mounts.forEach(draw=>draw(undefined,t,0))}
 if(!indoors&&indoorHud.dataset.roomKey){
  company.clear();delete indoorHud.dataset.roomKey;delete indoorHud.dataset.roommates
 }
 function syncRoom(view:IndoorView){
  if(!live)return
  live.update({role,avatar:choices.get(active),wearing:tailor.wearing(active),hat:tailor.hat(active),yard:profile?.state.yard,fireUntil:profile?.state.home.fireUntil,decor:studio.decor.packet(),...companions.packet(active),...school.packet(active),...indoorPose(view)})
  const seats=company.draw(view,live.others(),t,dt)
  if(indoorHud.dataset.roomKey!==view.key)indoorHud.dataset.roomKey=view.key
  if(indoorHud.dataset.roommates!==seats)indoorHud.dataset.roommates=seats
 }
 if(residents.cottage.draw(renderer,t,dt,active,syncRoom)){chat.draw();return}
 if(gearShop.inside()){
  street.tick(t,false)
  const {x,z}=movement.axes(),moved=gearShop.update(x,z,dt)
  players[active].animate(t,moved>.001?1:0,false,moved,'')
  if(live)syncRoom(gearShop.view())
  players[active].snack(gearShop.snack())
  newTown.ready()?.inside(gearShop.shop(),players[active],dt,moved>.001)
  gearShop.draw(renderer);chat.draw(gearShop.view().camera,company.root);return
 }
 if(room.inside()){
  const {x,z}=movement.axes()
  const moved=room.update(x,z,dt,elapsed)
  players[active].animate(room.sleeping()?0:t,moved>.001?1:0,false,moved,room.busy()?'':tools[active],chosenRare(studio.state(),tools[active]))
  room.pose()
  players[active].snack(room.snack())
  if(live)syncRoom(room.viewFor(role))
  renderer.render(room.room,room.camera);chat.draw(room.camera,company.root);return
 }
 jobs.lights(home.visible&&!tour.visible()&&!tour.trip.busy(),t,me.position)
 const walked=walks.step(elapsed)
 if(home.visible){water(worldTime);moor(worldTime,me.position);gust(worldTime);animateHome(worldTime,tour.visible()||tour.trip.busy()?undefined:me.position);homeBanner(worldTime);pool(worldTime);stage.tick(worldTime);park.tick(t,bbq.phase(),bbq.grill());daycare.tick(t,me.position)
  if(deposited!==undefined&&!post?.open()){boxes?.deliver(deposited,t);deposited=undefined}
  boxes?.tick(t)
  pathLamp(wallTime,me.position)
  crewShops.tick(t,me.position);newTown.ready()?.tick(t,me.position,players[active])
  street.tick(t,Math.hypot(me.position.x-shops[0].x,me.position.z-shops[0].z)<16)
  showroom.tick(t,me.position,studio.state(),rides.current(),rides.preview())
 }
 if(home.visible&&tour.visible())neighbors(sharedSeconds)
 flakes.visible=home.visible&&!tour.trip.busy()&&!tour.visible()
 const task=studio.tick(t)
 const sailing=tour.trip.tick(elapsed,t)
 light.update(tour.lightRegion(),studio.yard.open()?studio.yard.focus:studio.decor.open()?studio.decor.focus:me.position,
  sailing||tour.visible()||zoom!==1&&!studio.yard.open()&&!studio.decor.open(),elapsed,wallTime)
 footprints.forEach(shade=>shade(0,!sailing&&!tour.visible()))
 const id=tour.trip.where()
 const attack=id==='home'?-1:jobs.attack(t),equipped=tools[active]!
 const strike=attack>=0&&isWeapon(equipped)?equipped:undefined
 const effect=phenomenon(id,worldTime,me.position.x,me.position.z)
 if(!sailing&&!tour.visible())angler.tick(t)
 if(id==='home'&&t>=fishMarketNext){fishMarketNext=t+.5;fishMarket.tick(angler.heldFish())}
 if(sailing||tour.visible()||walks.busy()){
  for(const i of [0,1]){rides.dismount(i);mounts[i]!(undefined,t,0)}
 }
 if(task.action||playing.action||strike||angler.busy()||effect.fall||t-jumps[active]!<airtime||id==='home'&&waterparkReserved(me.position.x,me.position.z))rides.dismount()
 if(!live&&fun.dance(active,sharedSeconds))rides.dismount(1-active)
 const vehicle=rides.current()
 convoy.tick(t,id,tour.trip.seed(),!sailing&&!tour.visible()&&!walks.busy()&&!task.action&&!playing.action&&!strike&&!angler.busy()&&!effect.fall&&t-jumps[active]!>=airtime&&!skewer)
 const input=movement.axes()
 if(skewer&&(Math.hypot(input.x,input.z)>.1||skewer.seat!==active||sailing||tour.visible()||walks.busy()||
   angler.busy()||task.action||playing.action||strike||vehicle||residents.open()||bbq.opened()||!skewer.portable&&(id!=='home'||!nearBarbecue(me.position.x,me.position.z))))skewer=undefined
 const bite=skewer&&advanceSnack(skewer.bite,t-skewer.start)
 if(skewer&&bite)me.rotation.y=skewer.yaw+wrapHeading(viewYaw+.21-skewer.yaw)*tastingFocus(bite.age)
 else if(skewer){me.rotation.y=skewer.yaw;skewer=undefined}
 const residentAction=residents.tick(t,me.position,!sailing&&!tour.visible()&&id==='home',live?sharedSeconds:undefined,here)
 residentsBtn.hidden=sailing||tour.visible()||id!=='home'
 const hits=hammer.tick()
 if(live){
  if(tour.visible()||sailing)visitors?.hide()
  else visitors?.draw(live.get,id,tour.trip.seed(),t,elapsed,sharedSeconds,hits,hammer.directions())
  const jump=t-jumps[active]!
  const fishing=!sailing&&!task.action?angler.packet():undefined
  live.update({role,avatar:choices.get(active),wearing:tailor.wearing(active),hat:tailor.hat(active),snack:residents.snack()??bite,vehicle,fireUntil:profile?.state.home.fireUntil,decor:studio.decor.packet(),yard:profile?.state.yard,...companions.packet(active),...school.packet(active),visiting:id==='home'&&!sailing?residents.visiting():undefined,looks:id==='home'&&!sailing?residents.packet():undefined,garden:garden?.revision(),plot:task.plot,crop:typeof task.crop==='number'?task.crop:undefined,relic:sailing||fishing?undefined:chosenRare(studio.state(),tools[active]),gear:sailing||!fishing&&tools[active]!=='rod'&&tools[active]!=='net'?undefined:angler.gear(),tool:sailing?'':fishing?fishing.net?'net':'rod':tools[active],trip:pair?.packet(),zone:sailing?'travel':id,seed:tour.trip.seed(),x:me.position.x,y:me.position.y,z:me.position.z,yaw:wrapHeading(me.rotation.y),wave:t<wave,
   jump:!sailing&&id==='moon'&&jump>=0&&jump<airtime?jump:undefined,fall:!sailing&&effect.fall,fishing,
   carpool:convoy.packet(),...hammer.packet(),hammerTarget:task.action||fishing||strike?undefined:playing.hammerTarget,
   action:task.action||(fishing?'fish':strike??playing.action),age:task.action?Math.min(task.dt,workDuration(task.action)):attack>=0?attack:playing.age})
  const partner=players[active===0?1:0].root
  const shared=peer&&samePlace(peer,id,tour.trip.seed())
  if(!sailing&&!tour.visible()){
   const was=partner.visible
   partner.visible=!!shared
   if(peer&&shared){
    const d=Math.hypot(peer.x-partner.position.x,peer.z-partner.position.z)
    const u=was&&d<6&&!farmAction(peerAction)?1-Math.exp(-elapsed*13):1
    partner.position.lerp(scratchA.set(peer.x,peer.y,peer.z),u)
    const turn=peer.yaw-partner.rotation.y
    partner.rotation.y+=wrapHeading(turn)*(peerAction||!was?1:1-Math.exp(-elapsed*24))
    walked[1-active]=was&&d<6&&!farmAction(peerAction)?d*u:0
   }
  }
  const status=!peer?(live.ready()?'오프라인':'연결 중…'):peer.zone==='room'?'집 안':peer.zone==='travel'?peer.city?'미래도시':peer.park?'놀이공원':'항해 중':
   shared?(isPlay(peerAction)?playNames[peerAction]+' 중':peerAction==='fish'?'낚시 중':workingLabels[peerAction]??(peer.wave?'손 흔드는 중 ♥':'함께 산책 중')):id==='home'?names[ids.indexOf(peer.zone)]+' 따라가기':'본섬으로 복귀'
  const line=(guest?(active?'효선':'혜린'):(active?'윤꾸익':'박꾸익'))+' · '+status+(peer?' · 온라인':'')
  if(sampled||!badge.dataset.presence)badge.dataset.presence=peer?'online':'offline'
  if(badge.textContent!==line)badge.textContent=line
 }
 // Even on a software GPU, keep sending the live pose and farm revision behind menus.
 const decorCamera=studio.decor.draw(t)
 const yardCamera=studio.yard.draw(t)??decorCamera
 away.update(sailing||tour.visible()?'home':id,tour.trip.seed(),t,farmAction(task.action)?task.dt:Infinity)
 if(angler.gallery(renderer,t)||away.draw(renderer,t))return
 if(software&&!sailing&&!tour.visible()&&(studio.open()||fun.open()||document.getElementById('fishBook')?.hasAttribute('open'))){
  chat.draw()
  return
 }
 angler.building.visible=home.visible
 milkyWay(tour.moonVisible(),t)
 leapBtn.hidden=sailing||id!=='moon'
 if(tipsEl.dataset.region!==id){
  tipsEl.dataset.region=id
  tipsEl.textContent=id==='moon'?'WASD · 이동　 Space 저중력 점프　 Q 캐릭터 전환':'방향키 이동　Space 사용　G 도구　F 실행　M 지도　J 퀘스트　C 채팅　드래그 시점 · R 초기화'
 }
 pets.forEach((pet,i)=>{
  pet.root.visible=!sailing&&!tour.visible()&&tour.trip.where()==='home'
  if(pet.root.visible&&!school.staying(pet.root))pet.move(t+i*.8,0,dt,fun.dance(0,sharedSeconds))
 })
 teams.forEach((team,i)=>team.pets.forEach(pet=>pet.root.visible=players[i]!.root.visible&&!sailing&&!tour.visible()))
 if(sailing||tour.visible()){chat.draw();angler.peer(me)}
 if(sailing){
  tour.updateWorld(worldTime)
  const lens=tour.trip.view()
  const pickup=tour.trip.pickup()
  camera.zoom=1/(1+pickup*(innerWidth<innerHeight?1.54:1.04))
  camera.updateProjectionMatrix()
  players.forEach((a,i)=>pickup>0?a.animate(t+i*.46,0,false,0):a.ridePose(t+i*.45,tour.trip.joints[i]!,tour.trip.seated[i]!))
  if(lens)scene.fog=null
  const turn=1.1*Math.sin(tour.trip.progress()*Math.PI*2)
  camera.position.copy(target).add(scratchA.set(16*Math.sin(turn),7,16*Math.cos(turn)))
  camera.lookAt(target)
  drawWorld(lens??camera)
  return
 }
 if(tour.visible()){
  tour.render(t)
  if(home.visible)fir.frame(camera,undefined,worldTime,wallTime)
  drawWorld(camera)
  return
 }
 const p=players[active].root
 if(tour.chart.opened())reset()
 const {x,z}=fun.drive(input.x,input.z,dt)
 if(id!=='home')tour.updateWorld(worldTime)
 const nearbyPeer=peer&&samePlace(peer,id,tour.trip.seed())?peer:null
 const near=id==='home'?neighbors(sharedSeconds,p.position):tour.visit(sharedSeconds,p.position)
 const site=id==='home'?undefined:skylineSite(id,tour.trip.seed())
 const onTerrace=site&&Math.hypot(p.position.x-site.goal.x,p.position.z-site.goal.z)<3
 const message=near||(onTerrace?site.name:effect.message)
 label.style.bottom=onTerrace&&!near?'78%':''
 if(label.textContent!==message){label.textContent=message;label.hidden=!message}
 const nearby=jobs.tick(id,tour.trip.seed(),t,p,equipped)
 const portAction=guide.tick(id,tour.trip.seed(),t,p)
 const unavailable=away.open()||convoy.riding()||rides.open()||studio.decor.open()||jobs.reading()||specialMenu()||roster?.open()||post?.open()||!!strike||guide.open()||localMap.opened()||calendar.isOpen()||residents.open()||walks.busy()||angler.busy()||studio.working()||studio.open()||tour.chart.opened()
 const onWaterpark=id==='home'&&waterparkReserved(p.position.x,p.position.z)
 shortcut=unavailable||onWaterpark?undefined:equipped==='rod'||equipped==='net'?angler.quick(equipped):studio.quick(equipped)
 quick.hidden=!shortcut
 if(shortcut&&quick.textContent!=='F · '+shortcut.label)quick.textContent='F · '+shortcut.label
 const siteAction=away.nearby(p.position.x,p.position.z,!unavailable&&!sailing&&!tour.visible())
 const inYard=id==='home'&&nearNursery(p.position.x,p.position.z)
 const watching=school.focus(t,inYard&&!walks.busy()&&Math.hypot(x,z)<.1)
 const pups=inYard?{label:watching?'구경 마치기':'복슬이 유치원',run:()=>{
  reset();rides.dismount()
  school.open(active,()=>clock.elapsedTime,()=>{greet();daycare.call(clock.elapsedTime)})
 }}:undefined
 const garageAction=id==='home'&&nearGarage(p.position.x,p.position.z)?{label:'탈것 차고 들어가기',run:()=>{
  reset()
  if(Math.hypot(p.position.x-garageSpot.x,p.position.z-garageSpot.z)<.35||rides.current())enterShop('garage')
  else walk(garageSpot.x,garageSpot.z,()=>enterShop('garage'))
 }}:undefined
 const trainAction=id==='home'&&nearStation(p.position.x,p.position.z)?{label:canBoardCity()?'미래도시행 열차 타기':'공사 안내 보기',run:rideCity}:undefined
 const boutique=id==='home'&&nearTailor(p.position.x,p.position.z)?{label:'바늘꽃 옷집 들어가기',run:()=>enterShop('tailor')}:undefined
 const door=id==='home'?nearTown(p.position.x,p.position.z):undefined
 const townAction=door?{label:town[door].enter,run:()=>newTown.use(()=>{if(nearTown(p.position.x,p.position.z)===door)enterShop(door)})}:undefined
 const grill=id==='home'&&nearBarbecue(p.position.x,p.position.z)?{label:'바비큐 굽기',run:picnic}:undefined
 const boatAction=id==='home'&&nearWatercraft(p.position.x,p.position.z)?{label:'파도 보트 클럽 들어가기',run:()=>enterShop('boats')}:undefined
 const waterparkAction=onWaterpark&&nearWaterparkSlide(p.position.x,p.position.z)?{label:'워터슬라이드 타기',run:()=>{reset();rides.dismount();fun.clear();flume.begin(p.position.x,p.position.z,t,active)}}:undefined
 action=unavailable?undefined:onWaterpark?waterparkAction:
  siteAction??(id==='home'?mailbox.nearby():undefined)??(id==='home'?street.nearby(p.position.x,p.position.z):undefined)??trainAction??garageAction??boutique??townAction??pups??grill??(id==='home'&&nearFishingStore(p.position.x,p.position.z)?{label:'파도 낚시용품점 들어가기',run:()=>enterShop('fishing')}:undefined)??(id==='home'&&nearFishMarket(p.position.x,p.position.z)?{label:'수산시장 들어가기',run:()=>enterShop('market')}:undefined)??(id==='home'&&nearSupplies(p.position.x,p.position.z)?{label:'섬 매점 들어가기',run:()=>enterShop('supplies')}:undefined)??boatAction??portAction??residentAction??angler.museum()??studio.nearby()??(id==='home'&&!vehicleBusy()?studio.gather():undefined)??nearby??(angler.near()?{label:angler.shallows()?'뜰채로 잡기':'낚시',run:angler.press}:undefined)
 const underFir=id==='home'&&Math.hypot(p.position.x-plazaTree.x,p.position.z-plazaTree.z)<7.25
 if(firPortrait&&(!underFir||unavailable||Math.hypot(x,z)>.12))setFir(false)
 if(underFir&&!unavailable&&!action&&!firPortrait)action={label:'트리 한눈에 보기',run:()=>{reset();setFir(true)}}
 const use=el('use')
 use.hidden=!action
 if(action&&use.textContent!=='Space · '+action.label)use.textContent='Space · '+action.label
 const rooted=away.open()||convoy.riding()||rides.open()||studio.decor.open()||jobs.reading()||specialMenu()||roster?.open()||post?.open()||!!strike||guide.open()||localMap.opened()||calendar.isOpen()||studio.yard.open()||residents.open()||walks.busy()||effect.fall||tour.chart.opened()||angler.busy()||studio.working()||studio.open()
 const beforeX=p.position.x,beforeZ=p.position.z
 const vx=rooted?0:x+effect.x,vz=rooted?0:z+effect.z
 const next=vehicle?drive(id,tour.trip.seed(),beforeX,beforeZ,vx,vz,dt,vehicle,scenery):
  advance(id,tour.trip.seed(),beforeX,beforeZ,vx,vz,dt,scenery)
 for(const actor of players){
  const fallen=actor.root===p?effect.fall:nearbyPeer?.fall
  actor.root.rotation.z=T.MathUtils.damp(actor.root.rotation.z,fallen?1.25:0,12,dt)
 }
 const other=players[active===0?1:0].root.position
 const key=id+'/'+tour.trip.seed()
 const petOverlap=id==='home'&&pets.some(({root})=>!school.staying(root)&&Math.hypot(root.position.x-next.x,root.position.z-next.z)<.93)
 // The walking step already uses the shared scenery predicate on both axes.
 const blocked=petOverlap||!!vehicle&&scenery(next.x,next.z)&&!scenery(beforeX,beforeZ)
 if(!walks.busy()&&!blocked&&(live||convoy.driving()||tour.trip.solo()>=0||Math.hypot(next.x-other.x,next.z-other.z)>1.16))p.position.set(next.x,next.y,next.z)
 const slidePoint=id==='home'?flume.step(t,active):undefined
 if(slidePoint){p.position.set(slidePoint.x,slidePoint.y,slidePoint.z);p.rotation.y=slidePoint.yaw}
 const speed=rooted?0:Math.min(1,Math.hypot(x,z))
 const moved=Math.hypot(p.position.x-beforeX,p.position.z-beforeZ)
 if(!slidePoint&&speed>.04&&moved>.0001){
  const turn=Math.atan2(x,z)-p.rotation.y
  p.rotation.y+=wrapHeading(turn)*(1-Math.exp(-elapsed*26))
 }
 players.forEach((actor,i)=>{
  const distance=walked[i]!+(i===active?moved:0)
  const tool=live&&i!==active?(nearbyPeer?.fishing?'':peerAction==='fish'?'rod':nearbyPeer?.tool):i===active&&angler.casting()?'':tools[i]
  actor.animate(t+i*.46,distance>.001?1:0,live&&i!==active?!!peer?.wave:t<wave,distance,(live&&i!==active?nearbyPeer?.vehicle:rides.current(i))?'':tool,live&&i!==active?nearbyPeer?.relic:chosenRare(studio.state(),tool),live&&i!==active?nearbyPeer?.gear:angler.gear())
 })
 const joy=angler.joy()
 players.forEach((actor,i)=>actor.work(i===active?task.action:'',task.action?task.dt:attack,task.crop??(id==='home'?undefined:id)))
 const partner=players[active===0?1:0]
 if(nearbyPeer&&peerAction&&!isPlay(peerAction)&&peerAction!=='fish'&&!isWeapon(peerAction))partner.work(peerAction,remoteAge,id==='home'?nearbyPeer.crop:id)
 players[active].cast(angler.packet())
 partner.cast(nearbyPeer?.fishing,sampleAge)
 if(strike)players[active].strike(strike,attack)
 if(id!=='home'&&nearbyPeer&&isWeapon(peerAction))partner.strike(peerAction,remoteAge+sampleAge)
 if(id==='moon')players.forEach((actor,i)=>{
  const lift=i!==active&&nearbyPeer?peerLift(nearbyPeer,sampleAge):jumpHeight(t-jumps[i]!)
  const body=portraitBodies[i]!
  body.position.y+=lift
  body.rotation.x-=.095*lift
  footprints[i]!(lift)
 })
 players[active].cheer(t,joy.lift,joy.pose)
 const remoteJoy=angler.peer(partner.root,nearbyPeer?.fishing,sampleAge,nearbyPeer?.gear)
 if(remoteJoy)partner.cheer(t,remoteJoy.lift,remoteJoy.pose)
 fun.draw(t,nearbyPeer,!!live,sharedSeconds,hits,hammer.directions())
 players[active].snack(residents.snack()??bite)
 if(nearbyPeer)partner.snack(advanceSnack(nearbyPeer.snack,sampleAge))
 mounts.forEach((draw,i)=>draw(live&&i!==active?nearbyPeer?.vehicle:rides.current(i),t,walked[i]!+(i===active?moved:0)))
 convoy.draw(t)
 if(id==='home'){
  players.forEach((actor,i)=>{const q=actor.root.position;if(i===active&&slidePoint&&!slidePoint.climb)actor.slide(t);else if(inSwimPose(q.x,q.y,q.z))actor.swim(t,i===active?moved>.001:walked[i]!>.001,q.x>waterparkPools[1].left);else if(inSlidePose(q.x,q.y,q.z))actor.slide(t)})
  waterparkFrame(t,(visitors?.ordered??players).map(a=>({x:a.root.position.x,y:a.root.position.y,z:a.root.position.z,visible:a.root.visible})))
 }
 const shot=residents.shot()
 const onStage=id==='home'&&fun.dance(active,sharedSeconds)?stage.shot(p.position):undefined
 const partnerOnStage=id==='home'&&fun.dance(1-active,sharedSeconds)&&stage.shot(partner.root.position)
 residents.performance(t,dt,!!(onStage||partnerOnStage)&&!shot)
 const port=harbor(id,tour.trip.seed())
 const floor=(x:number,z:number)=>scenery(x,z)||id==='home'&&waterparkSwimming(x,z)?null:walkingGround(id,tour.trip.seed(),x,z)
 movePetTeams(teams,players,{active,casting:angler.casting(),staying:school.staying,key,dt,elapsed,t,floor,port,shot:shot??onStage,dance:i=>fun.dance(i,sharedSeconds)})
 newTown.ready()?.trails(dt,teams.map((team,i)=>({trail:companions.trail(i as 0|1),pets:team.pets.map(pet=>pet.root)})))
 school.tick(sharedSeconds,dt,id==='home'&&!tour.visible()&&!sailing)
 tricks.tick(t,dt,p,floor,!vehicle&&!sailing&&!tour.visible()&&!shot&&!onStage,.56)
 if(id==='home')gifts.forEach((g,i)=>{
  g.position.y=.46+.09*Math.sin(3*t+i)
  g.rotation.y=t*.75
  if(!g.visible||Math.hypot(g.position.x*span-p.position.x,g.position.z*span-p.position.z)>.97)return
  g.visible=false;bag.add(i);saveGifts();score();greet()
  notice(bag.size===places.length?'메리 크리스마스! 선물을 다 찾았어 ♥':'선물을 찾았어!  '+bag.size+' / 5')
 })
 if(flakes.visible)tickSnowfall(t,p.position.x,p.position.z)
 tickRainfall(t,p.position.x,p.position.z,sailing||tour.visible()?0:rainStrength(id,worldTime))
 conversation=T.MathUtils.damp(conversation,shot?1:0,9,elapsed)
 groupFraming=T.MathUtils.damp(groupFraming,shot?.groupShot?1:0,9,elapsed)
 const trick=tricks.view(t)
 if(trick?.peak)gameEl.dataset.trick=trick.kind
 else if(gameEl.dataset.trick)delete gameEl.dataset.trick
 firBlend=T.MathUtils.damp(firBlend,firPortrait?1:0,6,elapsed)
 const close=firBlend>.001||zoom===1||joy.focus>0||conversation>.001||!!bite||!!watching||!!trick
 const lens=close?walkLens:camera
 const focus=scratchFocus.copy(p.position)
 if(close)focus.y+=vehicle==='dragon'?2.3:vehicle?1.62:1.26
 else focus.z-=.92
 target.lerp(focus,1-Math.exp(-(walks.busy()?elapsed:dt)*5))
 lens.position.copy(target)
 const offset=orbit.angles()
 const workingView=!!task.action&&task.construction===undefined&&!task.expanding&&!task.orchardExpansion||angler.casting()
 const baseYaw=(close?viewYaw:0)+offset.yaw
 if(workingView){
  workOpen??=clearWorkView(scene,p,baseYaw,close?{distance:Math.max(15.6,12.6/walkLens.aspect),rise:Math.tan(Math.PI/6)}:{distance:27,rise:.9})
  const goal=frontWorkView(p.rotation.y,baseYaw)+workOpen
  if(workViewMix<.001)workViewAngle=goal
  else workViewAngle+=angleDelta(goal,workViewAngle)*(1-Math.exp(-7*elapsed))
 }
 workViewMix=T.MathUtils.damp(workViewMix,workingView?1:0,5,elapsed)
 if(!workingView)workOpen=undefined
 const workTurn=angleDelta(workViewAngle,baseYaw)*workViewMix
 const closeYaw=viewYaw+offset.yaw+workTurn,farYaw=offset.yaw+workTurn
 closeView.set(Math.sin(closeYaw),Math.tan(Math.PI/6+offset.pitch),Math.cos(closeYaw)).normalize()
 farView.set(Math.sin(farYaw),Math.tan(Math.atan2(18,20)+offset.pitch),Math.cos(farYaw)).setLength(Math.hypot(18,20))
 if(close)lens.position.addScaledVector(closeView,Math.max(15.6,12.6/walkLens.aspect)*(vehicle==='dragon'?1.26:1))
 else lens.position.add(farView)
 let aim=target
 if(task.construction!==undefined)aim=frameConstruction(lens,target,task.construction,walkLens.aspect)

 if(shot){
  const {point,view}=shot,wide='wide' in shot
  // Arc around the speaker as the second visitor arrives, keeping a steady focal distance.
  const side=1-groupFraming
  const azimuth=Math.atan2(view.x,view.z)*side
  const radius=side*Math.max(6.65,6.25/walkLens.aspect)*(wide?1.12:1)+groupFraming*Math.max(7.4,7.55/walkLens.aspect)
  visitAim.copy(point).lerp(p.position,(wide?.14:.46)*side)
  visitAim.z+=.62*groupFraming
  visitAim.y+=.76
  visitEye.set(Math.sin(azimuth),.36,Math.cos(azimuth)).multiplyScalar(radius).add(visitAim)
  const angle=Math.atan2(point.x-p.position.x,point.z-p.position.z)
  p.rotation.y+=wrapHeading(angle-p.rotation.y)*(1-Math.exp(-elapsed*10))
 }
 if(conversation>.001){
  lens.position.lerp(visitEye,conversation)
  lens.lookAt(scratchA.copy(target).lerp(visitAim,conversation))
 }else if(bite){
  // Cut from the grill straight to the diner, then pull back after the bite.
  const u=tastingFocus(skewer&&!skewer.portable?Math.max(.64,bite.age):bite.age)
  const face=scratchA.set(p.position.x,p.position.y+1.11,p.position.z+.18)
  const eye=scratchB.set(Math.sin(viewYaw),.22,Math.cos(viewYaw))
  lens.position.lerp(scratchC.copy(face).addScaledVector(eye,Math.max(4.85,3.49/walkLens.aspect)),u)
  lens.lookAt(scratchB.copy(target).lerp(face,u))
 }else if(joy.focus>0){
  const eye=scratchA.set(p.position.x,p.position.y+1.24+joy.lift*.42,p.position.z)
  const focusAim=scratchB.copy(target).lerp(eye,joy.focus)
  const distance=Math.max(5.4,4.3/walkLens.aspect)
  const facing=frontWorkView(p.rotation.y,viewYaw+offset.yaw)
  const from=scratchC.set(eye.x+Math.sin(facing)*distance,eye.y+.23*distance,eye.z+Math.cos(facing)*distance)
  lens.position.lerp(from,joy.focus)
  lens.lookAt(focusAim)
 }else if(trick&&!task.action&&!angler.busy()){
  const eye=scratchA.copy(trick.aim).addScaledVector(scratchB.set(0,.29,1),Math.max(7.8,5.9/walkLens.aspect))
  lens.position.lerp(eye,trick.weight)
  lens.lookAt(scratchB.copy(target).lerp(trick.aim,trick.weight))
 }else if(site&&!task.action&&!angler.busy())lens.lookAt(landmarkView(lens,site,p.position,aim,walkLens.aspect))
 else lens.lookAt(aim)
 stage.frame(lens,elapsed,!!onStage&&!shot)
 if(task.expanding)frameExpansion(lens,task.siteTime)
 if(task.orchardExpansion){
  const mix=T.MathUtils.smoothstep(task.siteTime,0,.58)*(1-T.MathUtils.smoothstep(task.siteTime,2.68,3.3))
  const orchardAim=scratchA.set(-32,.55,-4)
  const offset=scratchB.set(0,.75,.66).multiplyScalar(Math.max(17,18/walkLens.aspect))
  lens.position.lerp(scratchC.copy(orchardAim).add(offset),mix)
  lens.lookAt(scratchB.copy(target).lerp(orchardAim,mix))
 }
 yardFocus=T.MathUtils.damp(yardFocus,inYard&&(watching||daycare.greeting(t))&&close&&!shot&&!task.action?1:0,5,elapsed)
 if(yardFocus>.001&&close)school.frame(lens,yardFocus,target,walkLens.aspect)
 if(firBlend>.001&&id==='home'&&!shot&&!bite&&!task.action)frameFir(walkLens,p.position,firBlend)
 if(home.visible)fir.frame(yardCamera??lens,p.position,worldTime,wallTime)
 if(t>until&&!noteEl.hidden)noteEl.hidden=true
 // Leave input and live updates a frame to run after an expensive software draw.
 if(software&&slowDraw&&elapsed>.08&&!trick)slowDraw=false
 else{
  if(bbq.opened()){
   const cast=[...(visitors?.ordered??players),...pets,...teams.flatMap(team=>team.pets)]
   park.draw(innerWidth,innerHeight,bbq.controls(),cast.map(a=>a.root),drawWorld)
  }else drawWorld(yardCamera??lens)
  slowDraw=!!software
 }
 chat.draw(lens)
}
islandHud()
workJournal()
score()
notice(guest?(role===2?'효선':'혜린')+'님, 어서 와! 친구 메뉴에서 다른 사람을 찾아봐.':profile&&bag.size?'다시 왔구나! 선물 '+bag.size+'개를 찾았어.':'섬 안 지도를 열고 가고 싶은 곳을 누르면 그 앞까지 걸어가요!')
await warmShaders(renderer,scene,camera)
el('game').hidden=false
el('login').hidden=true
renderer.setAnimationLoop(frame)
