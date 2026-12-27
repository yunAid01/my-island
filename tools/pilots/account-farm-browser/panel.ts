// Local proof: four fixed beds, canonical world and account, no profile save.
import {validAccountTicket,type AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
type Plot={crop:number,watered:number,dug:boolean}
type View={worldId:string,plots:Plot[],phases:number[],revision:number,worldRevision:number,assetRevision:number,now:number,seeds:number[],stock:number[],miles:number}
type Op='dig'|'plant'|'water'|'harvest'
type Command={op:Op,index:number,revision:number,crop?:number}
export async function open(ticket:AccountEntryTicket){
 if(!validAccountTicket(ticket,Date.now()))throw Error('Invalid farm ticket')
 let bearer=ticket.token,closed=false,busy=false,stale=true,pending:Command|null=null,view:View|undefined
 let timer:ReturnType<typeof setInterval>|undefined,renewal:ReturnType<typeof setInterval>|undefined
 const panel=document.createElement('section'),title=document.createElement('h2'),beds=document.createElement('div'),reward=document.createElement('p'),status=document.createElement('output')
 const action=document.createElement('button'),retry=document.createElement('button'),exit=document.createElement('button')
 panel.style.cssText='margin:20px;padding:16px;background:#fff;border-radius:12px;display:grid;gap:8px;max-width:480px'
 title.textContent='공동 풍차밭 검수';retry.textContent='같은 요청 재시도';exit.textContent='나가기';status.setAttribute('role','status')
 panel.append(title,beds,reward,status,action,retry,exit);document.querySelector('main')!.replaceChildren(panel)
 async function request(path:string,command:object){
  if(!bearer||closed)throw Error('Closed')
  const r=await fetch(path,{method:'POST',headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},body:JSON.stringify(command),cache:'no-store',redirect:'error'})
  return {ok:r.ok,status:r.status,data:await r.json()}
 }
 const op=():Op|undefined=>view&&(view.plots[0]!.crop<0?view.plots[0]!.dug?'plant':'dig':view.phases[0]===0?'water':view.phases[0]===3?'harvest':undefined)
 const label={dig:'갈기',plant:'심기',water:'물주기',harvest:'수확'}
 function show(){
  const rows=view?.plots.map((p,i)=>{
   const text=document.createElement('p'),phase=view!.phases[i]
   text.textContent=(i+1)+'번 · '+(p.crop<0?(p.dug?'갈린 밭':'빈 밭'):phase===0?'물 필요':phase===3?'수확 가능':'성장 중')
   return text
  })??[]
  beds.replaceChildren(...rows)
  reward.textContent='내 당근 '+(view?.stock[0]??0)+' · 씨앗 '+(view?.seeds[0]??0)+' · 마일 '+(view?.miles??0)
  const current=op();action.textContent=current?label[current]:'성장 대기';action.disabled=busy||stale||!!pending||!current||closed
  retry.disabled=busy||!pending||closed
 }
 const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
 function ingest(data:View){
  if(data?.worldId!==ticket.worldId||!Array.isArray(data.plots)||data.plots.length!==4||!Array.isArray(data.phases)||data.phases.length!==4||
   !data.plots.every(p=>typeof p.dug==='boolean'&&[-1,0,1,2,3].includes(p.crop)&&Number.isSafeInteger(p.watered)&&p.watered>=-1)||
   !data.phases.every(n=>[-1,0,1,2,3].includes(n))||![data.now,data.revision,data.worldRevision,data.assetRevision,data.miles].every(safe)||
   !Array.isArray(data.seeds)||!data.seeds.every(safe)||!Array.isArray(data.stock)||!data.stock.every(safe)||view&&data.worldRevision<view.worldRevision)throw Error('Invalid farm view')
  view=data;stale=false;show()
 }
 function fail(){closed=true;bearer='';pending=null;view=undefined;clearInterval(timer);clearInterval(renewal);status.textContent='세션 종료';show()}
 async function poll(){
  if(closed||busy||pending||document.hidden)return
  busy=true;show()
  try{const r=await request('/api/farm',{op:'read'})
   if(!r.ok){if(r.status===401||r.status===403)fail();else{stale=true;status.textContent='연결 확인 중'}return}
   ingest(r.data)
  }catch{stale=true;status.textContent='연결 확인 중'}finally{busy=false;show()}
 }
 async function submit(){
  if(!pending||busy||closed)return
  busy=true;show()
  try{
   const r=await request('/api/farm',pending)
   if(!r.ok){
    if(r.status===401||r.status===403){fail();return}
    if(r.status===429||r.status>=500){status.textContent='연결 확인 후 같은 요청을 재시도해 주세요.';return}
    pending=null;stale=true;status.textContent='공동 작업 상태가 바뀌었어요.';return
   }
   ingest(r.data);pending=null;status.textContent='공동 작업 완료'
  }catch{status.textContent='연결 확인 후 같은 요청을 재시도해 주세요.'}
  finally{busy=false;show()}
 }
 action.onclick=async()=>{
  const current=op();if(!view||!current||busy||stale||pending)return
  busy=true;show()
  try{const p=await request('/api/movement',{op:'read'})
   if(!p.ok)throw Error('Position denied')
   const movement=await request('/api/movement',{op:'move',sequence:p.data.nextSequence,dx:0,dz:0})
   if(!movement.ok)throw Error('Position refresh denied')
   pending={op:current,index:0,revision:view.revision,...(current==='plant'?{crop:0}:{})}
  }catch{status.textContent='이동 확인이 필요해요.'}
  finally{busy=false;show()}
  await submit()
 }
 retry.onclick=()=>void submit()
 exit.onclick=async()=>{try{if(!closed)await request('/api/world',{op:'account-release'})}finally{fail();panel.remove()}}
 await poll();if(closed)throw Error('Farm session denied')
 timer=setInterval(()=>void poll(),900)
 renewal=setInterval(async()=>{if(closed)return;try{const r=await request('/api/world',{op:'account-renew'});if(!r.ok)throw Error('Lease')}catch{fail()}},8000)
 return {ready:()=>!!view&&!closed}
}
