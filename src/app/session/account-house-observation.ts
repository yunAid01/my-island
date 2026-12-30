// Separate consent-scoped room renderer. No legacy room/save controller,
// no editor, no private profile data or peer-supplied room state.
import * as T from 'three'
import {roomLayout} from '../../render/room/room-layout.ts'
import {roomLights} from '../../render/room/lights.ts'
import {roomCamera} from '../../render/room/camera.ts'
import {roomBackdrop} from '../../render/room/room-light.ts'
import {housePlan} from '../../world/homes/house-plan.ts'
import {roomPieces,type RoomPiece} from '../../world/furniture/furniture.ts'
import {roomDecor} from '../../world/homes/room-decor.ts'
import {validRoomFinish} from '../../world/homes/room-finish-save.js'
import type {VisitDesign} from '../../world/homes/house-visit.ts'
import type {AccountEntryTicket} from './account-preview-session.ts'
import {validAccountTicket} from './account-preview-session.ts'
import type {Lease} from '../network/world-presence-client.ts'
const exact=(v:unknown,keys:string[]):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const integer=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)
const signed=(v:unknown):v is string=>typeof v==='string'&&v.length<=960&&/^[-\w]+\.[-\w]{43}$/.test(v)
export function readAccountRoom(raw:unknown,owner:number,after:number){
 if(!integer(owner)||owner<0||owner>4||!exact(raw,['owner','revision','level','rooms'])||raw.owner!==owner||!integer(raw.revision)||raw.revision<=after||
  !integer(raw.level)||raw.level<0||raw.level>3||!Array.isArray(raw.rooms)||raw.rooms.length!==raw.level+1)return null
 const rooms:VisitDesign[]=[]
 for(const [i,r] of raw.rooms.entries()){
  if(!exact(r,['room','finish','pieces'])||r.room!==i||r.finish!==null&&!validRoomFinish(r.finish)||!Array.isArray(r.pieces)||
   r.pieces.length>70||r.pieces.some(p=>!exact(p,['index','x','z','turn'])||![p.index,p.x,p.z,p.turn].every(v=>typeof v==='number'&&Number.isFinite(v))))return null
  const supplied=r.pieces,pieces=roomPieces(supplied,housePlan(raw.level,i),supplied.map(p=>p.index))
  if(pieces.length!==supplied.length||pieces.some((p,i)=>['index','x','z','turn'].some(k=>p[k as keyof RoomPiece]!==supplied[i][k])))return null
  const finish=r.finish??{...roomDecor(null,owner%2,owner>=2,i),desk:1};rooms.push({...finish,pieces})
 }
 return {owner,revision:raw.revision,level:raw.level,rooms}
}
type Connection={houseObservation:true,budgetVerified:true,mode:'read-only-account-preview',lease:Lease}
type Options={parent:HTMLElement,ticket:AccountEntryTicket,connection:Connection,request:(body:object)=>Promise<unknown>,renew:()=>Promise<Lease|null>,release:()=>Promise<void>,
 observe?:(revision:number,pieces:{index:number,x:number,z:number,turn:number}[])=>void}
const capacity:Record<string,number>={dkrc:5,janghowon:4,healing:4,boksul:2}
const same=(l:Lease,t:AccountEntryTicket)=>l.worldId===t.worldId&&l.role===t.role&&l.generation===t.generation&&l.capacity===capacity[t.worldId]&&integer(l.until)&&l.until>Date.now()&&l.until<=t.expires
export async function startAccountHouseObservation({parent,ticket,connection,request,renew,release,observe}:Options){
 if(!validAccountTicket(ticket,Date.now())||connection?.houseObservation!==true||connection.budgetVerified!==true||connection.mode!=='read-only-account-preview'||!same(connection.lease,ticket))throw Error('House observation denied')
 let lease=connection.lease,closed=false,watching=false,busy=false,selected=-1,revision=0,grant='',lastRead=0
 const panel=document.createElement('section'),canvas=document.createElement('canvas'),status=document.createElement('p'),controls=document.createElement('div')
 const select=document.createElement('select'),ask=document.createElement('button'),challenge=document.createElement('output'),proof=document.createElement('input'),enter=document.createElement('button'),exit=document.createElement('button')
 panel.setAttribute('aria-label','승인된 집 관람');panel.style.cssText='position:relative;height:100dvh;background:#674c3f;overflow:hidden'
 canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none';canvas.style.display='none'
 status.setAttribute('role','status');status.style.cssText='position:absolute;top:0;left:0;margin:0;padding:12px;background:#fff8e7;z-index:1'
 controls.style.cssText='position:absolute;top:60px;left:12px;right:12px;display:grid;gap:8px;max-width:420px;padding:12px;background:#fff8e7;border-radius:14px;z-index:2'
 select.setAttribute('aria-label','방문할 좌석')
 for(let role=0;role<lease.capacity;role++)if(role!==lease.role){const o=document.createElement('option');o.value=String(role);o.textContent='좌석 '+(role+1);select.append(o)}
 ask.textContent='집 방문 허락 요청';proof.type='password';proof.autocomplete='off';proof.setAttribute('aria-label','승인 코드');enter.textContent='승인받은 집 관람'
 challenge.style.cssText='overflow-wrap:anywhere;font-size:11px';exit.textContent='나가기';exit.style.cssText='position:absolute;top:12px;right:12px;padding:10px;z-index:3'
 controls.append(select,ask,challenge,proof,enter);panel.append(canvas,status,controls,exit)
 let renderer:T.WebGLRenderer|undefined,scene:T.Scene|undefined,camera:T.PerspectiveCamera|undefined,layout:ReturnType<typeof roomLayout>|undefined,level=-1
 function resize(){if(!renderer||!camera||!layout)return;const w=panel.clientWidth||innerWidth,h=panel.clientHeight||innerHeight
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();roomCamera(camera).overview(layout.plan,w/h)}
 function hide(){watching=false;grant='';revision=0;lastRead=0;canvas.style.display='none';controls.style.display='grid';challenge.textContent='';proof.value='';status.textContent='관람 승인이 필요해요.'}
 function draw(s:NonNullable<ReturnType<typeof readAccountRoom>>){
  if(!renderer){renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));scene=new T.Scene();scene.background=roomBackdrop();roomLights(scene);camera=new T.PerspectiveCamera(46,1,.1,140)}
  if(!layout||s.level!==level){layout?.root.removeFromParent();level=s.level;layout=roomLayout(housePlan(level,0));scene!.add(layout.root);resize()}
  const d=s.rooms[0]!;layout.paint(d);layout.furniture(d.pieces,undefined,d.desk)
  canvas.style.display='block';controls.style.display='none';renderer.render(scene!,camera!);revision=s.revision
  status.textContent='승인된 집 · 안방 · 갱신 '+revision
  if(observe){const pieces=[...layout.furniture.models.values()].filter(m=>m.visible).map(m=>({index:Number(m.name.split('-').at(-1)),x:m.position.x,z:m.position.z,turn:m.rotation.y/(Math.PI/2)}));observe(revision,pieces)}
 }
 async function refresh(){
  if(closed||busy||!watching)return
  busy=true
  try{const result=await request({op:'read',grant,after:revision})
   if(closed||!watching)return
   if(!exact(result,['snapshot']))throw Error('Invalid snapshot')
   if(result.snapshot!==null){const s=readAccountRoom(result.snapshot,selected,revision);if(!s)throw Error('Invalid room data');draw(s)}
   else if(!revision)throw Error('No initial room')
   lastRead=Date.now()
  }catch{hide()}finally{busy=false}
 }
 ask.onclick=async()=>{if(busy||watching)return;busy=true;selected=Number(select.value);challenge.textContent='';try{const r=await request({op:'challenge',owner:selected});if(!exact(r,['challenge'])||!signed(r.challenge))throw Error('Denied');challenge.textContent=r.challenge}catch{hide()}finally{busy=false}}
 enter.onclick=()=>{if(busy||watching||selected<0||!signed(proof.value))return;grant=proof.value;proof.value='';watching=true;void refresh()}
 const close=async()=>{if(closed)return;closed=true;hide();clearInterval(poll);clearInterval(heart);window.removeEventListener('resize',redraw);renderer?.dispose();panel.remove();await release().catch(()=>{})}
 const poll=setInterval(()=>{if(closed||!watching)return;if(lease.until<=Date.now()||lastRead&&Date.now()-lastRead>5000){hide();return}if(!document.hidden)void refresh()},1100)
 const heart=setInterval(async()=>{if(closed)return;try{const next=await renew();if(!next||!same(next,ticket))throw Error('Expired');lease=next}catch{hide()}},8000)
 exit.onclick=()=>void close()
 const redraw=()=>{resize();if(renderer&&watching)renderer.render(scene!,camera!)}
 window.addEventListener('resize',redraw)
 parent.replaceChildren(panel);hide()
 return {stop:close}
}
