// Local browser proof only; no client supplied reward, identity or position.
import {validAccountTicket,type AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
const id='lava:0:tree:0'
type View={worldId:string,id:string,generation:number,until:number,now:number,wood:number,miles:number,worldRevision:number,assetRevision:number}
type Take={op:'take',id:string,generation:number}
export async function open(ticket:AccountEntryTicket){
 if(!validAccountTicket(ticket,Date.now()))throw Error('Invalid resource ticket')
 let bearer=ticket.token,closed=false,busy=false,stale=true,pending:Take|null=null,view:View|undefined
 let timer:ReturnType<typeof setInterval>|undefined,renewal:ReturnType<typeof setInterval>|undefined
 const panel=document.createElement('section'),title=document.createElement('h2'),tree=document.createElement('p'),reward=document.createElement('p'),status=document.createElement('output')
 const take=document.createElement('button'),retry=document.createElement('button'),exit=document.createElement('button')
 panel.style.cssText='margin:20px;padding:16px;background:#fff;border-radius:12px;display:grid;gap:8px;max-width:480px'
 title.textContent='용암섬 공동 벌목 검수';take.textContent='나무 베기';retry.textContent='같은 요청 재시도';exit.textContent='나가기';status.setAttribute('role','status')
 panel.append(title,tree,reward,status,take,retry,exit);document.querySelector('main')!.replaceChildren(panel)
 async function request(path:string,command:object){
  if(!bearer||closed)throw Error('Closed')
  const r=await fetch(path,{method:'POST',headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},body:JSON.stringify(command),cache:'no-store',redirect:'error'})
  return {ok:r.ok,status:r.status,data:await r.json()}
 }
 function show(){
  tree.textContent=view?'공동 나무 '+(view.until>view.now?'재생 대기':'베기 가능')+' · 세대 '+view.generation:'연결 대기'
  reward.textContent='내 목재 '+(view?.wood??0)
  take.disabled=busy||stale||!!pending||!view||view.until>view.now||closed
  retry.disabled=busy||!pending||closed
 }
 function ingest(data:View){
  if(data?.worldId!==ticket.worldId||data.id!==id||![data.generation,data.until,data.now,data.wood,data.miles,data.worldRevision,data.assetRevision].every(n=>Number.isSafeInteger(n)&&n>=0)||
   view&&data.worldRevision<view.worldRevision)throw Error('Invalid world view')
  view=data;stale=false;show()
 }
 function fail(){closed=true;bearer='';pending=null;view=undefined;clearInterval(timer);clearInterval(renewal);status.textContent='세션 종료';show()}
 async function poll(){
  if(closed||busy||pending||document.hidden)return
  busy=true;show()
  try{const r=await request('/api/resource',{op:'read',id})
   if(!r.ok){if(r.status===401||r.status===403)fail();else{stale=true;status.textContent='연결 확인 중'}return}
   ingest(r.data)
  }catch{stale=true;status.textContent='연결 확인 중'}finally{busy=false;show()}
 }
 async function submit(){
  if(!pending||busy||closed)return
  busy=true;show()
  try{
   const r=await request('/api/resource',pending)
   if(!r.ok){
    if(r.status===401||r.status===403){fail();return}
    if(r.status===429||r.status>=500){status.textContent='연결 확인 후 같은 요청을 재시도해 주세요.';return}
    pending=null;stale=true;status.textContent='다른 주민이 먼저 벴어요.';return
   }
   ingest(r.data);pending=null;status.textContent='채집 확인 · 목재 '+r.data.wood
  }catch{status.textContent='연결 확인 후 같은 요청을 재시도해 주세요.'}
  finally{busy=false;show()}
 }
 take.onclick=async()=>{
  if(!view||busy||stale||pending)return
  busy=true;show()
  try{const p=await request('/api/movement',{op:'read'})
   if(!p.ok)throw Error('Position denied')
   const movement=await request('/api/movement',{op:'move',sequence:p.data.nextSequence,dx:0,dz:0})
   if(!movement.ok)throw Error('Position refresh denied')
   pending={op:'take',id,generation:view.generation}
  }catch{status.textContent='이동 확인이 필요해요.'}
  finally{busy=false;show()}
  await submit()
 }
 retry.onclick=()=>void submit()
 exit.onclick=async()=>{try{if(!closed)await request('/api/world',{op:'account-release'})}finally{fail();panel.remove()}}
 await poll();if(closed)throw Error('Resource session denied')
 timer=setInterval(()=>void poll(),900)
 renewal=setInterval(async()=>{if(closed)return;try{const r=await request('/api/world',{op:'account-renew'});if(!r.ok)throw Error('Lease')}catch{fail()}},8000)
 return {ready:()=>!!view&&!closed}
}
