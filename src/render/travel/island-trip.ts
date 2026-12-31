import {viewRatio} from '../draw/view-size.ts'
import type * as T from 'three'
import {homeward,mayLand} from '../../world/travel/island-ride.ts'
import {stationLines,type IsleId} from '../../world/travel/station-lines.ts'
import {fetchIsland,type Handover,type Shipment} from '../island-ride/cargo.ts'
import {tripHud,type Stage} from '../island-ride/hud.ts'
import {shopCounter,type Till} from '../island-ride/life/counter.ts'
import {fittingRoom} from '../island-ride/life/fitting.ts'
import {lifeKeeper} from '../island-ride/life/keeper.ts'
import {islandLocals} from '../island-ride/locals.ts'
import {travelParty,type Traveller} from '../island-ride/party.ts'
import {islandRide} from '../island-ride/scene.ts'

// A trip to one of the three far islands. The train ride is drawn here while the
// island downloads; the island then opens in its own frame over the game, so
// leaving it gives back every bit of memory it used.
const home=window as {islandCargo?:Handover}
export function islandTrip(ticket:string,reset:()=>void,notice:(text:string)=>void,who:Traveller,till:Till){
 const hud=tripHud(),mirror=fittingRoom(who)
 let stage:Stage='idle',id:IsleId='dankook',name='',seconds=0,hurried=false
 let trip:AbortController|undefined,frame:HTMLIFrameElement|undefined,goods:Shipment|undefined
 let ride:ReturnType<typeof islandRide>|undefined,party:ReturnType<typeof travelParty>|undefined,locals:ReturnType<typeof islandLocals>|undefined
 const turn=(now:Stage)=>{stage=now;hud.stage(now)}
 function clear(){trip?.abort();trip=undefined;goods=undefined;delete home.islandCargo;if(frame){party?.release();locals?.release();locals=undefined;frame.remove();frame=undefined}}
 function finish(){clear();ride?.dispose();ride=party=undefined;turn('idle');reset();notice('꾸익역에 돌아왔어!')}
 function lost(why=''){clear();turn('lost');hud.say(why.includes('요.')?why:'섬까지 가는 길이 끊겼어요. 잠시 후 다시 해보세요.');hud.again.focus()}
 function go(to:IsleId){
  if(!ticket){notice('지금은 이 섬으로 가는 열차가 없어. 다시 접속해 줘.');return}
  clear();reset();id=to;name=stationLines.find(l=>l.id===to)!.name;seconds=0;hurried=false
  ride?.dispose();ride=islandRide(name);party??=travelParty(mirror.worn)
  const now=trip=new AbortController();turn('out');hud.loaded(0);hud.say(name+' 준비하는 중');hud.skip.focus()
  void fetchIsland(ticket,to,now.signal,hud.loaded).then(all=>{if(trip===now){goods=all;hud.say('곧 '+name+'에 닿아요')}}).catch((err:Error)=>{if(trip===now)lost(err.message)})
 }
 // Behind the mist: open the island's page and hand it the model and the travellers.
 function land({html,model}:Shipment){
  goods=undefined;turn('land');hud.title(name);hud.say(name+'에 거의 다 왔어요')
  const now=trip!,view=document.createElement('iframe');view.title=name
  window.setTimeout(()=>{
   if(trip!==now||!party)return
   frame=view;view.srcdoc=html;locals=islandLocals(id,who.role(),who.avatar());let ready=false
   const life=lifeKeeper(id,till)
   home.islandCargo={model:Promise.resolve(model),party,locals,life:{...life,shop:shopCounter(id,till,mirror.on,life.log)},
    arrived:()=>{
     if(frame!==view)return
     ready=true;turn('isle')
     // Keyboard events in a srcdoc iframe stay in its window. The island listens
     // there first: Escape closes what is open before it means going home.
     view.contentWindow?.addEventListener('keydown',exitKey,{signal:now.signal});passKey(view,now.signal)
     view.focus()
    },leave,fail:()=>{if(!ready&&frame===view)lost('이 기기에서 섬을 펼치지 못했어요. 다른 창을 닫고 다시 해보세요.')}}
   hud.show(view)
  },750)
 }
 function leave(){
  if(stage!=='isle'){finish();return}
  mirror.on.cloth=mirror.on.pet=mirror.on.hair=undefined;clear();reset();seconds=0;turn('home');hud.skip.focus()
 }
 hud.home.onclick=leave
 hud.again.onclick=()=>go(id)
 hud.skip.onclick=()=>{if(stage==='home')finish();else hurried=true;hud.skip.hidden=true}
 function exitKey(e:KeyboardEvent){if(e.key==='Escape'&&!e.defaultPrevented&&!e.isComposing&&!e.repeat){e.preventDefault();leave()}}
 // The key for the office sheet belongs to the game's own window.
 function passKey(view:HTMLIFrameElement,signal:AbortSignal){view.contentWindow?.addEventListener('keydown',e=>{if(e.code==='Backquote'&&!e.repeat){e.preventDefault();window.dispatchEvent(new KeyboardEvent('keydown',{code:e.code,cancelable:true}))}},{signal,capture:true})}
 hud.box.addEventListener('keydown',e=>{e.stopPropagation();exitKey(e)})
 return {open:()=>stage!=='idle',go,
  frame(renderer:T.WebGLRenderer,dt:number,clock:number){
   if(!ride||!party||stage!=='out'&&stage!=='home'&&(stage!=='land'||frame))return
   seconds+=Math.min(.2,dt)
   const back=stage==='home'
   if(back&&seconds>=homeward){finish();return}
   party.sit(ride.seat,clock,seconds<3&&!back)
   const caption=ride.frame(seconds,back,clock,viewRatio())
   if(stage!=='land')hud.title(back?'꾸익역행 열차':name+'행 열차',caption)
   renderer.render(ride.scene,ride.camera)
   if(stage==='out'&&goods&&mayLand(seconds,true,hurried))land(goods)
  }}
}
