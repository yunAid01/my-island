import {accountHomeRoute} from './account-home-route.ts';import type {AccountWorld} from '../../world/residents/club/world-roster.ts'
import {createRenderContext} from '../render-context.ts'
import {accountWorldScene,accountWorldSpawn,accountWorldStep} from '../scenes/account-world-scene.ts'
import {accountSharedTreeView} from '../../render/farming/account-shared-tree.ts'
import {accountResourceRenderControls} from './account-resource-render-controls.ts'
import {accountCommonField} from '../../render/farming/account-common-field.ts'
import {accountFarmRenderControls} from './account-farm-render-controls.ts'
import {accountBatchRenderMotion} from './account-batch-render-motion.ts'
import {authoritativeMovement} from '../network/account-authoritative-movement.ts'
import {previewPresence} from '../network/world-presence-client.ts'
import {movementInput} from '../movement-input.ts'
import {drawnReady} from '../../render/avatar/arrive.ts'
import {openAccountPreviewSession,type AccountEntryTicket,type AccountPreviewAdapter} from './account-preview-session.ts'
type Options={parent:HTMLElement,ticket:AccountEntryTicket,adapter:AccountPreviewAdapter,clock?:()=>number,appearance?:()=>{wearing?:number,hat?:number},observeFrame?:(drawn:{x:number,z:number},confirmed:{x:number,z:number})=>void,observeField?:(names:string[])=>void,observeRoster?:(names:string[],lots:{name:string,lot:number,role:number}[],group:boolean)=>void}
export async function startAccountPreview({parent,ticket,adapter,clock=Date.now,appearance,observeFrame,observeField,observeRoster}:Options){
 const session=await openAccountPreviewSession(ticket,adapter,clock),{lease}=session
 const client=previewPresence(lease,session.transport,clock)
 let closed=false,network=false,frame=0,lastFrame=0,lastDraw=0,waveUntil=0,pendingRenew=false
 const panel=document.createElement('section'),canvas=document.createElement('canvas'),status=document.createElement('p')
 const pad=document.createElement('div'),knob=document.createElement('span'),wave=document.createElement('button'),exit=document.createElement('button')
 panel.className='account-preview-runtime';panel.setAttribute('aria-label','읽기 전용 월드 검수')
 panel.style.cssText='position:relative;width:100%;height:100dvh;background:#96e3ec;overflow:hidden'
 status.setAttribute('role','status');status.style.cssText='position:absolute;top:0;left:0;margin:0;padding:10px;background:#fff8e7;color:#29463b;z-index:1;font:700 14px system-ui'
 canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none'
 pad.setAttribute('aria-label','이동 조이스틱');pad.style.cssText='position:absolute;left:16px;bottom:24px;background:#fff8e7b8;border:2px solid #527b67;border-radius:50%;height:86px;width:86px;touch-action:none;display:grid;place-items:center'
 knob.style.cssText='display:block;width:34px;height:34px;border-radius:50%;background:#527b67'
 wave.type=exit.type='button';wave.textContent='인사';exit.textContent='나가기'
 wave.style.cssText='position:absolute;right:16px;bottom:24px;padding:16px;border-radius:16px'
 exit.style.cssText='position:absolute;right:16px;top:12px;padding:9px;border-radius:12px;z-index:2'
 pad.append(knob);panel.append(canvas,status,pad,wave,exit)
 let render:ReturnType<typeof createRenderContext>|undefined
 const cleanup=async()=>{
  if(closed)return
  closed=true;cancelAnimationFrame(frame);clearInterval(poll);clearInterval(renew);clearInterval(walk)
  document.removeEventListener('keydown',key);document.removeEventListener('keyup',up)
  window.removeEventListener('blur',blur);window.removeEventListener('resize',resize);window.removeEventListener('pagehide',hide)
  document.removeEventListener('visibilitychange',visibility)
  movement.reset();homeRoute?.cancel();work?.close();render?.renderer.dispose();panel.remove()
  await client.stop().catch(()=>{})
 }
 let poll:ReturnType<typeof setInterval>|undefined,renew:ReturnType<typeof setInterval>|undefined,walk:ReturnType<typeof setInterval>|undefined
 const movement=movementInput(pad,knob,{onblur:null})
 let work:Awaited<ReturnType<typeof accountFarmRenderControls>>|Awaited<ReturnType<typeof accountResourceRenderControls>>|undefined
 let batch:Awaited<ReturnType<typeof accountBatchRenderMotion>>|undefined,homeRoute:ReturnType<typeof accountHomeRoute>|undefined
 let local={...accountWorldSpawn(lease.role),...(session.avatar?{avatar:session.avatar}:{})}
 function controls(on:boolean){wave.disabled=!on;pad.style.opacity=on?'1':'.4';if(!on)movement.reset()}
 const fail=(reason:string)=>{if(!network)return;status.dataset.failure=reason;network=false;clearInterval(poll);clearInterval(renew);clearInterval(walk);controls(false);homeRoute?.stop();void client.stop().catch(()=>{});status.textContent='동기화가 중단되었어요. 검수판에서 나간 후 다시 접속해 주세요.'}
 const greet=()=>{if(network&&client.ready()&&!work?.locked()){if(batch){movement.reset();batch.askGreeting()}else waveUntil=performance.now()+900}}
 const movable=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'])
 function key(e:KeyboardEvent){
  if(e.defaultPrevented||e.isComposing||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
  if(movable.has(e.code)){e.preventDefault();if(network)movement.press(e.code)}
  else if(e.code==='Space'&&e.target===document.body){e.preventDefault();if(!e.repeat)greet()}
 }
 function up(e:KeyboardEvent){movement.release(e.code)}
 function blur(){movement.reset();homeRoute?.cancel()}
 function hide(){void cleanup()}
 function visibility(){if(document.hidden){movement.reset();homeRoute?.cancel()}}
 function resize(){
  if(!render)return
  const w=panel.clientWidth||innerWidth,h=panel.clientHeight||innerHeight,half=Math.max(5,Math.min(10,w/h*6))
  render.renderer.setSize(w,h,false);render.camera.left=-half;render.camera.right=half
  render.camera.top=half*h/w;render.camera.bottom=-half*h/w;render.camera.updateProjectionMatrix()
 }
 wave.onclick=greet;exit.onclick=()=>void cleanup();try{
  const authority=session.movement?await authoritativeMovement(session.movement):null
  if(session.batchMovement)batch=await accountBatchRenderMotion(session.batchMovement,undefined,session.homeNavigation?lease.worldId as AccountWorld:undefined)
  const initialFoot=batch?.initial??authority?.initial
  if(initialFoot)local={...initialFoot,...(session.avatar?{avatar:session.avatar}:{})}
  const initial=await session.snapshot()
  if(!initial||!client.ingest(initial))throw Error('Initial world snapshot denied')
  await drawnReady
  render=createRenderContext(canvas,devicePixelRatio,innerWidth)
  const world=accountWorldScene(render.scene,lease);if(session.homeNavigation&&batch)homeRoute=accountHomeRoute(panel,lease,world.residents.plan,()=>batch!.planning())
  let drawWork:((t:number)=>void)|undefined
  if(batch){
   const checkpoint=()=>{movement.reset();batch!.askWork()},settled=()=>batch!.settled()
   if(session.farm){const field=accountCommonField(render.scene),farm=await accountFarmRenderControls(session.farm,lease.worldId,panel,checkpoint,settled);work=farm;drawWork=t=>field(farm.view(),t)}
   else if(session.resource){const tree=accountSharedTreeView(render.scene,world.base.orchard),resource=await accountResourceRenderControls(session.resource,lease.worldId,panel,checkpoint,settled);work=resource;drawWork=()=>tree(resource.view(),local)}
   work?.confirmed(local)
  }
  render.camera.position.set(0,11,20);render.camera.lookAt(0,1,0)
  if(!await client.renew())throw Error('Preview lease renewal before first frame denied')
  parent.replaceChildren(panel);resize();status.dataset.mountedAt=String(clock())
  if(!client.update(local))throw Error('Preview lease expired')
  controls(true);network=true
  let rosterAt=-Infinity
  const refreshRoster=async()=>{
   if(!session.rosterSnapshot)return;rosterAt=clock();try{const snapshot=await session.rosterSnapshot();if(!closed&&network&&client.ready())world.setSeatSnapshot(snapshot,client.lease(),clock())}catch{world.clearRoster()}
  }
  await refreshRoster();const controller=batch??authority
  if(controller){
   panel.setAttribute('aria-label',batch?'묶음 서버 이동 검수':'서버 이동 검수')
   walk=setInterval(async()=>{
    if(closed||!network||document.hidden)return
    const {x,z}=work&&batch?work.axes(movement.axes(),batch.planning()):homeRoute&&batch?homeRoute.axes(movement.axes(),batch.planning(),local,batch.settled()):movement.axes(),result=await controller.step(x,z)
    if(closed||!network)return
    if(result.kind==='blocked'){fail('movement');return}
    if(result.kind==='confirmed'&&network){if('greet' in result&&result.greet)waveUntil=performance.now()+900;local={...result.body,wave:local.wave,...(session.avatar?{avatar:session.avatar}:{})};work?.confirmed(local,'work' in result&&!!result.work);if(!client.update(local))fail('update')}
    work?.poll()
   },250)
  }
  let polling=false
  poll=setInterval(async()=>{
   if(closed||!network||polling||document.hidden)return
   polling=true
   try{
    await client.flush()
    const snapshot=await session.snapshot()
    if(!client.ready()){fail('presence');return}
    if(!snapshot){fail('snapshot');return}
    if(!client.ingest(snapshot)){fail('ingest');return}
    if(clock()-rosterAt>=6000)await refreshRoster()
    if(!await client.receive(world.enqueue)){fail('events');return}
    status.textContent=(controller?'서버 이동 검수 · ':'읽기 전용 검수 · ')+(1+client.others().length)+' / '+lease.capacity+'명 표시'
   }catch{fail('poll')}finally{polling=false}
  },600)
  renew=setInterval(async()=>{
   if(closed||!network||pendingRenew)return
   pendingRenew=true
   try{if(!await client.renew())fail('renew')}finally{pendingRenew=false}
  },8000)
  document.addEventListener('keydown',key);document.addEventListener('keyup',up)
  window.addEventListener('blur',blur);window.addEventListener('resize',resize);window.addEventListener('pagehide',hide,{once:true})
  document.addEventListener('visibilitychange',visibility)
  function draw(t:number){
   if(closed)return
   frame=requestAnimationFrame(draw);if(t-lastDraw<33||document.hidden)return
   const dt=Math.min(.05,Math.max(0,(t-lastFrame)/1000));lastFrame=lastDraw=t
   if(network&&client.ready()){
    const {x,z}=movement.axes()
    local={...(controller?local:accountWorldStep(local,x,z,dt)),...appearance?.(),wave:t<waveUntil,...work?.motion()}
    if(!client.update(local))fail('update')
   }else if(network)fail('presence-inactive')
   const visual=batch?.visual()
   const display=visual?{...local,x:visual.x,y:visual.y,z:visual.z,yaw:visual.yaw}:local
   drawWork?.(t/1000)
   if(observeField&&drawWork){const names:string[]=[];render!.scene.getObjectByName(session.farm?'account-common-field':'account-shared-resource')?.traverseVisible(o=>{if(/^crop-\d-stage-\d$|^account-shared-tree$|^orchard-stumps$/.test(o.name))names.push(o.name)});observeField(names)}
   if(session.homeNavigation||panel.clientWidth<600){const y=session.homeNavigation?display.y:0;render!.camera.position.set(display.x,y+11,display.z+20);render!.camera.lookAt(display.x,y+1,display.z)}
   if(!network||!client.ready())world.clearRoster()
   world.draw(display,client.others(),t/1000,!!authority,!!batch,clock())
   if(observeRoster)observeRoster([...world.residents.actors.values()].filter(a=>a.root.visible).map(a=>a.root.name),[...world.houses.roots.values()].filter(g=>g.visible).map(g=>({name:g.name,lot:g.userData.lot,role:g.userData.role})),world.residents.group())
   if(observeFrame){const p=world.actors.get(lease.role)?.actor.root.position;if(p)observeFrame({x:p.x,z:p.z},{x:local.x,z:local.z})}
   render!.drawWorld(render!.camera)
   if(!status.dataset.firstFrameAt)status.dataset.firstFrameAt=String(clock())
  }
  frame=requestAnimationFrame(draw)
  return {stop:cleanup,ready:()=>network&&client.ready()}
 }catch(error){await cleanup();throw error}
}
