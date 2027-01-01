import { noticeTimer } from './app/notice-timer.ts'; import { keepDrawing } from './app/keep-drawing.ts'
import { equipmentPanel } from './app/equipment-panel.ts'
import { officeDesk } from './app/office-desk.ts'
import { viewControls } from './view-controls.ts'
import { viewHeight,viewWidth } from './render/draw/view-size.ts'
import { syncNativeWearable } from './render/gear-dungeon/native-wearable.ts'
import { nativeEquippedSpecialty } from './app/local-specialty.ts'
import type { homeGarages } from './render/homes/home-garage.ts'
import type { localContent } from './app/local-content-workshop.ts'
import { pickPortrait } from './app/input/pick-portrait.ts'
import { islandGames } from './app/motion/island-games.ts'
import { duskLevel } from './render/parts/window-glow.ts'
import { lifeCalendar } from './render/quests/life-calendar.ts'
import { outdoorWeather } from './render/sky/outdoor-weather.ts'
import { islandNow,islandSky } from './island-time.ts'
import { graphicsQuality } from './render/draw/graphics-quality.ts'
import { onHarvest } from './render/online/harvest-events.ts'
import { streetLamp } from './render/plaza/street-light.ts'
import { furnitureExtras } from './render/furniture/furniture-extras.ts'
import { highStreet } from './render/plaza/high-street.ts'
import { shops,streetBlocked } from './world/plaza/high-street.ts'
import { clearForge } from './world/forge/forge-site.ts'
import { chosenRare,selectRare } from './world/forge/rare-weapons.ts'
import type { EquipRare } from './render/forge/equip-menu.ts'
import { provisions } from './render/travel/island-provisions.ts'
import { carpool } from './render/vehicles/carpool.ts'
import { villagePost } from './render/plaza/village-post.ts'
import { fairTables } from './app/fair-tables.ts'
import { cityVisit } from './app/city-visit.ts'
import { bugButton } from './app/bug-box/button.ts'
import { curtain } from './render/draw/curtain.ts'
import { stationActions } from './app/station-actions.ts'
import { travelDestination,canFollowDestination } from './world/travel/travel-companion.ts'
import { travelMenu } from './render/travel/travel-menu.ts'
import { fishMarketBlocked } from './world/fishing/market/fish-market.ts'
import { fishingStoreBlocked } from './world/fishing/market/fishing-store.ts'
import { walkInShops,type WalkInShops } from './render/shops/walk-in-shops.ts'
import { waterparkReserved,waterparkSwimming,waterparkRide } from './world/waterpark/waterpark.ts'
import { watercraftRide } from './render/boats/watercraft-ride.ts'
import { nearBoatClubDoor } from './world/boats/watercraft-site.ts'
import { mooringWay,jettyReserved } from './world/boats/moorings.ts'
import { stationBlocked,stationDoor,canBoardCity,stationClosedMessage } from './world/city/city.ts'
import { parkVisit } from './app/park-visit.ts'
import { fareWindow } from './render/shops/fare-window.ts'
import { farIslands } from './app/far-islands.ts'
import { skylineSite,clearLandmark } from './world/sky/skyline.ts'
import { avatarPicker } from './render/hud/avatar-picker.ts'
import { applyAvatar,avatarChoices } from './render/people/player-avatar.ts'
import { haircuts } from './render/people/hair-cut.ts'
import { lookOf } from './world/wardrobe/hair.ts';import { presentHunt } from './app/present-hunt.ts';import { askPresents } from './app/present-post.ts'
import { garageBlocked } from './world/vehicles/village-garage.ts'
import { townBlocked } from './world/plaza/new-town.ts';import {heldHammer} from './world/monsters/hammer-kinds.ts';import { busBlocked } from './world/island-bus/lines/stops.ts'
import { petSkills } from './render/pets/pet-skills.ts'
import { advanceSnack,type Snack } from './world/plaza/snack.ts'
import { tastingFocus } from './render/plaza/snack-motion.ts'
import { workDuration } from './world/farming/farm-motion.ts'
import { yardVisitors } from './render/homes/yard-visitors.ts'
import { mailWalk } from './render/mail/mail-walk.ts';import { houseMailboxes } from './render/homes/house-mailboxes.ts'
import { mailboxBlocked } from './world/mail/mailbox.ts'
import { createRenderContext } from './app/render-context.ts'
import { homeScene } from './app/scenes/home-scene.ts'
import { travelFrame } from './app/frame/travel-frame.ts'
import { interiorFrame } from './app/frame/interior-frame.ts'
import { laterRoom } from './app/later-room.ts'
import { giftBarrels } from './app/gift-barrels.ts'
import { firstDraw } from './app/session/first-draw.ts'
import { warmShaders } from './render/draw/warm-shaders.ts'
import { nearbyActions } from './app/interaction/nearby-actions.ts'
import { dkrcRun } from './app/interaction/dkrc-run.ts'
import { pondTrapEntry } from './app/interaction/pond-trap-entry.ts'
import { calmAir,dragonSky } from './app/motion/dragon-sky.ts'
import { playerMotion } from './app/motion/player-motion.ts'
import { peerObservation,workingLabels,personalFarmVisibility } from './app/network/peer-observation.ts'
import { tailorMenu } from './render/wardrobe/tailor-menu.ts'
import { dressPlayer } from './render/player-clothes.ts'
import { tailorBlocked } from './world/shops/tailor-shop.ts'
import { nurseryBlocked } from './world/homes/boksul-yard.ts'
import { handTools } from './render/forge/hand-tools.ts'
import { islandHud } from './render/hud/island-hud.ts';import { milesPurse } from './render/hud/miles-purse.ts'
import { workJournal } from './render/quests/work-journal.ts'
import { barbecueMenu } from './render/plaza/barbecue-menu.ts'
import { barbecueSpot,barbecueBlocked,nearBarbecue } from './world/plaza/barbecue.ts'
import { crew } from './render/people/crew.ts'
import { islandStorage,seatRole,worldNames } from './render/online/island-storage.ts'
import { travelPetVisitors,additionalCompanions } from './app/motion/additional-companions.ts'
import { onlineVisitors } from './render/people/online-visitors.ts'
import { postOffice } from './render/shops/post-office.ts'
import { postStore } from './render/mail/post-store.ts'
import { retreats } from './render/travel/retreat-late.ts'
import { retreatStore } from './render/travel/retreat-store.ts'
import { isleMap } from './render/isle-map.ts'
import {homeButton} from './render/atlas/home-button.ts'
import { harborGuide } from './render/talk/harbor-guide.ts'
import { movePetTeams } from './render/pets/pet-trails.ts';import { toWorld } from './world/homestead/isle-frame.ts';import { petFreedom } from './render/pet-home/freedom.ts'
import { tubePets } from './render/waterpark/tube-pets.ts'
import { wrapHeading } from './world/land/stride.ts'
import { peerMotion } from './world/social/peer-motion.ts'
import { neighbors as newResidents } from './render/residents/neighbors.ts'
import { equipMenu } from './render/forge/equip-menu.ts'
import { isTackle,isWeapon,availableTool,type Tool } from './world/forge/equipment.ts'
import { awayStart } from './app/session/away-start.ts';import { enrolMembers,memberLine,startSpot } from './app/session/member-island.ts'
import { nearestSafe,type SafeGround } from './world/land/safe-spot.ts'
import { sharedResources,sharedHunt } from './app/session/shared-features.ts'
import { sharedGarden,farmAction } from './render/farming/garden-sync.ts'
import { isFourWorld } from './world/accounts/four-worlds.js'
import { onFarm } from './world/farming/fields.ts'
import { startIslandSession } from './app/session/admission.ts'
import { islandChat } from './render/talk/chat.ts'
import { tripChat } from './render/talk/trip-chat.ts'
import { together } from './render/people/together.ts'
import { playMenu } from './render/hud/play-menu.ts'
import { hammerControls } from './render/pets/toy-hammer.ts'
import { isPlay,playNames } from './world/fair/play.ts'
import { connect } from './render/online/live.ts'
import { samePlace,islandClock,type Pose } from './world/talk/pair.ts'
import { ids,names } from './world/land/terrain.ts'
import { autoWalk } from './render/hud/autowalk.ts'
import { roommates } from './render/people/roommates.ts'
import { houseAquariums } from './app/house-aquariums.ts'
import { errands } from './render/talk/errands.ts'
import { stageBlocked } from './world/plaza/concert.ts'
import { mount } from './render/wildlife/mount.ts'
import { garage } from './render/vehicles/garage.ts'
import { isVehicle } from './world/vehicles/garage.ts'
import { clearance } from './world/city/driving.ts'
import { workshop } from './render/workshop/workshop.ts'
import { fishingPool } from './render/sea/pond.ts'
import { fishing } from './render/fishing/angling/fishing.ts'
import { walkCamera } from './render/hud/walk-camera.ts'
import { viewYaw } from './world/land/view.ts'
import { movementInput } from './app/movement-input.ts'
import { islandCamera } from './app/camera/island-camera.ts'
import { islandKeyboard,type InteractionAction } from './app/input/island-keyboard.ts'
import { galaxy } from './render/sky/galaxy.ts'
import { airtime } from './world/land/moon.ts'
import { petTeams } from './render/pets/pet-teams.ts'
import { wearPetClothes } from './world/pets/pet-looks.ts'
import { siruOwner } from './world/pets/travel-pet-visitors.ts'
import { petMirror } from './render/pets/pet-mirror.ts'
import { contactShade } from './render/sky/daylight.ts'
import { community } from './render/talk/community.ts'
import { weatherClock,weatherAge,rainStrength } from './world/sky/island-weather.ts'
import { phenomenon } from './world/talk/community.ts'
import { lookoutBlocked } from './world/land/lookouts.ts';import { addresses,standsFree } from './world/residents/roster/isle-homes.ts'
import { life } from './render/quests/life.ts'
import { pier } from './render/sea/pier.ts'
import { harbor } from './world/harbor/harbor.ts'
import { walkingGround,span,rise } from './world/travel/journey.ts'
import { atlas } from './render/atlas/atlas.ts'
import * as T from 'three'
import { resumeCapture } from './app/session/resume-capture.ts'
import type { MainPort } from './app/session/account-main-port.ts'
if(location.hostname!=='127.0.0.1'||document.body.dataset.localMain!=='1')await startIsland()
export async function startIsland(account?:MainPort){
const el=(id:string)=>document.getElementById(id)!
const {notice,expired}=noticeTimer(el,()=>clock.elapsedTime)
const {role,worldId,worldPilot,sharedResources:resourcePreview,sharedHunt:huntPreview,realtimeToken,guest,token,hostToken,privateChannel,guestChannel,profile}=await startIslandSession(document.body,el('saveState') as HTMLButtonElement,account)
await awayStart(profile?.state.spot)
const {renderer,software,scene,camera,light,drawWorld,still}=createRenderContext(el('view'),devicePixelRatio,innerWidth)
const quality=graphicsQuality(renderer,light.sun,!!software,()=>reset(),()=>warmShaders(renderer,scene,camera),()=>active)
const milkyWay=galaxy(scene)
const {home,water,woods,gifts,players,fir,gust,stage,showroom,daycare,fishMarket,crewShops,park}=homeScene(scene)
let content:ReturnType<typeof localContent>|undefined
let firPortrait=false
const setFir=(show:boolean)=>{
 firPortrait=show
 el('game').classList.toggle('firPortrait',show)
 el('firBack').hidden=!show
}
el('firBack').onclick=()=>setFir(false)
let fishMarketNext=0
let skewer:{portable?:boolean,bite:Snack,start:number,seat:number,yaw:number}|undefined
const bbq=barbecueMenu(notice,kind=>{
 reset()
 skewer={bite:{kind,age:0},start:clock.elapsedTime,seat:active,yaw:players[active].root.rotation.y}
},{held:()=>angler.heldFish(),consume:name=>angler.consumeFish(name)})
function picnic(){reset();rides.dismount();bbq.open()}
const mounts=players.map(actor=>mount(actor))
players[0].root.position.set(-.86,0,1.6)
players[1].root.position.set(.86,0,1.6)
const companions=petTeams(scene,profile,()=>siruOwner(worldId,live?role:seatRole(active)))
const {teams}=companions
const footprints=players.map(actor=>contactShade(actor.root,1.65))
for(const team of teams)for(const pet of team.pets)contactShade(pet.root,1.16)()
let active:0|1=0, wave=0,zoom=1
const farmVisibility=personalFarmVisibility(profile),live=account?.live??((role===0||role===1||guest)&&document.body.dataset.channel?connect(role,document.body.dataset.channel,()=>profile?.locked()?null:profile?.revision()??0,privateChannel,guestChannel,worldPilot?realtimeToken?{token,realtimeToken}:{token,realtimeToken:'',open:true}:undefined,true,()=>profile?.ready()?profile.state.homeTank??[]:undefined,farmVisibility.publish):null)
const localDraft=!account&&!live&&!profile&&!token&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('localContent')==='1'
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
const riding=():boolean=>!!newTown.ready()?.ride.riding(),choices=avatarChoices(),hairs=haircuts(choices.get)
const picker=avatarPicker(()=>choices.get(active)??'default',key=>{
 const saved=choices.choose(active,key)
 applyAvatar(players[active].root,hairs.look(active))
 notice(saved?'새 모습으로 산책하자!':'이번 산책에만 적용했어.')
},reset,()=>active,hairs.look)
const freedom=petFreedom(companions,!!live,active),school=yardVisitors(companions,!!live,active,reset,freedom)
const clock=new T.Clock(),flume=waterparkRide()
const movement=movementInput(el('pad'),el('knob'),window)
function reset(){movement.reset()}
const jumps=[-Infinity,-Infinity]
function leap(){
 const now=clock.elapsedTime
 if(!sky.aloft(active)&&tour.trip.where()==='moon'&&!tour.trip.busy()&&!tour.visible()&&now-jumps[active]!>=airtime)jumps[active]=now
}
el('leap').onclick=leap
const visitors=live?onlineVisitors(scene,players,role,account?.capacity):null,extraFollowers=additionalCompanions(scene,role,worldId,visitors,()=>freedom.sorted(active).home.includes('siru'))
const chat=islandChat(visitors?.ordered??players,()=>live?role:active,live,reset)
function specialMenu(){return content?.opened()||fares.open()||abroad.open()||boats.open()||flume.busy()||gearShop.inside()||extras.open()||street.opened()||kiosk.open()||convoy.open()||fair.open()||city.open()||picker.opened()||mailbox.open()||school.opened()||studio.quest.open()||bbq.opened()||tailor.open()||belt.open()||!!newTown.ready()?.open()||!!barrels.ready()?.open()||!!document.getElementById('pondTrapPilot')?.hasAttribute('open')}
window.onkeydown=islandKeyboard(()=>({
 quality,firPortrait,setFir,riding,chat,movement,gearShop,room,jobs,specialMenu,residents,roster,post,away,localMap,calendar,
 guide,studio,rides,pair,fun,walks,tour,hammer,games,angler:sky.aloft(active)?sky.noCast(angler):angler,shortcut,convoy,clock,belt,el,orbit,players,active,notice,action,leap,greet,swap
}))
window.onkeyup=e=>movement.release(e.code)
function greet(){wave=clock.elapsedTime+1.65;players[active].root.rotation.y=0}
function swap(){
 if(riding()||live||tour.trip.solo()>=0)return
 active=active===0?1:0
 el('switch').textContent=(active?'박꾸익':'윤꾸익')+'  ⇄'
 notice(active?'박꾸익의 산책':'윤꾸익의 산책')
 greet()
}
const walkLens=new T.PerspectiveCamera(43,1,.1,360)
const resize=viewControls(camera,walkLens,renderer,quality,el,swap,greet,value=>{zoom=value})
const target=new T.Vector3(0,0,.18)
const weather=outdoorWeather(scene)
const neighbors=community(home,'home',0)
const residents=newResidents(scene,profile,(x,z,arrive)=>walk(x,z,()=>{
 players[active].root.rotation.y=Math.PI
 arrive()
}), (i,name)=>jobs.letter(i,name),reset,i=>tailor.wearing(i),hairs.look,(id,event)=>jobs.meet(id,event),worldId,()=>live?role:seatRole(active));enrolMembers(residents)
el('residents').onclick=()=>{reset();residents.show()}
const animateHome=life(home,'home',0,()=>studio.visibleForage())
const pool=fishingPool(home,'home')!
const homeBanner=pier(home,'home',0)
home.scale.set(span,rise,span)
const {room,aquariums}=houseAquariums(scene,{localTank:()=>angler.personalTank,reset,active:()=>active,inventory:()=>studio.state(),save:()=>studio.save(),locked:()=>!!profile?.locked(),profile,role:()=>live?role:seatRole(active),live,actor:()=>players[active].root,notice,free:()=>tour.trip.where()==='home'&&!tour.trip.busy()&&!tour.visible()&&!fair.open()&&!city.open()&&!gearShop.inside()&&!residents.cottage.inside()&&!walks.busy()&&!studio.working()&&!angler.busy()})
const company=roommates(),indoorHud=el('game')
let action:InteractionAction|undefined
el('use').onclick=()=>{if(gearShop.inside())gearShop.use();else if(room.inside())room.use();else action?.run()}
function toDock(arrive:()=>void,alone:boolean){if(sky.aloft(active))rides.dismount();walks.dock(arrive,alone)}
const fares=fareWindow({state:()=>studio.state(),save:()=>studio.save(),locked:()=>!!profile?.locked(),reset,notice}),abroad=farIslands(reset,notice,{role:()=>live?role:active,tool:()=>tools[active]!,avatar:()=>hairs.look(active),wearing:()=>tailor.wearing(active),hat:()=>tailor.hat(active),pets:()=>tripPets()},{home:()=>studio.state(),save:()=>studio.save(),locked:()=>!!profile?.locked(),now:islandNow,seat:()=>active,closet:{read:i=>tailor.read(i),apply:(i,n)=>tailor.apply(i,n)},hair:{look:()=>hairs.look(active),cut:next=>hairs.cut(active,next)},pets:{friends:()=>companions.friends(active),wear:(id,n)=>companions.wear(active,id,n)}})
const tour=atlas(scene,home,camera,()=>{reset();resize()},players.map(p=>p.root),target,toDock,()=>active,live?(i,v)=>pair?.ask(i,v):undefined,guest?role>>1:0,fares)
function walk(x:number,z:number,arrive:()=>void){if(sky.aloft(active))rides.dismount();walks.walk(x,z,arrive)}
const garden=profile&&token?sharedGarden(profile,token,isFourWorld(worldId),notice):null;const resources=resourcePreview?sharedResources(profile,token):null
const studio=workshop({forest:tour.forest,profile,garden,resources,home,woods,wire:live,localTransport:localDraft,
 people:()=>players.filter(p=>p.root.visible).map(p=>p.root.position),active:()=>active,player:()=>players[active].root,timedUpgrade:i=>content?.requestHouse(i),upgradeRemaining:i=>content?.houseRemaining(i),
 region:tour.trip.where,variant:tour.trip.seed,onHome:()=>tour.trip.where()==='home',reset,notice,walk,enter:(id,level)=>room.enter(players[active].root,id,level),now:()=>clock.elapsedTime,freeBlocked:(x,z)=>scenery(x,z)||tour.trip.where()==='home'&&(!!lots.ready()?.reserved(x,z)||jettyReserved(x,z)),tilled:tour.tilled,lens:()=>zoom===1?walkLens:camera,freeVisible:()=>!tour.visible()&&!tour.trip.busy()&&!room.inside()&&!fair.open()&&!city.open()})
const petHome=laterRoom(()=>import('./render/pet-home/index.ts').then(m=>m.petLife({home,world:worldId,live,active:()=>active,companions,freedom,packet:seat=>({...companions.packet(seat),...school.packet(seat)}),ground:(x,z)=>walkingGround('home',0,x,z),taken:(x,z)=>ownHome(x,z)||!!lots.ready()?.reserved(x,z)||jettyReserved(x,z)||studio.yard.blocked(x,z),placed:role=>studio.yard.petHouse(role),people:()=>visitors?.ordered??players,me:()=>players[active].root,beds:(x,z)=>!!studio.state().freePlots?.some(q=>q.region==='home'&&(p=>Math.hypot(p.x-x,p.z-z)<1)(toWorld(q.x,q.z))),reset,notice})),()=>{})
const lots:ReturnType<typeof laterRoom<ReturnType<typeof homeGarages>>>=laterRoom(()=>import('./render/homes/home-garage.ts').then(m=>m.homeGarages({home,names:worldNames,me:()=>mailRole(),live:!!live,state:studio.state,friends:()=>live?.others()??[],ground:(x,z)=>walkingGround('home',0,x,z),taken:(x,z)=>ownHome(x,z)||!!petHome.ready()?.blocked(x,z)||studio.yard.covers(x,z)||jettyReserved(x,z),ready:()=>!!petHome.ready()||petHome.lost(),riding:i=>rides.current(i as 0|1),last:rides.latest,walk,garage:()=>rides.show(undefined,true),wardrobe:()=>tailor.show(true)})),()=>{})
const builtSites=(x:number,z:number)=>fishingStoreBlocked(x,z)||fishMarketBlocked(x,z)||stationBlocked(x,z)||streetBlocked(x,z)||barbecueBlocked(x,z)||tailorBlocked(x,z)||townBlocked(x,z)||garageBlocked(x,z)||nurseryBlocked(x,z)||mailboxBlocked(x,z,!!live)||busBlocked(x,z)
const ownHome=(x:number,z:number)=>!!content?.blocked(x,z)||studio.blocked(x,z)||residents.blocked(x,z)||stageBlocked(x,z)||builtSites(x,z),fixedHome=(x:number,z:number)=>ownHome(x,z)||!!petHome.ready()?.blocked(x,z)||!!lots.ready()?.blocked(x,z),homeBlocked=(x:number,z:number)=>fixedHome(x,z)||studio.yard.blocked(x,z)
studio.yard.link({free:outdoors,obstacles:(x,z)=>fixedHome(x,z)||!!lots.ready()?.reserved(x,z)||jettyReserved(x,z),live,petSpot:role=>petHome.ready()?.spot(role)})
function scenery(x:number,z:number){
 const id=tour.trip.where(),seed=tour.trip.seed(),home=id==='home',key=id+'/'+seed
 if(villageKey!==key){villageKey=key;homes=addresses(id,seed)}
 return (home?homeBlocked(x,z):away.blocked(x,z)||tour.forest.blocked(x,z))||lookoutBlocked(id,seed,x,z)||homes.some(h=>Math.abs(h.x-x)<(home?2.04:1.67)&&Math.abs(h.z-1.45-z)<(home?1.86:1.42))
}
let gearShop:WalkInShops
function enterShop(key:Parameters<WalkInShops['enter']>[0]){reset();rides.dismount();fun.clear();gearShop.enter(key,players[active].root)}
const sky=dragonSky({players,where:()=>tour.trip.where(),seed:()=>tour.trip.seed(),blocked:scenery,notice})
const rides=garage({land:sky.land,drop:sky.drop,leave:()=>gearShop.exit(),state:studio.state,save:studio.save,saveVariant:studio.saveTransport,active:()=>active,locked:()=>!!profile?.locked(),notice,reset,
 canMount:kind=>{
  const {x,z}=players[active].root.position
  return !(tour.trip.where()==='home'&&waterparkReserved(x,z))&&(kind==='dragon'&&sky.fits(active)||clearance(tour.trip.where(),tour.trip.seed(),x,z,kind,scenery))&&!walks.busy()&&!studio.working()&&!angler.busy()
 }})
const convoy=carpool({actors:visitors?.ordered??players,role:()=>live?role:active,get:live?.get,
 vehicle:i=>rides.current(i%2),reset,notice,blocked:scenery})
const walks=autoWalk(players.map(p=>p.root),()=>active,reset,notice,tour.trip.where,tour.trip.seed,homeBlocked,!!live,guest?role>>1:0,scenery)
const jobs=errands(scene,studio,notice,()=>active,reset,profile,tour.trip.where,account?.hunt??(huntPreview?sharedHunt(profile,token,notice):undefined))
onHarvest(jobs.harvest)
const pathLamp=streetLamp(home)
const street=highStreet(home,{chapters:jobs.chapters,stock:studio.state,save:studio.save,meet:jobs.meet,locked:()=>!!profile?.locked(),
 reset:()=>{reset();rides.dismount();fun.clear()},decorate:()=>{gearShop.exit();studio.decor.show()},enter:enterShop,
 snack:kind=>{if(!gearShop.eat(kind))skewer={bite:{kind,age:0},start:clock.elapsedTime,seat:active,yaw:players[active].root.rotation.y,portable:true}}
})
const tools:Tool[]=['','']
const safeAt:SafeGround=(zone,seed,x,z)=>zone==='home'?!homeBlocked(x,z):standsFree(zone,seed,x,z)
if(profile){
 tools[active]=availableTool(profile.state.tool,studio.state())
 const spot=clearForge(clearLandmark(startSpot(profile.state.spot,active,guest,role)))
 const near=nearestSafe(spot,safeAt)
 if(near){if(spot.zone!=='home')await tour.ready;tour.resume({...spot,...near})}
}else{
 try{for(const i of [0,1])tools[i]=availableTool(islandStorage.getItem('kkuik.tool.'+i),studio.state())}catch{}
}
const tailor=tailorMenu(profile,()=>active,studio.state(),studio.save,notice,hairs.look)
const extras=furnitureExtras({stock:studio.state,save:studio.save,locked:()=>!!profile?.locked(),
 dress:()=>tailor.show(true),notice:room.notice,taste:room.taste})
room.setExtras(extras)
room.setCloset(()=>tailor.show(true))
let petDashHolding=()=>false
function hold(tool:Tool){
  if(tool&&petDashHolding()){notice('펫을 안고 있어요. 잡히기 전에는 도구를 들 수 없어요.');return}
  tools[active]=tool
  if(profile){profile.state.tool=tool;profile.change()}
  else try{islandStorage.setItem('kkuik.tool.'+active,tool)}catch{}
}
const swapRare:EquipRare=(type,id)=>{
 if(petDashHolding()){notice('펫을 안고 있어요. 도구를 들 수 없어요.');return}
 if(profile?.locked()){notice('저장 상태를 확인해 줘.');return}
 if(!selectRare(studio.state(),type,id))return
 hold(type)
 studio.save()
}
const belt=handTools(studio.state(),()=>tools[active]!,hold,()=>{
 if(tour.trip.where()==='home')studio.show(3)
 else notice('본섬으로 돌아가서 마일 상점에 들러 줘.')
},reset,swapRare,studio.relicRank)
const kiosk=provisions({localLava:()=>localDraft,home:studio.state,locked:()=>!!profile?.locked(),save:studio.save,reset,
 canEat:()=>!room.inside()&&!fair.open()&&!city.open()&&!vehicleBusy()&&!tour.trip.busy()&&!tour.visible()&&!walks.busy()&&!studio.working()&&!skewer&&!angler.busy()&&!fun.packet(clock.elapsedTime).action,
 eat:kind=>{
  reset()
  if(gearShop.eat(kind))return
  skewer={bite:{kind,age:0},start:clock.elapsedTime,seat:active,yaw:players[active].root.rotation.y,portable:true}
 }
})
const boats=watercraftRide({leave:()=>gearShop.exit(),state:studio.state,save:studio.save,saveVariant:studio.saveTransport,locked:()=>!!profile?.locked(),reset,notice,
 canLaunch:()=>gearShop.shop()==='boats'||tour.trip.where()==='home'&&!flume.busy()&&!gearShop.inside()&&!room.inside()&&!fair.open()&&!city.open()&&!tour.trip.busy()&&!tour.visible()&&!walks.busy()&&!angler.busy()&&!studio.working()&&nearBoatClubDoor(players[active].root.position.x,players[active].root.position.z),
 role:()=>live?role:seatRole(active),goHome:()=>{const [a,b]=mooringWay(mailRole()),there=()=>notice('내 선착장이야. 여기서 바로 배를 탈 수 있어!');if(a)walk(a.x,a.z,b?()=>walk(b.x,b.z,there):there)}})
function vehicleBusy(){return !!rides.current()||convoy.riding()}
function equip(host:HTMLElement){
 equipmentPanel(host,()=>{
  kiosk.attach(host)
  equipMenu(host,studio.state(),tools[active]!,hold,false,swapRare,studio.relicRank)
  picker.button(host);rides.button(host);studio.yardButton(host)
 },()=>jobs.openBook())
}
const captureSpot=resumeCapture({profile,riding:()=>riding()||sky.aloft(active),safe:safeAt,blocked:()=>flume.busy()||gearShop.inside()||room.inside()||tour.trip.busy()||tour.visible()||fair.open()||city.open()||walks.busy()||angler.casting(),player:()=>players[active].root,zone:tour.trip.where,seed:tour.trip.seed})
const islandSeconds=islandClock()
let worldTime=0
const tricks=petSkills(companions,()=>active,school.staying,notice,()=>clock.elapsedTime)
const orders=laterRoom(()=>import('./render/pet-commands/index.ts').then(m=>m.petOrders({scene,lens:walkLens,actors:visitors?.ordered??players,role:()=>live?role:active,live,companions,followers:extraFollowers,staying:school.staying,dash:games.packet,hidden:r=>games.hidden(r),now:islandNow,notice})),()=>{})
const mirror=petMirror(companions,()=>active,tricks.button)
const angler=fishing(scene,{profile,equip,mirror,worldTime:()=>worldTime,active:()=>active,players:players.map(p=>p.root),region:tour.trip.where,
 seed:tour.trip.seed,reset,notice,now:()=>clock.elapsedTime,walk,restock:()=>kiosk.show(),aquarium:{inside:()=>gearShop.shop()==='aquarium',enter:()=>newTown.use(()=>enterShop('aquarium'))},bait:()=>studio.spend('cast'),inventory:studio.inventory,saveInventory:studio.save,findPlant:studio.findPlant,holdNet:tool=>{if(tools[active]!==tool)hold(tool)},recordCatch:studio.recordCatch,localLava:()=>localDraft,localTank:localDraft,specialty:()=>content?.specialty()})
const boxes=houseMailboxes(home,!!live)
let deposited:number|undefined
const mailRole=()=>live?role:active
const village=live?villagePost(token):null,post=postOffice(guest||worldPilot?null:postStore(profile,()=>active,token),mailRole,reset,owner=>{deposited=owner},village)
const newTown=laterRoom(()=>import('./render/plaza/new-town.ts').then(m=>m.newTown({crowd:{live,me:()=>live?role:active,actors:()=>visitors?.ordered??players},photos:()=>photos.ready(),specialtyPick:()=>nativeEquippedSpecialty(active,'pickaxe',localDraft),home,scene,folk:residents.walkers,warm:o=>renderer.compile(o,camera,scene),family:{pets:()=>companions.friends(active),wear:(id,n)=>companions.wear(active,id,n),current:id=>companions.current(active,id),refresh:companions.refresh},state:studio.state,save:studio.save,locked:()=>!!profile?.locked(),now:islandNow,notice,say:text=>gearShop.say(text),eat:kind=>gearShop.eat(kind),tank:angler.tank,get garden(){return content?{owner:content.gardenOwner,inventory:content.gardenInventory,stock:content.gardenInteriorStock,donate:content.gardenDonate,water:content.gardenWater,withdraw:content.gardenWithdraw}:undefined},place:()=>players[active].root.position,blocked:scenery,boatLook:boats.look,wire:live,rooms:()=>gearShop,mail:{me:mailRole,names:worldNames,friends:()=>live?.others()??[],open:live?box=>post?.show(box):undefined}})),notice)
const presents=presentHunt({gifts,profile,home:studio.state,save:studio.save,ask:command=>askPresents(live&&profile?token:'',command),score:el('score'),greet,notice})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)presents.wake()})
const barrels=giftBarrels({scene:home,token,live:!!live,profile,seat:mailRole,names:worldNames,studio,angler,reset,notice});companions.rail({rack:()=>studio.state().petRack,wear:(id,n)=>!profile?.locked()&&wearPetClothes(studio.state(),id,n)&&(studio.save(),true)})
gearShop=walkInShops(scene,reset,{
 exchange:item=>newTown.ready()?.desk.exchange(item),pets:item=>newTown.ready()?.desk.pets(item),
 harbour:item=>harbourDesk(item),mineshop:item=>newTown.ready()?.desk.mineshop(item),hammers:item=>newTown.ready()?.desk.hammers(item),mine:item=>newTown.ready()?.desk.mine(item),aquarium:item=>newTown.ready()?.desk.aquarium(item),garden:item=>newTown.ready()?.desk.garden(item),insectarium:item=>newTown.ready()?.desk.insectarium(item),sauna:item=>newTown.ready()?.desk.sauna(item),studio:item=>newTown.ready()?.desk.studio(item),greenhouse:()=>newTown.ready()?.desk.greenhouse(),bughouse:()=>newTown.ready()?.desk.bughouse(),
 fishing:kiosk.showFishing,supplies:kiosk.show,market:angler.openMarket,flowers:()=>studio.markets.show('flowers'),boats:boats.show,
 cafe:item=>item==='tea'||item==='cookie'?street.serve(item):street.open(0),
 furniture:item=>street.open(1,Number(item)||0),
 tailor:item=>tailor.show(false,Number(item)||undefined),
 garage:item=>rides.show(isVehicle(item)?item:undefined)
},{fish:angler.heldFish},key=>newTown.ready()?.scene(key))
const mailbox=mailWalk({post,active:mailRole,full:!!live,walk,position:()=>players[active].root.position,notice,
 reset:()=>{reset();rides.dismount()},canGo:()=>tour.trip.where()==='home'&&!tour.visible()&&!tour.trip.busy()&&!room.inside()&&!walks.busy()&&!angler.busy()&&!studio.working()})
el('openPost').onclick=mailbox.show
const away=retreats(retreatStore(profile,()=>active,studio),()=>active,()=>tools[active]!,{scene,hold,wearing:()=>tailor.wearing(active),avatar:()=>hairs.look(active),tend:studio.tendVilla,player:()=>players[active].root,reset:()=>{reset();convoy.stop();rides.dismount()},notice})
const calendar=lifeCalendar({home:studio.state,now:islandNow,canWish:()=>tour.trip.where()==='home'&&!room.inside()&&!tour.trip.busy()&&!city.open()&&!fair.open(),locked:()=>!!profile?.locked(),save:studio.save,notice})
const localMap=isleMap({depart:tour.go,hidden:r=>games.hiding(r),calendar:calendar.open,players,walk,viewFir:()=>setFir(true),active:()=>active,region:tour.trip.where,seed:tour.trip.seed,peer:live?.partner,role:live?role:undefined,others:live?.others,reset})
const guide=harborGuide(scene,{walk,busy:walks.busy,path:walks.path,reset,notice,travel:()=>el('openAtlas').click()})
el('openIsleMap').onclick=()=>localMap.show();homeButton({press:()=>el('openAtlas').click(),stop:()=>{if(walks.busy())walks.cancel()},notice,held:()=>angler.busy()?'낚싯대를 거둔 다음 눌러 줘.':studio.working()?'하던 일을 마친 다음 눌러 줘.':''})
el('portGuide').onclick=()=>guide.find()
el('quests').onclick=async()=>{
 reset();await studio.quest.show()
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
const tables=fairTables(live?role:null,token,{state:studio.state,save:studio.save,locked:()=>!!profile?.locked()},notice)
const tripPets=()=>travelPetVisitors({role:seatRole(active),...companions.packet(active),...school.packet(active)},worldId)
const fair=parkVisit({petVisitors:tripPets,online:!!live,now:islandNow,openBoard:tables.open,inventory:studio.state,save:studio.save,locked:()=>!!profile?.locked(),openBait:()=>kiosk.show(),seat:()=>active,avatar:()=>hairs.look(active),wearing:()=>tailor.wearing(active),hat:()=>tailor.hat(active),reset,
 begin:()=>{rides.dismount();guide.hide();skewer=undefined;fun.clear()},leave:()=>abroad.fromPark()},chat.parkToggle,notice)
const city=cityVisit({hair:{look:()=>hairs.look(active),seat:()=>active,cut:next=>hairs.cut(active,next)},sellReturn:go=>fares.offer('city','home',()=>{fares.collect('city','home');go()}),petVisitors:tripPets,role:()=>live?role:active,avatar:()=>hairs.look(active),wearing:()=>tailor.wearing(active),hat:()=>tailor.hat(active),online:!!live,openChat:()=>chat.parkToggle.click(),reset,
 leave:()=>notice('언덕항구에 도착했어!')},notice)
const {rideCityDirect,enterHarbour,harbourDesk,goToPark}=stationActions({city,notice,walk,baseReady:()=>tour.trip.where()==='home'&&!tour.visible()&&!tour.trip.busy()&&!abroad.away()&&!fair.open()&&!city.open()&&!walks.busy()&&!studio.working()&&!angler.busy()&&!room.inside(),
 extrasReady:()=>!flume.busy()&&!gearShop.inside(),position:()=>players[active].root.position,reset,
 offerCity:go=>fares.offer('home','city',go),chooseLine:abroad.offer,sail:before=>newTown.ready()?.sail(before),approach:then=>newTown.use(town=>town.approach(then)),openHall:()=>enterShop('harbour'),leaveHall:()=>gearShop.exit(),through:run=>curtain.through(run),collectCity:()=>{fares.collect('home','city')},
 departPark:(ready,leave)=>abroad.toPark(fair,ready,leave),
 prepare:()=>{rides.dismount();convoy.stop();guide.hide();skewer=undefined;fun.clear();captureSpot()}})
// The map, the legend, the play menu and a friend's name all lead to the same train.
const takeTrain=()=>{if(tour.chart.opened())el('fold').click();if(tour.visible())el('back').click();goToPark()}
tour.chart.addPark(takeTrain)
const fun=playMenu(players,()=>active,()=>clock.elapsedTime,
 ()=>!sky.aloft(active)&&!walks.busy()&&!angler.busy()&&!studio.open()&&!studio.working()&&!tour.visible()&&!tour.trip.busy()&&!tour.chart.opened()&&!room.inside()&&!rides.open()&&!studio.decor.open(),reset,notice,!!live,()=>tour.trip.where()==='home',walks.stage,()=>walk(barbecueSpot.x,barbecueSpot.z,picnic),takeTrain,i=>{const {door}=shops[i];walk(door.x,door.z,()=>enterShop(shops[i].id))},()=>photos.use(p=>p.set()))
const hammer=hammerControls({hidden:r=>games.hidden(r),players,fun,active:()=>active,now:()=>clock.elapsedTime,button:el('toyHammer'),notice,kind:()=>heldHammer(studio.state()),
 get:live?.get,zone:tour.trip.where,seed:tour.trip.seed,riding:rides.current,
 blocked:()=>convoy.riding()||!!skewer||jobs.attack(clock.elapsedTime)>=0||specialMenu()||residents.cottage.inside()||!!document.querySelector('dialog[open]')})
const games=islandGames({actors:visitors?.ordered??players,companions,extraFollowers,school,fun,active:()=>seatRole(active),
 get:live?.get,notice,stow:()=>hold(''),tool:i=>tools[i],busy:i=>i===active&&(!!skewer||angler.busy()||studio.working()),
 riding:i=>!!rides.current(i)||i===active&&(convoy.riding()||riding()||tubes.afloat(active))})
petDashHolding=games.carrying
const pair=live?together(live.partner,
 ()=>!fair.open()&&!city.open()&&tour.trip.where()==='home'&&!tour.trip.busy()&&!room.inside()&&!walks.busy()&&!angler.busy()&&!studio.open()&&!studio.working()&&!fun.open()&&!document.querySelector('dialog[open]:not(#chart,#together,#chatPanel)'),
 tour.pairDock,walks.busy,walks.cancel,tour.pairSail,reset,role,live.others,0,fares.party,tripChat(chat)):null
const canFollowPeer=(peer:Pose)=>peer.game?.kind!=='hide'&&!city.open()&&!fair.open()&&!walks.busy()&&!tour.trip.busy()&&!tour.visible()&&!room.inside()&&!angler.busy()&&!studio.working()&&canFollowDestination(peer,tour.trip.where()==='home')
const roster=live?crew(live,role,hostToken,reset,peer=>{
 if(!canFollowPeer(peer))return
 const destination=travelDestination(peer)
 if(destination==='city'){
  if(!canBoardCity()){notice(stationClosedMessage);return}
  walk(stationDoor.x,stationDoor.z,rideCityDirect)
  return
 }
 if(destination==='park'){takeTrain();return}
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
 const picked=pickPortrait(players,el('view').getBoundingClientRect(),zoom===1?walkLens:camera,e)
 if(picked<0||games.hidden(seatRole(picked)))return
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
let previous=0
let villageKey=''
let homes:readonly {x:number,z:number}[]=[]
const label=el('encounter')
const orbit=walkCamera(el('view'),()=>!tour.visible()&&!tour.trip.busy()&&!fair.open()&&!city.open()&&!room.inside()&&!residents.cottage.inside()&&!firPortrait&&!document.querySelector('dialog[open]'))
const scratchA=new T.Vector3()
const frameCamera=islandCamera({scene,camera,walkLens,target,orbit,stage,daycare,school,fir});const photos=laterRoom(()=>import('./app/photos/index.ts').then(m=>m.islandPhotos({token,scope:worldId+'/'+mailRole(),seat:mailRole,names:worldNames,notice,scene,renderer,drawWorld,view:el('view'),hud:el('game'),player:()=>players[active].root,place:()=>({id:tour.trip.where(),seed:tour.trip.seed()}),ground:photoGround,free:outdoors,reset,pose:fun.toggle,wave:greet,room:room.room,ownRoom:()=>room.inside()&&room.visitor()===undefined&&!room.editing(),frameWall:room.photoWall})),notice)
function photoGround(x:number,z:number){return scenery(x,z)||tour.trip.where()==='home'&&waterparkSwimming(x,z)?null:walkingGround(tour.trip.where(),tour.trip.seed(),x,z)}
function outdoors():boolean{return !tour.trip.busy()&&!tour.visible()&&!city.open()&&!fair.open()&&!riding()&&!gearShop.inside()&&!room.inside()&&!residents.cottage.inside()&&!abroad.away()&&!firPortrait&&!localMap.opened()&&!studio.open()&&!studio.yard.open()&&!studio.decor.open()&&!studio.working()&&!angler.busy()&&!rides.open()&&!walks.busy()&&!document.querySelector('dialog[open]')}
const castBtn=el('fish') as HTMLButtonElement,residentsBtn=el('residents'),leapBtn=el('leap'),gameEl=el('game'),noteEl=el('note')
const portraitBodies=players.map(a=>a.root.getObjectByName('portrait-body')!)
let slowDraw=false
const drawTravelFrame=travelFrame({renderer,role,players,city,fair,live,choices,hairs,tailor,companions,school,roster,convoy,tables,angler,chat,movement,farAway:abroad.away,farRide:abroad.frame})
const drawInteriorFrame=interiorFrame({renderer,role,players,live,choices,hairs,tailor,companions,school,profile,studio,company,indoorHud,residents,gearShop,room,street,tools,chat,movement,newTown,gallery:angler.gallery})
const tubes=tubePets(notice),clubRun=dkrcRun(),pondTrap=pondTrapEntry({home,local:!profile&&!live,seat:()=>active,purse:studio.state,book:angler.book,savePurse:studio.save,saveBook:angler.saveBook,notice,reset})
const resolveActions=nearbyActions({swing:jobs.swing,tubes,aquariums,studio,angler,away,school,walks,rides,daycare,fun,flume,mailbox,street,reset,walk,enterShop,enterHarbour,harbourDesk,picnic,greet,now:()=>clock.elapsedTime,vehicleBusy,setFir,quick,use:el('use'),newTown,gifts:barrels,petHome,lots})
const movePlayers=playerMotion({players,walks,rides,convoy,flume,angler,studio,fun,hammer,residents,mounts,footprints,portraitBodies,jumps,tools,visitors,scenery,bridgeFloor:(region,x,z)=>region==="home"?content?.bridgeFloor(x,z)??null:null,live:!!live,role,newTown,sky})
const observePeer=peerObservation({school,companions,studio,guest,live:!!live,badge}),partnerMotion=peerMotion()
function drawFrame(){
 const dialogOpen=!!document.querySelector('dialog[open]'),visitingFar=abroad.away()
 quality.frame(performance.now(),!document.hidden&&!dialogOpen&&!visitingFar&&!localMap.opened()&&!tour.trip.busy())
 const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime
 const elapsed=t-previous;previous=t
 const wallTime=islandNow()
 const sharedSeconds=islandSeconds(t,wallTime)
 games.tick(wallTime,!visitingFar&&tour.trip.where()==='home'&&!tour.trip.busy()&&!tour.visible()&&!city.open()&&!fair.open()&&!gearShop.inside()&&!room.inside()&&!residents.cottage.inside())
 // Bound shader uniforms for float precision, keeping every island in sync.
 worldTime=sharedSeconds%weatherClock
 localMap.tick(visitingFar||city.open()||fair.open()||gearShop.inside()||room.inside()||residents.cottage.inside()||tour.trip.busy()||tour.visible()||firPortrait||studio.working()||dialogOpen)
 portable.tick()
 if(drawTravelFrame(active,dt,t,elapsed,sharedSeconds)){clubRun.clear();return}
 const me=players[active].root
 const peer=live?.partner()
 belt.refresh()
 players.forEach((actor,i)=>{
  applyAvatar(actor.root,live&&i!==active?lookOf(peer):hairs.look(i))
  dressPlayer(actor.root,live&&i!==active?peer?.wearing:tailor.wearing(i),live&&i!==active?peer?.hat:tailor.hat(i))
  if(localDraft){const r=tour.trip.where(),age=weatherAge(r,worldTime),active=age>=0&&age<15,weather=r==='ice'&&active?'snow':r==='sky'&&active?'wind':r==='lava'&&active?'heat':rainStrength(r,worldTime)>0||islandSky().rain>0?'rain':'clear';syncNativeWearable(actor.root,i,t,true,r,weather,(new Date(wallTime).getUTCHours()+9)%24)}
 })
 const pilotPeers=(farmVisibility.enabled||huntPreview?live?.others():undefined)?.filter(other=>samePlace(other,tour.trip.where(),tour.trip.seed()))
 if(farmVisibility.enabled)farmVisibility.observe(live?.farmHints()??[]);const {sampled,sampleAge,here,remoteAge,peerAction}=observePeer(peer,t,farmVisibility.enabled&&!!pilotPeers?.some(other=>farmAction(other.action)),pilotPeers);if(live&&garden)garden.tick(live.bedsHint(),tour.trip.where()==='home'&&!!pilotPeers?.length&&onFarm(me.position.x,me.position.z,6))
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
 if(drawInteriorFrame(active,t,dt,elapsed)){clubRun.clear();return}
 jobs.lights(home.visible&&!tour.visible()&&!tour.trip.busy(),t,me.position)
 const walked=walks.step(elapsed)
 if(home.visible){water(worldTime);gust(worldTime);animateHome(worldTime,tour.visible()||tour.trip.busy()?undefined:me.position);homeBanner(worldTime);pool(worldTime);stage.tick(worldTime);park.tick(t,bbq.phase(),bbq.grill());daycare.tick(t,me.position)
  if(deposited!==undefined&&!post?.open()){boxes?.deliver(deposited,t);deposited=undefined}
  boxes?.tick(t)
  pathLamp(wallTime,me.position)
  crewShops.tick(t,me.position);newTown.ready()?.tick(t,me.position,players[active],sharedSeconds);barrels.ready()?.tick(t,me.position)
  street.tick(t,Math.hypot(me.position.x-shops[0].x,me.position.z-shops[0].z)<16)
  showroom.tick(t,me.position,studio.state(),rides.current(),rides.preview());lots.ready()?.tick(t,me.position)
 }
 if(home.visible&&tour.visible())neighbors(sharedSeconds)
 const task=studio.tick(t)
 const sailing=tour.trip.tick(elapsed,t)
 light.update(tour.lightRegion(),studio.yard.open()?studio.yard.focus:studio.decor.open()?studio.decor.focus:me.position,
  sailing||tour.visible()||sky.aloft(active)||zoom!==1&&!studio.yard.open()&&!studio.decor.open(),elapsed,wallTime)
 footprints.forEach(shade=>shade(0,!sailing&&!tour.visible()))
 const id=tour.trip.where()
 const attack=jobs.attack(t),equipped=tools[active]!
 const strike=attack>=0&&isWeapon(equipped)?equipped:undefined
 const aloft=sky.aloft(active),effect=aloft?calmAir:jobs.sway(phenomenon(id,worldTime,me.position.x,me.position.z))
 if(!sailing&&!tour.visible())angler.tick(t)
 castBtn.disabled=aloft
 if(id==='home'&&t>=fishMarketNext){fishMarketNext=t+.5;fishMarket.tick(angler.heldFish())}
 if(sailing||tour.visible()||walks.busy()){
  for(const i of [0,1]){rides.dismount(i);mounts[i]!(undefined,t,0)}
 }
 if(task.action||playing.action||strike||angler.busy()||effect.fall||t-jumps[active]!<airtime||!aloft&&id==='home'&&waterparkReserved(me.position.x,me.position.z))rides.dismount()
 if(!live&&fun.dance(active,sharedSeconds))rides.dismount(1-active)
 const vehicle=rides.current()
 convoy.tick(t,id,tour.trip.seed(),!sailing&&!tour.visible()&&!walks.busy()&&!task.action&&!playing.action&&!strike&&!angler.busy()&&!effect.fall&&t-jumps[active]!>=airtime&&!skewer)
 const input=photos.ready()?.steer(movement.axes())??movement.axes()
 if(skewer&&(Math.hypot(input.x,input.z)>.1||skewer.seat!==active||sailing||tour.visible()||walks.busy()||
   angler.busy()||task.action||playing.action||strike||vehicle||residents.open()||bbq.opened()||!skewer.portable&&(id!=='home'||!nearBarbecue(me.position.x,me.position.z))))skewer=undefined
 const bite=skewer&&advanceSnack(skewer.bite,t-skewer.start)
 if(skewer&&bite)me.rotation.y=skewer.yaw+wrapHeading(viewYaw+.21-skewer.yaw)*tastingFocus(bite.age)
 else if(skewer){me.rotation.y=skewer.yaw;skewer=undefined}
 const residentAction=residents.tick(t,me.position,!sailing&&!tour.visible()&&id==='home',live?sharedSeconds:undefined,here,live?[role,...live.others().map(p=>p.role)]:undefined)
 residentsBtn.hidden=sailing||tour.visible()||id!=='home'
 const hits=hammer.tick()
 if(live){
  if(tour.visible()||sailing)visitors?.hide()
  else visitors?.draw(live.get,id,tour.trip.seed(),t,elapsed,sharedSeconds,hits,hammer.directions(),hammer.pressures(),angler.peer)
  const jump=t-jumps[active]!
  const fishing=!sailing&&!task.action?angler.packet():undefined
  live.update({role,rail:newTown.ready()?.aboard()||undefined,deck:newTown.ready()?.deck(),boat:id==='home'&&!sailing?newTown.ready()?.boat():undefined,tubes:id==='home'&&!sailing&&tubes.afloat(active)||undefined,dizzy:newTown.ready()?.ride.daze.on()||undefined,avatar:choices.get(active),hair:hairs.hair(active),wearing:tailor.wearing(active),hat:tailor.hat(active),snack:residents.snack()??bite,vehicle,fireUntil:profile?.state.home.fireUntil,decor:studio.decor.packet(),yard:profile?.state.yard,...companions.packet(active),...school.packet(active),visiting:id==='home'&&!sailing?residents.visiting():undefined,looks:id==='home'&&!sailing?residents.packet():undefined,garden:garden?.revision(),plot:task.plot,crop:typeof task.crop==='number'?task.crop:undefined,relic:sailing||fishing?undefined:chosenRare(studio.state(),tools[active]),gear:sailing||!fishing&&!isTackle(tools[active])?undefined:angler.gear(),tool:sailing?'':fishing?fishing.net?fishing.insect===undefined?'net':'bugnet':'rod':tools[active],trip:pair?.packet(),zone:sailing?'travel':id,seed:tour.trip.seed(),x:me.position.x,y:me.position.y,z:me.position.z,yaw:wrapHeading(me.rotation.y),wave:t<wave,
   jump:!sailing&&id==='moon'&&jump>=0&&jump<airtime?jump:undefined,fall:!sailing&&effect.fall,fight:sailing?undefined:jobs.fight(),fishing,
   carpool:convoy.packet(),game:games.packet(),...hammer.packet(!!(task.action||fishing||strike)),hammerTarget:task.action||fishing||strike?undefined:playing.hammerTarget,
   action:task.action||(fishing?'fish':strike??playing.action),age:task.action?Math.min(task.dt,workDuration(task.action)):attack>=0?attack:playing.age})
  const partner=players[active===0?1:0].root
  const shared=peer&&samePlace(peer,id,tour.trip.seed())
  if(!sailing&&!tour.visible()){
   const was=partner.visible
   partner.visible=!!shared
   if(peer&&shared){
    const motion=partnerMotion(peer,t,!was||farmAction(peerAction))
    partner.position.set(motion.x,motion.y,motion.z)
    partner.rotation.y=peerAction?peer.yaw:motion.yaw
    walked[1-active]=(peer.deck?.[3]??-1)>=0?partner.userData.stride??0:motion.step
   }
  }
  const status=!peer?(live.ready()?'오프라인':'연결 중…'):peer.zone==='room'?'집 안':peer.zone==='travel'?peer.city?'미래도시':peer.park?'놀이공원':'항해 중':
   shared?(isPlay(peerAction)?playNames[peerAction]+' 중':peerAction==='fish'?'낚시 중':workingLabels[peerAction]??(peer.wave?'손 흔드는 중 ♥':'함께 산책 중')):id==='home'?names[ids.indexOf(peer.zone)]+' 따라가기':'본섬으로 복귀'
  const line=account?worldNames[role]+' · '+(1+live.others().length)+' / '+account.capacity+'명':memberLine(role,live)??(worldPilot?worldNames[role]:guest?(active?'효선':'혜린'):(active?'윤꾸익':'박꾸익'))+' · '+status+(peer?' · 온라인':'')
  if(sampled||!badge.dataset.presence)badge.dataset.presence=peer?'online':'offline'
  if(badge.textContent!==line)badge.textContent=line
 }
 // Even on a software GPU, keep sending the live pose and farm revision behind menus.
 const decorCamera=studio.decor.draw(t)
 const yardCamera=studio.yard.draw(t)??decorCamera
 away.update(sailing||tour.visible()?'home':id,tour.trip.seed(),t,farmAction(task.action)?task.dt:Infinity)
 if(angler.screen(renderer,t)||away.draw(renderer,t))return
 if(software&&!sailing&&!tour.visible()&&(studio.open()||fun.open()||document.getElementById('fishBook')?.hasAttribute('open'))){
  chat.draw()
  return
 }
 angler.building.visible=!sailing&&!tour.visible()
 milkyWay(tour.moonVisible(),t)
 leapBtn.hidden=sailing||id!=='moon'
 teams.forEach((team,i)=>team.pets.forEach(pet=>pet.root.visible=players[i]!.root.visible&&!sailing&&!tour.visible()))
 if(sailing||tour.visible()){extraFollowers.clear();chat.draw();angler.peer(me)}
 if(sailing){clubRun.clear();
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
 if(tour.visible()){clubRun.clear();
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
 const message=aloft?'':near||(onTerrace?site.name:effect.message)
 label.style.bottom=onTerrace&&!near?'78%':''
 if(label.textContent!==message){label.textContent=message;label.hidden=!message}
 const nearby=jobs.tick(id,tour.trip.seed(),t,p,equipped,!!huntPreview&&!!pilotPeers?.some(other=>isWeapon(other.action)))
 const portAction=guide.tick(id,tour.trip.seed(),t,p)
 const unavailable=aloft||away.open()||convoy.riding()||rides.open()||studio.decor.open()||jobs.reading()||specialMenu()||roster?.open()||post?.open()||!!strike||guide.open()||localMap.opened()||calendar.isOpen()||residents.open()||walks.busy()||angler.busy()||studio.working()||studio.open()||tour.chart.opened()
 pondTrap.tick(id,t,home.visible);const running=clubRun.nearby(p,{seconds:live?sharedSeconds:t,visibleRunners:residents.runningCrew(),x:p.position.x,z:p.position.z,home:id==='home',solo:!live,legacyOnline:!!live,busy:!!(unavailable||dialogOpen||vehicle||riding()||task.action||playing.action||bite||effect.fall||t<wave||firPortrait||studio.yard.open()||bbq.opened()),emptyHand:!equipped});const interactions=resolveActions({id,p,active,t,x,z,equipped,unavailable:!!unavailable,striking:!!strike,sailing,tourVisible:tour.visible(),firPortrait,portAction,residentAction:running??pondTrap.nearby(id,p.position,!unavailable&&!dialogOpen&&!vehicle&&!riding()&&!task.action&&!playing.action)??photos.ready()?.nearby(p.position.x,p.position.z)??content?.nearby()??residentAction,nearby})
 shortcut=interactions.shortcut;action=interactions.action
 const {inYard,watching}=interactions
 const rooted=newTown.ready()?.ride.riding()||away.open()||convoy.riding()||rides.open()||studio.decor.open()||jobs.reading()||specialMenu()||roster?.open()||post?.open()||!!strike||guide.open()||localMap.opened()||calendar.isOpen()||studio.yard.open()||residents.open()||walks.busy()||effect.fall||tour.chart.opened()||angler.busy()||studio.working()||studio.open()
 const {key,partner,joy}=movePlayers({p,active,id,seed:tour.trip.seed(),solo:tour.trip.solo(),dt,elapsed,t,x,z,rooted:!!rooted,effect,vehicle,
  peer,nearbyPeer,walked,wave,peerAction,remoteAge,sampleAge,task,attack,strike,bite,sharedSeconds,hits})
 if(account&&(id==='home'||account.hunt&&id==='lava')){
  const a=account.input(rooted?0:x,rooted?0:z);p.position.set(a.x,a.y,a.z);p.rotation.y=a.yaw
 }
 clubRun.draw(p,t);const shot=residents.shot()
 const onStage=id==='home'&&fun.dance(active,sharedSeconds)?stage.shot(p.position):undefined
 const partnerOnStage=id==='home'&&fun.dance(1-active,sharedSeconds)&&stage.shot(partner.root.position)
 residents.performance(t,dt,!!(onStage||partnerOnStage)&&!shot,!!onStage&&!shot)
 const port=harbor(id,tour.trip.seed())
 const floor=(x:number,z:number)=>scenery(x,z)||id==='home'&&waterparkSwimming(x,z)?null:(id==='home'?content?.bridgeFloor(x,z):null)??walkingGround(id,tour.trip.seed(),x,z)
 movePetTeams(teams,players,{active,casting:angler.casting(),staying:tubes.carry(teams,players,{active,role,live:!!live,home:id==='home',peerAfloat:!!nearbyPeer?.tubes,seconds:sharedSeconds,t,dt},newTown.ready()?.ride.pets(teams,t,dt,school.staying)??school.staying),key,dt,elapsed,t,seconds:sharedSeconds,floor,port,shot:shot??onStage,dance:i=>fun.dance(i,sharedSeconds)})
 newTown.ready()?.trails(dt,teams.map((team,i)=>({trail:companions.trail(i as 0|1),pets:team.pets.map(pet=>pet.root)})))
 extraFollowers.walk(p,live?.others()??[],id,tour.trip.seed(),dt,t,floor,!!(newTown.ready()?.aboard()||newTown.ready()?.sailing()),tubes.afloat(active),sharedSeconds);school.tick(sharedSeconds,dt,id==='home'&&!tour.visible()&&!sailing);petHome.ready()?.tick(t,dt,sharedSeconds,id==='home'&&!tour.visible()&&!sailing,p.position,floor,duskLevel.value>.5);games.follow(floor,dt,t)
 tricks.tick(t,dt,p,floor,!vehicle&&!riding()&&!sailing&&!tour.visible()&&!shot&&!onStage,.56)
 orders.ready()?.tick(t,dt,floor,!vehicle&&!riding()&&!shot&&!onStage&&!tubes.afloat(active)&&!fun.dance(active,sharedSeconds),!!tricks.view(t))
 presents.tick();if(id==='home'&&!aloft)presents.walk(t,p.position)
 weather(p.position.x,p.position.z,!sailing&&!tour.visible()&&id!=='moon'&&id!=='deep',p.position.y)
 const trick=tricks.view(t)
 if(trick?.peak)gameEl.dataset.trick=trick.kind
 else if(gameEl.dataset.trick)delete gameEl.dataset.trick
 const usual=frameCamera({p,shot,task,joy,trick,bite,skewerAtGrill:!!skewer&&!skewer.portable,vehicle,site,t,dt,elapsed,worldTime,wallTime,zoom:newTown.ready()?.ride.riding()?1:zoom,id,
  firPortrait,watching,inYard,walking:walks.busy(),casting:angler.casting(),fishingBusy:angler.busy(),onStage,yardCamera,homeVisible:home.visible}),lens=photos.ready()?.view(usual)??usual;newTown.ready()?.ride.frame(lens,orbit.angles())
 if(expired(t)&&!noteEl.hidden)noteEl.hidden=true
 // Leave input and live updates a frame to run after an expensive software draw.
 games.draw(()=>{
  if(software&&slowDraw&&elapsed>.08&&!trick)slowDraw=false
  else{
   if(bbq.opened()){
    const cast=[...(visitors?.ordered??players),...teams.flatMap(team=>team.pets)]
    park.draw(viewWidth(),viewHeight(),bbq.controls(),cast.map(a=>a.root),drawWorld)
   }else drawWorld(yardCamera??lens)
   if(account&&visitors)account.drawn(visitors.ordered,badge)
   slowDraw=!!software
  }
  chat.draw(lens)
 })
}
bugButton({token,where:()=>[el('place').textContent?.trim(),Math.round(players[active].root.position.x)+', '+Math.round(players[active].root.position.z)].filter(Boolean).join(' '),reset,notice})
islandHud();milesPurse(studio.state)
void import('./app/island-audio.ts').then(m=>m.islandAudio({now:islandNow,seconds:()=>worldTime,purse:studio.state,position:()=>players[active].root.position,seed:tour.trip.seed,away:()=>tour.visible()||tour.trip.busy(),place:()=>fair.open()?'park':city.open()?'city':tour.trip.where(),indoors:()=>gearShop.inside()||room.inside()||residents.cottage.inside()})).catch(()=>{})
workJournal()
notice(guest?worldNames[role]+'님, 어서 와! 친구 메뉴에서 다른 사람을 찾아봐.':profile&&presents.found()?'다시 왔구나! 선물 '+presents.found()+'개를 찾았어.':'섬 안 지도를 열고 가고 싶은 곳을 누르면 그 앞까지 걸어가요!')
await firstDraw(account,{renderer,scene,camera,frame:drawFrame,join:a=>a.join(room,players[active].root,()=>tour.localCrossing(active),tour.trip.busy,()=>{tools[active]='sword'})})
el('game').hidden=false;el('login').hidden=true
const memories=account?.privateRequest?await (await import('./app/photo-studio.ts')).openStudio(account?.privateRequest,{scene,room:room.room,renderer,drawWorld,player:()=>players[active].root,scope:()=>({world:worldId,seat:live?role:seatRole(active),zone:tour.trip.where()}),ground:photoGround,canShoot:()=>tour.trip.where()==='home'&&outdoors(),ownRoom:()=>room.inside()&&room.visitor()===undefined&&!room.editing(),frameWall:room.photoWall,hud:el('game')}):null
if(localDraft){
 content=(await import('./app/local-content-workshop.ts')).localContent({scene,notice,home,host:el('game'),player:()=>players[active].root,active:()=>active,region:tour.trip.where,seed:tour.trip.seed,
 available:()=>!tour.trip.busy()&&!tour.visible()&&!room.inside()&&!gearShop.inside()&&!city.open()&&!fair.open()&&!abroad.away(),
 ground:(x,z)=>walkingGround('home',tour.trip.seed(),x,z),blocked:scenery,purse:studio.state,save:studio.save,reset,now:islandNow,gardenOpen:()=>gearShop.shop()==='garden',
 weather:()=>{const id=tour.trip.where(),age=weatherAge(id,worldTime),activeWeather=age>=0&&age<15;if(id==='ice'&&activeWeather)return 'snow';if(id==='sky'&&activeWeather)return 'wind';if(id==='lava'&&activeWeather)return 'heat';return rainStrength(id,worldTime)>0||islandSky().rain>0?'rain':'clear'}})
}
const frame=officeDesk({farm:studio.desk,busy:()=>walks.busy()||studio.working(),names:worldNames,me:mailRole,chat,mail:village,still,reset,outdoors:()=>studio.desk.ready()&&!abroad.open()&&!gearShop.inside()&&!residents.cottage.inside()&&!angler.busy()&&!convoy.riding()&&!riding()&&!flume.busy()},notice)(keepDrawing(()=>{drawFrame();memories?.afterFrame();photos.ready()?.afterFrame();content?.afterFrame()}));renderer.setAnimationLoop(frame)
return ()=>{renderer.setAnimationLoop(null);renderer.dispose();el('game').hidden=true}
}
