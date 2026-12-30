import {accountFarmClient,type FarmOp,type FarmPort} from '../network/account-farm-preview.ts'
import {accountFieldKit} from './account-field-kit.ts'
import {plotCenters} from '../../world/farming/fields.ts'
import {bufferedRoute} from '../../world/land/footpath.ts'
import {accountHomePass} from '../../world/accounts/account-home-movement.ts'
import {atWorkReach} from '../../world/forge/work-stance.ts'
import {commonFarmMotion,workDuration} from '../../world/farming/farm-motion.ts'
import {produceName} from '../../world/land/settlement.ts'
import type {PublicBody} from '../network/world-presence-client.ts'
type Point={x:number,z:number}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const labels={dig:'갈기',plant:'심기',water:'물주기',harvest:'수확'}
export async function accountFarmRenderControls(port:FarmPort,worldId:string,host:HTMLElement,checkpoint:()=>void,settled:()=>boolean,approach:Point={x:0,z:1.34}){
 const client=accountFarmClient(port,worldId)
 const box=document.createElement('section'),heading=document.createElement('h3'),state=document.createElement('p'),stock=document.createElement('p'),note=document.createElement('output')
 const index=document.createElement('select'),seed=document.createElement('select'),go=document.createElement('button'),action=document.createElement('button')
 box.setAttribute('aria-label','공동 풍차밭');box.style.cssText='position:absolute;top:50px;left:8px;width:190px;padding:8px;background:#fff8e8e8;border:2px solid #779565;border-radius:12px;z-index:3;font:13px system-ui'
 heading.textContent='공동 풍차밭';heading.style.margin='0';state.style.margin=stock.style.margin='4px 0'
 index.setAttribute('aria-label','공동 밭 번호');seed.setAttribute('aria-label','씨앗')
 for(let i=0;i<4;i++){const option=document.createElement('option');option.value=String(i);option.textContent=(i+1)+'번';index.append(option)
  const s=document.createElement('option');s.value=String(i);s.textContent=produceName(i);seed.append(s)}
 go.textContent='밭으로 이동';note.setAttribute('role','status');note.style.cssText='display:block;margin-top:5px;color:#355845'
 for(const button of [go,action])button.style.cssText='padding:6px 7px;margin:2px;border:1px solid #8a9c68;border-radius:7px;background:#f5edc9;font:inherit'
 box.append(heading,index,seed,state,stock,go,action,note);host.append(box)
 let selected=0,path:Point[]=[],lastPlan:Point|undefined,stuck=0,waiting=false,applying=false,retryAt=0,retries=0,lastRead=-Infinity,dead=false
 let foot:Point={x:0,z:0},work:{op:FarmOp,crop?:number,started:number}|undefined
 const center=()=>{const [x,z]=plotCenters[selected]!;return {x,z}},goal=()=>({x:center().x+approach.x,z:center().z+approach.z})
 const op=():FarmOp|undefined=>{const v=client.view(),p=v?.plots[selected];return p&&(p.crop<0?p.dug?'plant':'dig':v!.phases[selected]===0?'water':v!.phases[selected]===3?'harvest':undefined)}
 const moving=()=>!!work&&performance.now()-work.started<workDuration(work.op)*1000
 const locked=()=>dead||waiting||applying||client.pending()||moving()
 const gate=()=>locked()?'working':path.length?'approach':!settled()?'checkpoint':!client.ready()?'farm-read':!atWorkReach(foot,center(),1.34)?'position':!op()?'growing':'ready'
 const kit=port.supply?accountFieldKit(host,box,async item=>{
  const v=client.view()
  if(!port.supply||locked()||!client.ready()||!v)return
  applying=true;show()
  try{
   const r=await port.supply({op:'supply',revision:v.assetRevision,...(item==='seed'?{item,crop:Number(seed.value)}:{item})})
   if(r.status===403||r.status===401)dead=true
   note.textContent=r.status===200?'준비 완료':'가방을 다시 확인해 주세요.'
  }catch{note.textContent='구매 내역 확인 중'}
  finally{if(!dead)await refresh(true);applying=false;show()}
 },()=>{if(!locked())void refresh(true)}):undefined
 function show(){
  const v=client.view(),p=v?.plots[selected],phase=v?.phases[selected]
  state.textContent=(selected+1)+'번 · '+(!p?'연결 중':p.crop<0?p.dug?'갈린 밭':'빈 밭':phase===0?'물 필요':phase===3?'수확 가능':'성장 중')
  const crop=Number(seed.value);stock.textContent=produceName(crop)+' '+(v?.stock[crop]??0)+' · 씨앗 '+(v?.seeds[crop]??0)
  const current=op();action.textContent=current?labels[current]:'성장 대기'
  box.dataset.gate=gate();action.disabled=box.dataset.gate!=='ready'
  go.disabled=locked();index.disabled=locked();seed.disabled=locked()
  kit?.(v,crop,locked()||!client.ready())
  if(kit&&v&&current)action.disabled||=current==='dig'&&v.equipped!=='shovel'||current==='water'&&v.equipped!=='can'||current==='plant'&&!v.seeds[crop]
 }
 async function refresh(force=false){
  if(locked()&&!force)return
  const now=performance.now()
  if(!force&&(now-lastRead<1800||(kit?box.hidden:gap(foot,center())>14&&!path.length)))return
  lastRead=now
  const reading=client.read();show()
  if(!await reading&&client.failed())dead=true
  show()
 }
 index.onchange=()=>{selected=Number(index.value);path=[];show()};seed.onchange=show
 go.onclick=()=>{if(locked())return;path=[goal()];lastPlan=undefined;stuck=0;show()}
 action.onclick=()=>{
  const v=client.view(),current=op();if(!v||!current||gate()!=='ready'){note.textContent='위치 또는 밭 상태 확인 중';show();return}
  if(!client.queue({op:current,index:selected,revision:v.revision,...(current==='plant'?{crop:Number(seed.value)}:{})})){note.textContent='밭 상태 확인 후 다시 눌러 주세요.';show();return}
  waiting=true;path=[];note.textContent='위치 확인 중';checkpoint();show()
 }
 async function apply(){
  if(applying||waiting||!client.pending()||dead||performance.now()<retryAt)return
  applying=true;const old=client.view()?.plots[selected]?.crop
  try{
   const r=await client.apply()
   if(r.kind==='retry'){retryAt=performance.now()+250*2**retries++;note.textContent='같은 작업 응답 확인 중';return}
   retries=0
   if(r.kind==='accepted'){
    work={op:r.command.op,crop:r.command.op==='harvest'?old:undefined,started:performance.now()}
    note.textContent='공동 작업 완료'
   }else if(r.kind==='denied'){note.textContent='밭 상태 또는 도구를 다시 확인해 주세요.'}
   else{dead=true;note.textContent='공동 밭 연결 종료'}
  }finally{applying=false;show()}
 }
 function confirmed(p:Point,afterWork=false){
  foot=p
  if(afterWork&&waiting){
   waiting=false
   if(!atWorkReach(foot,center(),1.34)){
    if(!client.cancelUnsent()){dead=true;note.textContent='공동 밭 연결 종료'}
    else note.textContent='밭 가까이에서 다시 작업해 주세요.'
   }else void apply()
  }
  show()
 }
 function axes(manual:Point,planning:Point):Point{
  if(locked())return {x:0,z:0}
  if(manual.x||manual.z){path=[];return manual}
  if(!path.length)return manual
  if(!lastPlan||stuck>=3){path=bufferedRoute(planning,goal(),accountHomePass);stuck=0}
  if(lastPlan&&gap(lastPlan,planning)<.005)stuck++;else stuck=0
  lastPlan={x:planning.x,z:planning.z}
  while(path.length&&gap(planning,path[0]!)<.045)path.shift()
  if(!path.length)return {x:0,z:0}
  const p=path[0]!,d=Math.max(1.4,gap(planning,p))
  return {x:(p.x-planning.x)/d,z:(p.z-planning.z)/d}
 }
 function motion():Pick<PublicBody,'action'|'age'|'crop'|'tool'>{
  if(!moving())return {action:'',age:0,crop:undefined,tool:undefined}
  const w=work!,a=commonFarmMotion(w.op,true,w.crop)!
  return {...a,age:(performance.now()-w.started)/1000,tool:w.op==='water'?'can':w.op==='dig'||w.op==='plant'?'shovel':undefined}
 }
 await refresh(true)
 return {confirmed,axes,poll:()=>{show();void refresh();void apply()},motion,view:client.view,locked,close:()=>{dead=true}}
}
