import { fightPose } from './fight-pose.ts'
import { catchContext as resolveCatch } from './catch-context.ts'
import { nativeEquippedSpecialty } from '../../../app/local-specialty.ts'
import { nativeToolEffects } from '../../../world/gear-dungeon/native-tools.ts'
import { lavaTarget,lavaCastAllowed,molten } from '../../../world/fishing/lava-fishing.ts'
import { anglingEffects } from '../../../world/gear-dungeon/specialty-craft.ts'
import { islandNow,islandWeather } from '../../../island-time.ts'
import { catchSize } from "../../../world/fishing/catalog/fish-guide.ts"
import { fishPrice } from '../../../world/fishing/market/fish-sale.ts'
import { castShortcut } from '../../../world/fishing/gear/cast-quick.ts'
import { depthAt,fryAt } from '../../../world/land/basins.ts'
import { catchSeconds,celebrate,disappointment,missSeconds } from '../../../world/quests/celebrate.ts'
import { townDoor } from '../../../world/plaza/new-town.ts'
import { pond,poolLevel,waterTarget } from '../../../world/waterpark/waters.ts'
import { waterAhead } from './water-ahead.ts'
import { ground } from '../../../world/travel/journey.ts'
import * as T from 'three'
import { equippedRod,type Rod } from '../../../world/fishing/gear/fishing-rods.ts'
import { equippedTackle } from '../../../world/fishing/gear/fishing-kit.js'
import { Cast,choose,chooseLured,fish,fishRequirement,record,catchRarity,type FishingWater } from '../../../world/fishing/catalog/fishing.ts'
import { isleBait,readyIsleBait,castIsleBait } from '../../../world/fishing/gear/isle-bait.ts';import { selectedBait,baitCount,baitKinds } from '../../../world/fishing/gear/bait.ts'
import { FishingChallenge,wildness } from '../../../world/fishing/encounter/fishing-challenge.ts'
import { challengeOverlay } from './fishing-challenge.ts'
import { curtain,type Angler,type ArenaSky,type FishingArena } from '../arena/curtain.ts'
import { gearCode,gearOf,readGear,starterGear,type Gear } from '../../../world/fishing/gear/fishing-gear.ts'
import { watchFight } from './fishing-view.ts'
import type { FishingPose } from '../../../world/talk/pair.ts'
import { tideLine,heave } from '../../../world/harbor/marina.ts'
import { harbor } from '../../../world/harbor/harbor.ts'
import type { Region } from '../../../world/land/terrain.ts'
import { angling,fightReach } from './angling.ts';import { holdRoom,holdScale } from './hold-size.ts'
import { journal } from '../catalog/fish-journal.ts'
import { harvested } from '../../online/harvest-events.ts'
import { insects,bugAway,bugAnchor,bugAvailable,nearBug,catchBug } from '../../../world/nature/insects.ts'
import { bugGarden } from '../../wildlife/insect-model.ts'
import { chooseWhale,recordWhale } from '../../../world/nature/whale-sightings.js'
import { whaleSightingSite } from '../../../world/nature/whale-site.ts'
import { whaleEncounterView } from '../../sea/whale-view.ts'
import type { Context } from './context.ts'
// Time for the cut to the stage before the fish starts to run.
const entrance=.6
const el=(id:string)=>document.getElementById(id)!
export function fishing(scene:T.Scene,ctx:Context){
 const building=new T.Scene()
 scene.add(building)
 const bugs=bugGarden(building),whales=whaleEncounterView(scene)
 const atDesk=()=>!!ctx.aquarium?.inside()
 let whaleRegion:Region|undefined
 let pendingWhale:ReturnType<typeof chooseWhale>
 function observe(spec:NonNullable<typeof pendingWhale>,t:number){
  if(ctx.region()!==spec.region||whales.busy()||ctx.profile?.locked())return
  const actor=player(),p=actor.position
  const site=whaleSightingSite(spec,ctx.seed(),p.x,p.z,actor.rotation.y)
  if(!site||!whales.start(spec,site,t))return
  whaleRegion=spec.region
  const home=ctx.inventory(),before=home.whaleSightings
  if(recordWhale(home,spec.key)){
   const saved=ctx.saveInventory()
   if(!saved){if(before)home.whaleSightings=before;else delete home.whaleSightings}
   ctx.notice(spec.name+' 관찰! '+(saved?'수첩에 기록했어.':'저장에 실패했어.'))
  }else ctx.notice(spec.name+'! 조용히 지나가는 모습을 봐 봐.')
 }
 const rod=angling(scene),log=journal(ctx.active,ctx.reset,()=>{
  if(ctx.region()!=='home'){ctx.notice('꾸익 섬으로 돌아오면 수족관에 갈 수 있어.');return}
  const door=townDoor('aquarium');ctx.walk(door.x,door.z,()=>{player().rotation.y=Math.PI;ctx.aquarium?.enter()})
 },ctx.inventory,ctx.profile,ctx.equip,ctx.mirror,ctx.saveInventory,ctx.findPlant,findBug,atDesk,ctx.localTank)
 type Spot=NonNullable<ReturnType<typeof waterTarget>>|NonNullable<ReturnType<typeof lavaTarget>>
 let spot:Spot|null=null
 const lavaEnabled=()=>!!ctx.localLava?.()&&!ctx.profile
 const targetAt=(x:number,z:number,yaw:number)=>lavaEnabled()?lavaTarget(ctx.region(),ctx.seed(),x,z,yaw)??waterTarget(ctx.region(),ctx.seed(),x,z,yaw):waterTarget(ctx.region(),ctx.seed(),x,z,yaw)
 const legalLava=()=>{const p=player().position;return spot?.kind==='lava'&&'level' in spot&&lavaCastAllowed(lavaEnabled(),ctx.region(),ctx.seed(),p.x,p.z,spot,ctx.inventory())}
 let packet:FishingPose|undefined,remoteRod:ReturnType<typeof angling>|undefined
 function peer(actor:T.Group,p?:FishingPose,elapsed=0,gear?:string){
  if(!p){remoteRod?.(actor,'idle',0,0,0);return}
  remoteRod??=angling(scene)
  const seconds=p.seconds+elapsed,spec=p.species===undefined?undefined:fish[p.species]
  remoteRod(actor,p.phase,seconds,p.level,spec?.color??0,p.distance,spec?.name,p.net,p.insect,readGear(gear))
  if(p.phase==='caught')return celebrate(seconds)
 }
 function moveTo(x:number,z:number){
  ctx.walk(x,z,()=>{player().rotation.y=Math.PI;ctx.notice('물가에 도착했어! F로 낚싯대를 던져 봐.')})
 }
 let net=false
 const shallows=()=>depthAt(ctx.region(),player().position.x,player().position.z)?.shallow
 let species="",length:number|undefined,catchAge=-1,missAge=-1
 let insect:number|undefined
 const button=el('fish'),menu=el('satchel'),hud=el('game')
 const player=()=>ctx.players[ctx.active()]!
 let castBait=0,castLure='',castGear={rod:0,precision:0,float:0,reel:0,line:0,rare:0,rodId:'basic' as Rod,look:{...starterGear} as Gear}
 let carried:string|undefined,carriedNext=0
 let cast:Cast|null=null,end=0,result:'caught'|'miss'='miss',color=0
 let challenge:FishingChallenge|null=null,candidate:typeof fish[number]|undefined,struck=-1
 const overlay=challengeOverlay(hud,press,()=>{cancel();wipe(true)}),wipe=curtain(hud)
 // The tug-of-war's own stage arrives after the island; until then it is fought on the shore.
 let arena:FishingArena|undefined,onStage=false,nearWater=false
 void import('../arena/index.ts').then(m=>{arena=m.fishingArena()},()=>{})
 const busy=()=>!!cast||end>ctx.now()
 function cancel(){
  pendingWhale=undefined
  watchFight()
  challenge=null;candidate=undefined;struck=-1;overlay.hide()
  net=false;cast=null;end=0;catchAge=missAge=-1;packet=undefined;insect=undefined
  ctx.reset()
  hud.classList.remove('fishing')
  el('hookHint').hidden=true
  rod(player(),'idle',0,0,0)
 }
 const catchContext=()=>resolveCatch(spot,net,player().position,ctx.region())
 function finish(hit:boolean,selected?:typeof fish[number]){
  if(hit&&spot?.kind==='lava'&&!legalLava())hit=false
  const now=ctx.now(),clearing=challenge?0.45:0;watchFight();if(challenge)wipe(true)
  challenge=null;candidate=undefined;struck=-1;overlay.hide()
  cast=null;result=hit?'caught':'miss';end=now+(hit?catchSeconds:missSeconds)+clearing
  if(!hit){el('hookHint').textContent='';return}
  const hour=(new Date(islandNow()).getUTCHours()+9)%24
  const f=selected??choose(ctx.region(),hour,Math.random(),net?0:castBait,net?'basic':castGear.rodId,net?'net':(spot?.kind as FishingWater??'any'),catchContext())!
  if(!f){result='miss';el('hookHint').textContent='';return}
  const cm=catchSize(f.size,Math.random())
  color=f.color;species=f.name;length=cm
  const first=!log.book()[f.name]
  ctx.recordCatch()
  record(log.book(),f.name,cm)
  harvested('fish')
  const saved=log.save()
  if(!net&&!whales.busy()&&saved){
   const id=ctx.region()
   const water=id==='sky'?'sky':id==='moon'?'starlight':spot?.kind??''
   pendingWhale=chooseWhale(id,water,Math.random())
  }
  el('hookHint').textContent=(first?'첫 발견! ':'')+f.name+' · '+cm+'cm · 보관했어! 판매가 '+fishPrice(f)+'마일'+(saved?'':' · 저장 실패')
 }
 const climate=()=>({region:ctx.region(),seed:ctx.seed(),now:islandNow(),weather:islandWeather()})
 function findBug(i:number){
  const context=climate(),spot=bugAnchor(i,context)
  if(!spot||!bugAvailable(i,context)||bugAway(ctx.inventory(),i,context.now)){ctx.notice('이 곤충은 지금 다른 섬이나 시간, 날씨에 나타나요.');return}
  ctx.holdNet()
  ctx.walk(spot.x,spot.z+1.6,()=>{
   player().rotation.y=Math.PI
   ctx.notice('곤충이 날아다녀! 뜰채로 곤충 잡기를 눌러 봐.')
  })
 }
 const toolEffects=(kind:'insect-net'|'scoop-net')=>nativeToolEffects(nativeEquippedSpecialty(ctx.active(),kind,lavaEnabled()),{region:ctx.region(),weather:ctx.specialty?.()?.weather??'clear',hour:(new Date(islandNow()).getUTCHours()+9)%24})
 const nearbyBug=()=>!shallows()?nearBug(ctx.inventory(),player().position,ctx.worldTime(),islandNow(),climate(),toolEffects('insect-net').insectReach):undefined
 function sweep(){
  if(busy()||log.open())return
  if(ctx.profile?.locked()){ctx.notice('저장 상태를 먼저 확인해 줘.');return}
  const bug=nearbyBug(),home=ctx.inventory(),actor=player(),p=actor.position
  if(!bug||!catchBug(home,bug.i,p,ctx.worldTime(),islandNow(),climate(),toolEffects('insect-net').insectReach)){ctx.notice('곤충 가까이에서 다시 시도해 봐.');return}
  ctx.reset()
  const dx=bug.x-p.x,dz=bug.z-p.z
  spot={kind:'insect',distance:Math.hypot(dx,dz),yaw:Math.atan2(dx,dz)}
  actor.rotation.y=spot.yaw
  net=true;insect=bug.i;species='';length=undefined;color=0;result='caught';end=ctx.now()+catchSeconds
  hud.classList.add('fishing');el('hookHint').hidden=false
  const saved=ctx.saveInventory()
  el('hookHint').textContent=(home.insects!.total[bug.i]===1?'첫 발견! ':'')+insects[bug.i]!.name+' · 곤충원에서 기증'+(saved?'':' · 저장 실패')
 }
 function quick(tool:'rod'|'net'){
  if(tool==='net'&&nearbyBug())return {label:'뜰채로 곤충 잡기',run:sweep}
  const next=()=>{
   const {x,z}=player().position
   return castShortcut(tool,ctx.region(),x,z)
  }
  const {action}=next()
  const label=tool==='rod'?
   (button.textContent==='내열 낚싯대 필요'||button.textContent==='용암 낚싯대 던지기'?button.textContent:action==='walk'||button.textContent==='낚시터로'?'낚시터로':'낚싯대 던지기'):
   (action==='unsupported'?'뜰채 안내':action==='walk'?'얕은 물로':'뜰채로 잡기')
  return {label,run(){
   // The tap may arrive after the actor has crossed the waterline.
   if(log.open()||busy())return
   const step=next()
   if(step.action==='unsupported'){
    ctx.notice('이 섬에는 얕은 물이 없어. 꾸익 섬, 아마존섬, 사막섬에서 뜰채를 써 봐!')
    return
   }
   if(step.action==='press'){press();return}
   if(tool==='rod'){moveTo(step.x,step.z);return}
   ctx.walk(step.x,step.z,()=>{
    player().rotation.y=Math.PI
    ctx.notice('얕은 물에 도착했어! 물고기가 다가오면 뜰채로 잡기를 눌러 줘.')
   })
  }}
 }
 // The tug-of-war overlay drives the 3D line: same fish position, pace and strikes.
 const fightState=(c:FishingChallenge,t:number)=>fightPose(struck,c,t)
 function press(){
  const now=ctx.now()
  if(log.open()||end>now)return
  if(challenge){
   if(now<challenge.start)return
   const before=challenge.snapshot(now).stamina,r=challenge.hit(now)
   if(r==='won'||r==='lost'){finish(r==='won',candidate);return}
   if(r==='gold'||r==='hit'||r==='critical')struck=now
   overlay.pulled(r,before-challenge.snapshot(now).stamina,now)
   overlay.update(challenge,now)
   return
  }
  if(cast){
   if(spot?.kind==='lava'&&!legalLava()){finish(false);return}
   if(cast.strike(now)!=='caught'){finish(false);return}
   const hour=(new Date(islandNow()).getUTCHours()+9)%24
   const water=spot?.kind as FishingWater??'any',id=ctx.region();candidate=castLure?chooseLured(castLure,id,hour,Math.random(),castGear.rodId,water,catchContext(),castGear.rare):choose(id,hour,Math.random(),castBait,castGear.rodId,water,catchContext(),castGear.rare)!
   if(!candidate){finish(false);return}
   challenge=new FishingChallenge(now+entrance,candidate.period==='rare',Math.random(),castGear.rod,castGear.reel,wildness(candidate.period==='rare',candidate.size),castGear.line,castGear.precision,fishRequirement(candidate.name)?.rod==='comet');onStage=spot?.kind!=='lava'&&!!arena?.ready(ctx.region());overlay.show();if(onStage)wipe(false);overlay.update(challenge,now)
   return
  }
  const id=ctx.region(),port=harbor(id,ctx.seed())
  const actor=player(),p=actor.position
  ctx.reset()
  if(lavaEnabled()&&id==='lava'&&molten(ctx.seed(),p.x,p.z)){ctx.notice('용암 위에서는 낚시할 수 없어. 안전한 바위 가장자리로 이동해 줘.');return}
  spot=targetAt(p.x,p.z,actor.rotation.y)
  const equippedBefore=equippedRod(ctx.inventory())
  if(spot?.kind==='lava'&&!legalLava()){ctx.notice('용암섬 불씨 대장간에서 내열 낚싯대를 사서 장착해야 해!');return}
  if(equippedBefore.id==='lava'&&spot?.kind!=='lava'){ctx.notice('내열 낚싯대는 용암 물길 전용이야. 일반 물에서는 다른 낚싯대를 장착해 줘.');return}
  const basin=depthAt(id,p.x,p.z)
  if(!spot&&!basin?.shallow){
   const pool=pond(id)
   if(pool)moveTo(pool.x,pool.z+pool.r+.73)
   else{
    const other=ctx.players[1-ctx.active()]!.position
    moveTo(port.x+(other.x>port.x?-.94:.94),port.end-1.34)
   }
   return
  }
  if(basin?.shallow){
   const target=Array.from({length:6},(_,i)=>{
    const fish=fryAt(basin,i,ctx.worldTime()),dx=basin.x+fish.x-p.x,dz=basin.z+fish.z-p.z
    return {distance:Math.hypot(dx,dz),yaw:Math.atan2(dx,dz),kind:'pool'}
   }).sort((a,b)=>a.distance-b.distance)[0]!
   spot=target;actor.rotation.y=target.yaw;net=true
   hud.classList.add('fishing');el('hookHint').hidden=false
   finish(target.distance<toolEffects('scoop-net').scoopReach);return
  }
  if(!spot)return
  if(ctx.profile?.locked()){ctx.notice('저장 상태를 먼저 확인해 줘.');return}
  const lure=readyIsleBait(ctx.inventory(),id,spot.kind),quality=lure?0:selectedBait(ctx.inventory())
  if(!lure&&!baitCount(ctx.inventory(),quality)){ctx.notice(baitKinds[quality]!.name+'이 부족해. 미끼를 준비해 줘.');ctx.restock();return}
  if(!(lure?castIsleBait(ctx.inventory(),lure.id,ctx.saveInventory):ctx.bait())){ctx.notice('미끼 사용을 저장하지 못했어. 다시 시도해 줘.');return}
  castBait=quality;castLure=lure?.id??''
  const equipped=equippedRod(ctx.inventory()),float=equippedTackle(ctx.inventory(),'float'),reel=equippedTackle(ctx.inventory(),'reel')
    const local=ctx.specialty?.(),water=spot.kind as FishingWater,extra=local?anglingEffects(equipped.id,quality,{region:id,water,weather:local.weather},local.rod,local.float):undefined
  castGear={rod:extra?.window??equipped.window,precision:extra?.precision??equipped.precision,float:float.bonus+(extra?.castWindow??0),reel:reel.bonus+(extra?.seconds??0),line:equippedTackle(ctx.inventory(),'line').bonus,rare:extra?extra.rare-catchRarity(quality,equipped.id,water):0,rodId:equipped.id,look:{...gearOf(ctx.inventory()),bait:quality}}
  actor.rotation.y=spot.yaw
  cast=new Cast(now,Math.random(),castGear.rod+castGear.float)
  hud.classList.add('fishing')
  el('hookHint').hidden=false
 }
 button.onclick=press
 menu.onclick=()=>{if(!busy())log.show()}
 function key(e:KeyboardEvent){
  if(log.open()){
   if(e.code==='KeyB'||e.code==='Escape'){e.preventDefault();log.close()}
   return true
  }
  if(e.code==='KeyF'||(busy()&&e.code==='Space')){
   e.preventDefault();if(!e.repeat)press()
   return true
  }
  if(busy()){
   if(e.code==='Escape')cancel()
   return true
  }
  if(e.code==='KeyB'){if(!e.repeat)log.show();return true}
  return false
 }
 function tick(t:number){
  if(t>=carriedNext||t<carriedNext-1){carriedNext=t+.4;carried=gearCode(gearOf(ctx.inventory()))}
  if(whaleRegion&&whaleRegion!==ctx.region()){whales.clear();whaleRegion=undefined}
  if(whales.busy())whales.frame(t)
  if(end&&t>=end){const spec=pendingWhale;cancel();if(spec)observe(spec,t)}
  if(challenge){if(challenge.snapshot(t).status==='lost')finish(false);else overlay.update(challenge,t)}
  else if(cast?.phase(t)==='miss')finish(false)
  const actor=player(),p=actor.position
  building.visible=true
  if(building.visible)bugs(ctx.inventory(),ctx.worldTime(),islandNow(),climate())
  const target=busy()?spot:waterAhead(ctx.region(),ctx.seed(),p.x,p.z,actor.rotation.y,t,p.y,lavaEnabled())
  nearWater=!!target
  let label=target?.kind==='lava'?(equippedRod(ctx.inventory()).id==='lava'?'용암 낚싯대 던지기':'내열 낚싯대 필요'):shallows()?'뜰채로 잡기':target?'낚싯대 던지기':'낚시터로'
  if(busy()){
   const phase=challenge?'bite':cast?cast.phase(t):result
   const start=cast?(phase==='bite'?cast.bite:cast.start+(phase==='wait'?.7:0)):end-(result==='caught'?catchSeconds:missSeconds)
   const {distance,yaw,kind}=spot!
   const wx=p.x+distance*Math.sin(yaw),wz=p.z+distance*Math.cos(yaw)
   const level=kind==='lava'&&spot&&'level' in spot?spot.level:kind==='insect'?1.12:kind==='pool'?(depthAt(ctx.region(),wx,wz)?.y??poolLevel(ctx.region())):kind==='deep'?Math.max(p.y+.32,(ground('deep',ctx.seed(),wx,wz)??p.y)+.4):tideLine+heave(wx,wz,ctx.worldTime())
   catchAge=phase==='caught'?t-start:-1;missAge=phase==='miss'?t-start:-1
   // Step behind the angler while the float is out, so the view has settled by the bite.
   if(challenge||cast&&phase!=='cast')watchFight({x:p.x,y:p.y,z:p.z,yaw,water:level,distance:distance+fightReach,scene})
   packet={phase,seconds:Math.max(0,t-start),level,distance,net,species:phase==='caught'&&insect===undefined?fish.findIndex(f=>f.name===species):undefined,insect}
   rod(actor,phase,packet.seconds,level,color,distance,species,net,insect,net?gearOf(ctx.inventory()):castGear.look,challenge&&candidate?fightState(challenge,t):undefined,length)
   if(cast&&!challenge){
    const hint=phase==='bite'?'지금! 당겨 줘!':(castLure?isleBait(castLure)!.name+' · ':'')+'찌가 잠기면 당겨 줘'
    if(el('hookHint').textContent!==hint)el('hookHint').textContent=hint
   }
   label=phase==='bite'?'지금 당기기!':'당기기'
   button.classList.toggle('bite',phase==='bite')
  }else button.classList.remove('bite')
  el('hookHint').hidden=!!challenge||!busy()||!el('hookHint').textContent
  button.hidden=!!end||!!challenge
  if(button.textContent!==label)button.textContent=label
 }
 function screen(renderer:T.WebGLRenderer,t:number,actor:Angler,sky:ArenaSky){
  if(log.gallery(renderer,t))return true
  if(!cast&&arena&&nearWater&&spot?.kind!=='lava')arena.prepare(renderer,actor,ctx.region())
  if(!onStage||!arena||!challenge)return false
  arena.draw(renderer,actor,ctx.region(),t,t-challenge.start+entrance,castGear.look,fightState(challenge,t),sky)
  return true
 }
 return {screen,personalTank:log.personalTank,tank:{stock:log.ownStock,accessories:log.accessories,level:()=>ctx.inventory().aquarium??0,open:()=>log.show('tank'),tour:log.tour,bugs:()=>ctx.inventory().insects?.donated??[],hall:()=>log.show('bugHall')},quick,heldFish:log.held,book:log.book,saveBook:log.save,consumeFish:log.consume,openMarket:log.showMarket,travelBag:()=>log.travelBag(),gallery:log.gallery,peer,packet:()=>packet,gear:()=>carried,shallows,tick,key,building,casting:busy,near:()=>nearWater,press,joy:()=>missAge<0?{...celebrate(catchAge),room:species?holdRoom(holdScale(species,length)):1}:{focus:disappointment(missAge),lift:0,pose:0,room:1},busy:()=>busy()||log.open()}
}
