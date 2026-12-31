import {viewRatio} from '../draw/view-size.ts'
import type * as T from 'three'
import {homeward,mayLand} from '../../world/travel/island-ride.ts'
import {parkLine} from '../../world/travel/station-lines.ts'
import {tripHud,type Stage} from '../island-ride/hud.ts'
import {travelParty,type Traveller} from '../island-ride/party.ts'
import {voyage} from '../cruise/voyage.ts'
import {deckKeys} from '../cruise/deck-keys.ts'
import {hillPort} from '../../world/shops/port-names.ts'

export type Terminal={ready:()=>boolean,lost:()=>boolean,enter:()=>void}
// The liner to 꾸버랜드 and back: out of 언덕항구, over the open sea, then the
// park's own pier. The mist covers the moment the park is put together.
const mist=750
export function parkExpress(who:Traveller,reset:()=>void,notice:(text:string)=>void){
 const hud=tripHud('parkTrip',hillPort),name=parkLine.name

 const keys=deckKeys(hud.box,()=>stage==='out'||stage==='home')
 let stage:Stage='idle',seconds=0,hurried=false,timer=0
 let ride:ReturnType<typeof voyage>|undefined,party:ReturnType<typeof travelParty>|undefined,park:Terminal|undefined
 hud.box.querySelector('progress')!.remove()
 const turn=(now:Stage)=>{stage=now;hud.stage(now)}
 function set(now:Stage){
  clearTimeout(timer);ride?.dispose();ride=voyage();party??=travelParty(who)
  seconds=0;hurried=false;keys.reset();turn(now);hud.skip.focus()
 }
 function clear(){clearTimeout(timer);ride?.dispose();ride=party=park=undefined}
 function finish(words:string){clear();turn('idle');reset();notice(words)}
 function land(){
  turn('land');hud.title(name);hud.say(name+'에 거의 다 왔어요')
  timer=window.setTimeout(()=>{
   const to=park;clear();turn('clear');to?.enter()
   timer=window.setTimeout(()=>{if(stage==='clear')turn('idle')},mist)
  },mist)
 }
 hud.home.onclick=()=>finish(hillPort+'에 그대로 있어. 다음에 타자!')
 hud.skip.onclick=()=>{if(stage==='home')finish('꾸익 섬에 돌아왔어!');else hurried=true;hud.skip.hidden=true}
 hud.box.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.key!=='Escape'||e.isComposing||e.repeat||stage!=='out'&&stage!=='home')return
  e.preventDefault();(stage==='home'?hud.skip:hud.home).click()
 })
 return {
  open:()=>stage!=='idle'&&stage!=='clear',
  go(to:Terminal){reset();park=to;set('out');hud.say(name+'로 가는 중이에요. 갑판을 걸어 다녀도 돼요')},
  home(){reset();set('home')},
  frame(renderer:T.WebGLRenderer,dt:number,clock:number){
   if(!ride||!party)return
   if(stage==='out'&&park?.lost()){finish('연결이 끊겨서 꾸버랜드에 가지 못했어. 다시 접속해 줘.');return}
   seconds+=Math.min(.2,dt)
   const back=stage==='home'
   if(back&&seconds>=homeward){finish('꾸익 섬에 돌아왔어!');return}
   party.sit(ride.seat,clock,seconds<3&&!back,ride.strode())
   const caption=ride.frame(seconds,back,clock,viewRatio(),keys.axes(),dt)
   if(stage!=='land')hud.title((back?hillPort:name)+'행 유람선',caption)
   renderer.render(ride.scene,ride.camera)
   if(stage==='out'&&mayLand(seconds,!!park?.ready(),hurried))land()
  }}
}
