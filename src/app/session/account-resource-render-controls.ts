import {accountResourceClient,type ResourcePort} from '../network/account-resource-preview.ts'
import {accountSharedTree as site} from '../../world/accounts/account-resource-site.ts'
import {bufferedRoute} from '../../world/land/footpath.ts'
import {accountHomePass} from '../../world/accounts/account-home-movement.ts'
import {workDuration} from '../../world/farming/farm-motion.ts'
import type {PublicBody} from '../network/world-presence-client.ts'
type Point={x:number,z:number}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const near=(p:Point)=>gap(p,site)<=2.04&&gap(p,site)>1.65
export async function accountResourceRenderControls(port:ResourcePort,worldId:string,host:HTMLElement,checkpoint:()=>void,settled:()=>boolean){
 const client=accountResourceClient(port,worldId)
 const box=document.createElement('section'),title=document.createElement('h3'),state=document.createElement('p'),stock=document.createElement('p'),note=document.createElement('output'),go=document.createElement('button'),take=document.createElement('button')
 box.setAttribute('aria-label','공동 나무');box.style.cssText='position:absolute;top:50px;left:8px;width:190px;padding:8px;background:#fff8e8e8;border:2px solid #779565;border-radius:12px;z-index:3;font:13px system-ui'
 title.textContent='공동 나무';title.style.margin='0';go.textContent='나무로 이동';take.textContent='나무 베기';note.style.cssText='display:block;margin-top:5px;color:#355845'
 for(const b of [go,take])b.style.cssText='padding:6px 7px;margin:2px;border:1px solid #8a9c68;border-radius:7px;background:#f5edc9;font:inherit'
 box.append(title,state,stock,go,take,note);host.append(box)
 let foot:Point={x:0,z:0},path:Point[]=[],goal={x:site.x+1.9,z:site.z},lastPlan:Point|undefined,stuck=0,waiting=false,applying=false,retryAt=0,retries=0,lastRead=-Infinity,dead=false,workAt=-Infinity
 const moving=()=>performance.now()-workAt<workDuration('chop')*1000
 const locked=()=>dead||waiting||applying||client.pending()||moving()
 const gate=()=>locked()?'working':path.length?'approach':!settled()?'checkpoint':!client.ready()?'resource-read':!near(foot)?'position':client.view()!.until>client.view()!.now?'regrowth':'ready'
 function show(){
  const v=client.view()
  state.textContent=!v?'연결 중':v.until>v.now?'공동 나무 재생 대기':'공동 나무 베기 가능'
  stock.textContent='내 목재 '+(v?.wood??0);box.dataset.gate=gate();take.disabled=box.dataset.gate!=='ready';go.disabled=locked()
 }
 async function refresh(force=false){
  if(locked()&&!force)return
  const now=performance.now()
  if(!force&&(now-lastRead<1800||gap(foot,site)>16&&!path.length))return
  lastRead=now;const reading=client.read();show()
  if(!await reading&&client.failed())dead=true
  show()
 }
 go.onclick=()=>{if(locked())return;path=[goal];lastPlan=undefined;stuck=0;show()}
 take.onclick=()=>{
  if(gate()!=='ready'||!client.queue()){note.textContent='위치 또는 나무 상태 확인 중';show();return}
  waiting=true;path=[];note.textContent='위치 확인 중';checkpoint();show()
 }
 async function apply(){
  if(applying||waiting||!client.pending()||dead||performance.now()<retryAt)return
  applying=true
  try{
   const r=await client.apply()
   if(r.kind==='retry'){retryAt=performance.now()+250*2**retries++;note.textContent='같은 작업 응답 확인 중';return}
   retries=0
   if(r.kind==='accepted'){workAt=performance.now();note.textContent='나무 베기 완료'}
   else if(r.kind==='denied')note.textContent='다른 주민이 먼저 벴어요.'
   else{dead=true;note.textContent='공동 나무 연결 종료'}
  }finally{applying=false;show()}
 }
 function confirmed(p:Point,afterWork=false){
  foot=p
  if(afterWork&&waiting){
   waiting=false
   if(!near(foot)){if(!client.cancelUnsent())dead=true;note.textContent='나무 가까이에서 다시 작업해 주세요.'}
   else void apply()
  }
  show()
 }
 function axes(manual:Point,planning:Point):Point{
  if(locked())return {x:0,z:0}
  if(manual.x||manual.z){path=[];return manual}
  if(!path.length)return manual
  if(!lastPlan||stuck>=3){path=bufferedRoute(planning,goal,accountHomePass);stuck=0}
  if(lastPlan&&gap(lastPlan,planning)<.005)stuck++;else stuck=0
  lastPlan={...planning}
  while(path.length&&gap(planning,path[0]!)<.045)path.shift()
  if(!path.length)return {x:0,z:0}
  const p=path[0]!,d=Math.max(1.4,gap(planning,p))
  return {x:(p.x-planning.x)/d,z:(p.z-planning.z)/d}
 }
 function motion():Pick<PublicBody,'action'|'age'|'crop'|'tool'>{
  return moving()?{action:'chop',age:(performance.now()-workAt)/1000,tool:'axe',crop:undefined}:{action:'',age:0,tool:undefined,crop:undefined}
 }
 await refresh(true)
 return {confirmed,axes,poll:()=>{show();void refresh();void apply()},motion,view:client.view,locked,close:()=>{dead=true}}
}
