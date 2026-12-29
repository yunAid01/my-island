// Separate checkpoint observation scene: never creates PublicTransport,
// never publishes or ACKs a pose/action. Only server checkpoints move peers.
import {hintRenderNetwork,type HintConnection,type HintPort} from './account-hint-render-network.ts'
import {accountFarmRenderControls} from './account-farm-render-controls.ts'
import type {FarmPort} from '../network/account-farm-preview.ts'
import {accountCommonField} from '../../render/farming/account-common-field.ts'
import {createRenderContext} from '../render-context.ts'
import {accountWorldScene} from '../scenes/account-world-scene.ts'
import {accountBatchRenderMotion} from './account-batch-render-motion.ts'
import {accountPeerReader} from '../network/account-peer-reader.mjs'
import {accountSceneCapacity,validAccountTicket,type AccountEntryTicket} from './account-preview-session.ts'
import type {BatchMovementPort} from '../network/account-batched-movement.ts'
import type {Lease,PublicBody,PublicPeer} from '../network/world-presence-client.ts'
import {movementInput} from '../movement-input.ts'
import {drawnReady} from '../../render/avatar/arrive.ts'
type Connection={peerObservation:true,localField?:true,farmEventObservation?:true,farmAvailable?:true,hintConnection?:HintConnection,budgetVerified:true,mode:'batched-account-preview',lease:Lease}
export type SelfDisplay=Pick<PublicBody,'avatar'|'hair'|'wearing'|'hat'>&{miles:number}
type Options={parent:HTMLElement,ticket:AccountEntryTicket,display?:SelfDisplay,connection:Connection,port:BatchMovementPort,renew:()=>Promise<Lease|null>,release:()=>Promise<void>,
 farm?:FarmPort,hintPort?:HintPort,observeFarm?:(rendered:{revision:number,dug:number[],crops?:string[]})=>void,observe?:(own:PublicPeer,peers:PublicPeer[],drawn:{role:number,x:number,z:number,y:number,generation:number,serial:number,action:string}[])=>void}
const same=(l:Lease,t:AccountEntryTicket)=>l.worldId===t.worldId&&l.role===t.role&&l.generation===t.generation&&l.capacity===accountSceneCapacity(t.worldId)&&Number.isSafeInteger(l.until)&&l.until>Date.now()&&l.until<=t.expires
export async function startAccountPeerObservation({parent,ticket,display,connection,port,renew,release,observe,observeFarm,farm,hintPort}:Options){
 if(!validAccountTicket(ticket,Date.now())||connection?.peerObservation!==true||connection.budgetVerified!==true||connection.mode!=='batched-account-preview'||!same(connection.lease,ticket))throw Error('Observation connection denied')
 const local=connection.localField===true
 if(local&&(!farm?.supply||location.hostname!=='127.0.0.1'||!hintPort||!connection.hintConnection?.serverMediated))throw Error('Local field denied')
 if(farm&&(!local&&!connection.farmEventObservation||connection.farmAvailable!==true))throw Error('Farm connection denied')
 if(!!hintPort!==!!connection.hintConnection||hintPort&&(farm&&!local||connection.farmEventObservation))throw Error('Hint movement-only connection denied')
 let snapshot:Awaited<ReturnType<ReturnType<typeof accountPeerReader>['read']>>=null
 let lease=connection.lease,closed=false,ready=true,frame=0,last=0,polling=false,renewing=false
 const reader=accountPeerReader(ticket,{lease:()=>!closed&&ready?lease:null,farmEvents:connection.farmEventObservation===true})
 const panel=document.createElement('section'),canvas=document.createElement('canvas'),status=document.createElement('p'),exit=document.createElement('button')
 const pad=document.createElement('div'),knob=document.createElement('span')
 panel.setAttribute('aria-label','서버 이동 관찰 검수');panel.style.cssText='position:relative;height:100dvh;background:#96e3ec;overflow:hidden'
 canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none'
 status.style.cssText='position:absolute;top:0;left:0;margin:0;padding:10px;background:#fff8e7;z-index:1'
 status.setAttribute('role','status');exit.textContent='나가기';exit.style.cssText='position:absolute;top:12px;right:12px;padding:10px;z-index:1'
 pad.style.cssText='position:absolute;left:16px;bottom:16px;display:grid;place-items:center;width:86px;height:86px;border:2px solid #527b67;background:#fff8e7b8;border-radius:50%;touch-action:none'
 knob.style.cssText='width:34px;height:34px;border-radius:50%;background:#527b67';pad.setAttribute('aria-label','이동 조이스틱')
 pad.append(knob);panel.append(canvas,status,exit,pad)
 // Keep inventory and wallet out of movement, hints and peer snapshots.
 const appearance:Partial<PublicBody>={}
 if(display){
  const balance=document.createElement('output')
  balance.setAttribute('aria-label','내 마일')
  balance.style.cssText='position:absolute;right:16px;bottom:max(18px,env(safe-area-inset-bottom));padding:8px 15px;border-radius:24px;background:#fff8e7;color:#533a20;font-weight:700;box-shadow:0 2px 6px #37291033;pointer-events:none'
  balance.textContent=display.miles.toLocaleString('ko-KR')+' 마일'
  panel.append(balance)
  if(display.avatar!==undefined)appearance.avatar=display.avatar
  if(display.hair!==undefined)appearance.hair=display.hair
  if(display.wearing!==undefined)appearance.wearing=display.wearing
  if(display.hat!==undefined)appearance.hat=display.hat
 }
 const input=movementInput(pad,knob,{onblur:null})
 let render:ReturnType<typeof createRenderContext>|undefined,walk:ReturnType<typeof setInterval>|undefined,poll:ReturnType<typeof setInterval>|undefined,heartbeat:ReturnType<typeof setInterval>|undefined
 let hints:Awaited<ReturnType<typeof hintRenderNetwork>>|undefined
 let work:Awaited<ReturnType<typeof accountFarmRenderControls>>|undefined
 const reset=()=>input.reset(),hidden=()=>{if(document.hidden){reset();if(hints)void stop()}}
 const key=(e:KeyboardEvent)=>{if(!ready||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code))return;e.preventDefault();input.press(e.code)}
 const up=(e:KeyboardEvent)=>input.release(e.code)
 const stop=async()=>{
  if(closed)return;closed=true;ready=false;hints?.stop();reader.stop();snapshot=null;work?.close();reset();cancelAnimationFrame(frame);clearInterval(walk);clearInterval(poll);clearInterval(heartbeat)
  window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('resize',resize);window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',hidden)
  render?.renderer.dispose();panel.remove();await release().catch(()=>{})
 }
 const fail=()=>{ready=false;hints?.stop();reader.stop();snapshot=null;work?.close();reset();clearInterval(walk);clearInterval(poll);clearInterval(heartbeat);status.textContent='관찰 세션 종료';if(hints)void release().catch(()=>{})}
 const resize=()=>{if(!render)return;const w=panel.clientWidth||innerWidth,h=panel.clientHeight||innerHeight
  render.renderer.setSize(w,h,false);const half=Math.max(5,Math.min(10,w/h*7));render.camera.left=-half;render.camera.right=half;render.camera.top=half*h/w;render.camera.bottom=-half*h/w;render.camera.updateProjectionMatrix()}
 exit.onclick=()=>void stop()
 try{
  const movement=await accountBatchRenderMotion(port)
  let local=movement.initial,localSerial=1
  await drawnReady;render=createRenderContext(canvas,devicePixelRatio,innerWidth)
  const world=accountWorldScene(render.scene,lease),field=connection.farmEventObservation||local?accountCommonField(render.scene):undefined
  if(farm){work=await accountFarmRenderControls(farm,lease.worldId,panel,()=>{reset();movement.askWork()},movement.settled,lease.role%2?{x:0,z:1.34}:{x:-1.34,z:0});work.confirmed(local)}
  parent.replaceChildren(panel);resize()
  const fresh=await renew();if(!fresh||!same(fresh,ticket))throw Error('Lease expired');lease=fresh
  if(hintPort&&connection.hintConnection){
   hints=await hintRenderNetwork({ticket,connection:connection.hintConnection,port:hintPort,reader,lease:()=>lease,active:()=>ready&&!closed&&!document.hidden,
    renew:async()=>{const l=await renew();if(!l||!same(l,ticket))return false;lease=l;return true},onSnapshot:s=>snapshot=s,onFailure:fail})
   if(!await hints.start())throw Error('Hint network unavailable')
  }else snapshot=await reader.read()
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('resize',resize);window.addEventListener('blur',reset);document.addEventListener('visibilitychange',hidden)
  walk=setInterval(async()=>{
   if(!ready||closed||document.hidden)return
   const {x,z}=work?work.axes(input.axes(),movement.planning()):input.axes(),result=await movement.step(x,z)
   if(!ready||closed)return
   if(result.kind==='blocked'){fail();return}
   if(result.kind==='confirmed'){local=result.body;localSerial++;work?.confirmed(local,result.work);if(hints&&result.hint)void hints.publish(result.hint)}
   work?.poll()
  },250)
  if(hints)poll=setInterval(()=>void hints!.tick(),500)
  else poll=setInterval(async()=>{if(closed||!ready||polling||document.hidden)return;polling=true;try{const next=await reader.read();if(!closed&&ready){snapshot=next;for(const event of reader.drainFarmEvents())world.enqueue(event)}}finally{polling=false}},1100)
  if(!hints)heartbeat=setInterval(async()=>{if(closed||!ready||renewing)return;renewing=true;try{const l=await renew();if(!l||!same(l,ticket))fail();else lease=l}catch{fail()}finally{renewing=false}},8000)
  function draw(t:number){
   if(closed)return;frame=requestAnimationFrame(draw);if(document.hidden||t-last<50)return;last=t
   if(ready&&lease.until<=Date.now())fail()
   const visual=movement.visual(),shown={...local,...visual,...work?.motion()},peers=ready&&snapshot&&snapshot.until>Date.now()&&snapshot.until<=lease.until?snapshot.peers:[]
   // Last confirmed coordinates can remain visible as a clearly stale idle
   // visual between sparse baseline reads. Never pass them to authority.
   const stale=hints&&ready&&snapshot&&snapshot.until<=Date.now()&&Date.now()-snapshot.until<=18000?snapshot.peers.map(p=>({...p,body:{...p.body,action:'',age:0,wave:false}})):[]
   const visiblePeers=peers.length?peers:stale
   render!.camera.position.set(shown.x,shown.y+11,shown.z+20);render!.camera.lookAt(shown.x,shown.y+1,shown.z)
   const farm=ready&&local?work?.view()??null:ready&&snapshot&&snapshot.until>Date.now()?snapshot.farmField??null:null
   field?.(farm,t/1000)
   if(observeFarm&&field&&farm){const dug:number[]=[];for(let i=0;i<4;i++)if(render!.scene.getObjectByName('account-dug-'+i)?.visible)dug.push(i);const crops:string[]=[];render!.scene.getObjectByName('account-common-field')?.traverseVisible(o=>{if(/^crop-\d-stage-\d$/.test(o.name))crops.push(o.name)});observeFarm({revision:farm.revision,dug,...(work?{crops}:{})})}
   world.draw({...shown,...appearance},visiblePeers,t/1000,false,true)
   if(ready)status.textContent='서버 확정 위치 관찰 · '+(1+visiblePeers.length)+' / '+lease.capacity+'명'+(stale.length?' · 최근 위치':'')
   if(observe){
    const roots=[...world.actors.entries()].map(([role,e])=>({role,x:e.actor.root.position.x,y:e.actor.root.position.y,z:e.actor.root.position.z,generation:e.generation,serial:e.serial,action:String(e.actor.root.userData.action??'')}))
    observe({role:lease.role,generation:lease.generation,serial:localSerial,body:local},peers,roots)
   }
   render!.drawWorld(render!.camera)
   // Report the highest revision only when every displayed peer matches its
   // own snapshot after drawing. Never expose identity or position to the DOM.
   if(connection.hintConnection?.serverMediated){
    const matched=visiblePeers.length>0&&visiblePeers.every(p=>{
     const e=world.actors.get(p.role),root=e?.actor.root
     return e&&root?.visible&&e.generation===p.generation&&e.serial===p.serial&&
      Math.hypot(root.position.x-p.body.x,root.position.y-p.body.y,root.position.z-p.body.z)<.08
    })
    if(matched)status.dataset.renderedCheckpoint=String(Math.max(...visiblePeers.map(p=>p.serial)))
    else delete status.dataset.renderedCheckpoint
   }
  }
  frame=requestAnimationFrame(draw)
  return {stop}
 }catch(e){await stop();throw e}
}
