// This private consumer is not part of the legacy main.ts runtime. It is only
// invoked by an authenticated preview host with an explicit read-only adapter.
import {createRenderContext} from '../render-context.ts'
import {accountWorldScene,accountWorldSpawn,accountWorldStep} from '../scenes/account-world-scene.ts'
import {authoritativeMovement} from '../network/account-authoritative-movement.ts'
import {previewPresence} from '../network/world-presence-client.ts'
import {movementInput} from '../movement-input.ts'
import {drawnReady} from '../../render/avatar/arrive.ts'
import {openAccountPreviewSession,type AccountEntryTicket,type AccountPreviewAdapter} from './account-preview-session.ts'

type Options={parent:HTMLElement,ticket:AccountEntryTicket,adapter:AccountPreviewAdapter,clock?:()=>number}
export async function startAccountPreview({parent,ticket,adapter,clock=Date.now}:Options){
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
  movement.reset();render?.renderer.dispose();panel.remove()
  await client.stop().catch(()=>{})
 }
 let poll:ReturnType<typeof setInterval>|undefined,renew:ReturnType<typeof setInterval>|undefined,walk:ReturnType<typeof setInterval>|undefined
 const movement=movementInput(pad,knob,{onblur:null})
 let local={...accountWorldSpawn(lease.role),...(session.avatar?{avatar:session.avatar}:{})}
 function controls(on:boolean){wave.disabled=!on;pad.style.opacity=on?'1':'.4';if(!on)movement.reset()}
 const fail=()=>{network=false;clearInterval(poll);clearInterval(renew);clearInterval(walk);controls(false);void client.stop().catch(()=>{});status.textContent='동기화가 중단되었어요. 검수판에서 나간 후 다시 접속해 주세요.'}
 const greet=()=>{if(network&&client.ready())waveUntil=performance.now()+900}
 const movable=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'])
 function key(e:KeyboardEvent){
  if(e.defaultPrevented||e.isComposing||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
  if(movable.has(e.code)){e.preventDefault();if(network)movement.press(e.code)}
  else if(e.code==='Space'&&e.target===document.body){e.preventDefault();if(!e.repeat)greet()}
 }
 function up(e:KeyboardEvent){movement.release(e.code)}
 function blur(){movement.reset()}
 function hide(){void cleanup()}
 function visibility(){if(document.hidden)movement.reset()}
 function resize(){
  if(!render)return
  const w=panel.clientWidth||innerWidth,h=panel.clientHeight||innerHeight,half=Math.max(5,Math.min(10,w/h*6))
  render.renderer.setSize(w,h,false);render.camera.left=-half;render.camera.right=half
  render.camera.top=half*h/w;render.camera.bottom=-half*h/w;render.camera.updateProjectionMatrix()
 }
 wave.onclick=greet;exit.onclick=()=>void cleanup()
 try{
  const authority=session.movement?await authoritativeMovement(session.movement):null
  if(authority)local={...authority.initial,...(session.avatar?{avatar:session.avatar}:{})}
  // Await real server authorization before allocating scene or mounting DOM.
  const initial=await session.snapshot()
  if(!initial||!client.ingest(initial))throw Error('Initial world snapshot denied')
  await drawnReady
  render=createRenderContext(canvas,devicePixelRatio,innerWidth)
  const world=accountWorldScene(render.scene,lease)
  render.camera.position.set(0,11,20);render.camera.lookAt(0,1,0)
  parent.replaceChildren(panel);resize()
  if(!client.update(local))throw Error('Preview lease expired')
  controls(true);network=true
  if(authority){
   panel.setAttribute('aria-label','서버 이동 검수')
   walk=setInterval(async()=>{
    if(closed||!network||document.hidden)return
    const {x,z}=movement.axes(),result=await authority.step(x,z)
    if(result.kind==='blocked'){fail();return}
    if(result.kind==='confirmed'&&network){local={...result.body,wave:local.wave,...(session.avatar?{avatar:session.avatar}:{})};if(!client.update(local))fail()}
   },250)
  }
  let polling=false
  poll=setInterval(async()=>{
   if(closed||!network||polling||document.hidden)return
   polling=true
   try{
    await client.flush()
    const snapshot=await session.snapshot()
    if(!client.ready()||!snapshot||!client.ingest(snapshot)||!await client.receive(world.enqueue)){fail();return}
    status.textContent=(authority?'서버 이동 검수 · ':'읽기 전용 검수 · ')+(1+client.others().length)+' / '+lease.capacity+'명 표시'
   }catch{fail()}finally{polling=false}
  },600)
  renew=setInterval(async()=>{
   if(closed||!network||pendingRenew)return
   pendingRenew=true
   try{if(!await client.renew())fail()}finally{pendingRenew=false}
  },8000)
  document.addEventListener('keydown',key);document.addEventListener('keyup',up)
  window.addEventListener('blur',blur);window.addEventListener('resize',resize);window.addEventListener('pagehide',hide,{once:true})
  document.addEventListener('visibilitychange',visibility)
  function draw(t:number){
   if(closed)return
   frame=requestAnimationFrame(draw)
   if(t-lastDraw<33||document.hidden)return
   const dt=Math.min(.05,Math.max(0,(t-lastFrame)/1000));lastFrame=lastDraw=t
   if(network&&client.ready()){
    const {x,z}=movement.axes()
    local={...(authority?local:accountWorldStep(local,x,z,dt)),wave:t<waveUntil}
    if(!client.update(local))fail()
   }else if(network)fail()
   if(panel.clientWidth<600){render!.camera.position.set(local.x,11,local.z+20);render!.camera.lookAt(local.x,1,local.z)}
   world.draw(local,client.others(),t/1000,!!authority)
   render!.drawWorld(render!.camera)
  }
  frame=requestAnimationFrame(draw)
  return {stop:cleanup,ready:()=>network&&client.ready()}
 }catch(error){await cleanup();throw error}
}
