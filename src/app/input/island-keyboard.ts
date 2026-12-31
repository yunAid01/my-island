import type * as T from 'three'
import {harbor} from '../../world/harbor/harbor.ts'
import type {graphicsQuality} from '../../render/draw/graphics-quality.ts'
import type {watercraftRide} from '../../render/boats/watercraft-ride.ts'
import type {islandChat} from '../../render/talk/chat.ts'
import type {WalkInShops} from '../../render/shops/walk-in-shops.ts'
import type {interior} from '../../render/room/room.ts'
import type {errands} from '../../render/talk/errands.ts'
import type {neighbors} from '../../render/residents/neighbors.ts'
import type {crew} from '../../render/people/crew.ts'
import type {postOffice} from '../../render/shops/post-office.ts'
import type {retreatPanel} from '../../render/travel/retreat-panel.ts'
import type {isleMap} from '../../render/isle-map.ts'
import type {lifeCalendar} from '../../render/quests/life-calendar.ts'
import type {harborGuide} from '../../render/talk/harbor-guide.ts'
import type {workshop} from '../../render/workshop/workshop.ts'
import type {garage} from '../../render/vehicles/garage.ts'
import type {together} from '../../render/people/together.ts'
import type {playMenu} from '../../render/hud/play-menu.ts'
import type {autoWalk} from '../../render/hud/autowalk.ts'
import type {atlas} from '../../render/atlas/atlas.ts'
import type {hammerControls} from '../../render/pets/toy-hammer.ts'
import type {fishing} from '../../render/fishing/angling/fishing.ts'
import type {carpool} from '../../render/vehicles/carpool.ts'
import type {handTools} from '../../render/forge/hand-tools.ts'
import type {walkCamera} from '../../render/hud/walk-camera.ts'
import type {movementInput} from '../movement-input.ts'

/** `swing` marks what the weapon in hand does. F is for what is in the hand, Space for whoever or whatever stands nearby. */
export type InteractionAction={label:string,run:()=>void,swing?:boolean}
type KeyboardContext={
 quality:Pick<ReturnType<typeof graphicsQuality>,'open'>,
 firPortrait:boolean,setFir:(show:boolean)=>void,
 boats:Pick<ReturnType<typeof watercraftRide>,'inside'|'exit'>,
 chat:Pick<ReturnType<typeof islandChat>,'key'>,
 movement:Pick<ReturnType<typeof movementInput>,'press'>,
 gearShop:Pick<WalkInShops,'inside'|'exit'|'use'|'dig'>,
 room:Pick<ReturnType<typeof interior>,'inside'|'editing'|'exit'|'use'>,
 jobs:Pick<ReturnType<typeof errands>,'reading'>,specialMenu:()=>boolean,
 residents:Pick<ReturnType<typeof neighbors>,'open'|'cottage'>,
 roster:Pick<ReturnType<typeof crew>,'open'>|null,
 post:ReturnType<typeof postOffice>,away:Pick<ReturnType<typeof retreatPanel>,'open'>,
 localMap:Pick<ReturnType<typeof isleMap>,'opened'|'show'>,
 calendar:Pick<ReturnType<typeof lifeCalendar>,'isOpen'>,guide:Pick<ReturnType<typeof harborGuide>,'open'|'find'>,
 studio:Pick<ReturnType<typeof workshop>,'yard'|'decor'|'open'|'working'|'show'>,
 rides:Pick<ReturnType<typeof garage>,'open'|'toggle'>,
 pair:Pick<ReturnType<typeof together>,'blocked'>|null,fun:Pick<ReturnType<typeof playMenu>,'key'|'packet'>,
 walks:Pick<ReturnType<typeof autoWalk>,'busy'|'cancel'>,
 tour:Pick<ReturnType<typeof atlas>,'trip'|'chart'|'visible'>,
 hammer:Pick<ReturnType<typeof hammerControls>,'key'>,games:{key:(e:KeyboardEvent)=>boolean},angler:Pick<ReturnType<typeof fishing>,'busy'|'key'>,
 shortcut:InteractionAction|undefined,convoy:Pick<ReturnType<typeof carpool>,'riding'|'leave'>,
 clock:Pick<T.Clock,'elapsedTime'>,belt:Pick<ReturnType<typeof handTools>,'show'>,el:(id:string)=>HTMLElement,
 orbit:Pick<ReturnType<typeof walkCamera>,'reset'>,players:readonly [{root:T.Object3D},{root:T.Object3D}],
 active:0|1,notice:(text:string)=>void,action:InteractionAction|undefined,leap:()=>void,greet:()=>void,swap:()=>void
}

const indoorInput=(e:KeyboardEvent)=>e.defaultPrevented||e.isComposing||
 !!(e.target as HTMLElement|null)?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false]),#shopExit,#roomLeave')||!!document.querySelector('dialog[open]')

// Read current state only at the key event. Preserve modal priority and repeat handling.
export function islandKeyboard(read:()=>KeyboardContext){
 return (e:KeyboardEvent)=>{
  const {quality,firPortrait,setFir,boats,chat,movement,gearShop,room,jobs,specialMenu,residents,roster,post,away,localMap,calendar,guide,studio,rides,pair,fun,walks,tour,hammer,games,angler,shortcut,convoy,clock,belt,el,orbit,players,active,notice,action,leap,greet,swap}=read()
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
   if(indoorInput(e)||chat.key(e))return
   if(e.code==='Escape'||e.code==='Space'){e.preventDefault();if(!e.repeat){if(e.code==='Escape')gearShop.exit();else gearShop.use()}}else if(e.code==='KeyF'){e.preventDefault();if(!e.repeat)gearShop.dig()}else movement.press(e.code)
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
   if(indoorInput(e))return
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
  if(hammer.key(e)||!angler.busy()&&games.key(e))return
  const swing=[action,shortcut].find(a=>a?.swing)
  if(swing&&!angler.busy()&&e.code==='KeyF'){
   e.preventDefault()
   // Tapped as fast as you like or simply held down, one swing follows the other.
   swing.run()
   return
  }
  if(!angler.busy()&&e.code==='KeyF'&&shortcut){
   e.preventDefault()
   if(!e.repeat)shortcut.run()
   return
  }
  if(angler.key(e)||e.repeat)return
  // On a ship round the island V changes the view; nobody drives there.
  const view=e.code==='KeyV'&&document.getElementById('cruiseView');if(view&&!view.hidden){view.click();return}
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
  if(e.code==='Space'){e.preventDefault();if(action&&!action.swing)action.run();else if(tour.trip.where()==='moon')leap();else greet()}
  if(e.code==='KeyQ')swap()
 }
}
