// Protected local-only browser panel. Browser sends intent, not HP, coordinates,
// damage, reward amounts or account identity. Read snapshots come from SQL.
import {validAccountTicket,type AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
import {accountMonsterObserver} from '../../../src/render/monsters/account-monster-observer.ts'
type Monster={slot:number,hp:number,maxHp:number,generation:number}
type View={worldId:string,monsters:Monster[],nextSequence:number,pending:{kills:number,miles:number,gear:number[]},home?:{miles:number},observed?:Parameters<ReturnType<typeof accountMonsterObserver>['sample']>[0]}
type Command={op:'attack',region:string,seed:number,slot:number,generation:number,sequence:number}|{op:'redeem',sequence:number}
export async function open(ticket:AccountEntryTicket){
 if(!validAccountTicket(ticket,Date.now()))throw Error('Invalid hunt ticket')
 let bearer=ticket.token,closed=false,busy=false,stale=true,pending:Command|null=null,view:View|undefined
 let timer:ReturnType<typeof setInterval>|undefined,renewal:ReturnType<typeof setInterval>|undefined
 const panel=document.createElement('section'),title=document.createElement('h2'),hp=document.createElement('p'),reward=document.createElement('p'),status=document.createElement('output')
 const attack=document.createElement('button'),redeem=document.createElement('button'),retry=document.createElement('button'),exit=document.createElement('button')
 panel.className='account-hunt-preview';panel.style.cssText='margin:20px;padding:16px;background:#fff;border-radius:12px;display:grid;gap:8px;max-width:480px'
 title.textContent='용암섬 공동 사냥 검수';hp.dataset.testid='shared-hp';reward.dataset.testid='my-reward'
 attack.textContent='공격';redeem.textContent='보상 받기';retry.textContent='같은 요청 재시도';exit.textContent='나가기'
 status.setAttribute('role','status')
 panel.append(title,hp,reward,status,attack,redeem,retry,exit)
 document.querySelector('main')!.replaceChildren(panel)
 const canvas=document.createElement('canvas');canvas.style.cssText='width:100%;height:240px;display:block';panel.insertBefore(canvas,hp)
 const observer=accountMonsterObserver(canvas,ticket)
 Object.assign(window,{monsterFrame:observer.state})
 const region='lava',seed=0
 async function request(path:string,command:object){
  if(!bearer||closed)throw Error('Closed')
  const r=await fetch(path,{method:'POST',headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},body:JSON.stringify(command),cache:'no-store',redirect:'error'})
  const data=await r.json()
  return {ok:r.ok,status:r.status,data}
 }
 const target=()=>view?.monsters.find(m=>m.slot===view?.observed?.slot)
 function show(){
  const m=target()
  hp.textContent=m?'공동 체력 '+m.hp+' / '+m.maxHp:'연결 대기'
  reward.textContent='내 보상 '+(view?.pending.miles??0)+' 마일 · '+(view?.pending.kills??0)+'회'
  attack.disabled=busy||stale||!!pending||!m?.hp||closed
  redeem.disabled=busy||stale||!!pending||!view?.pending.kills||closed
  retry.disabled=busy||!pending||closed
 }
 function ingest(data:View){
  if(data?.worldId!==ticket.worldId||!Array.isArray(data.monsters)||!Number.isSafeInteger(data.nextSequence)||data.nextSequence<=0||
   !Number.isSafeInteger(data.pending?.miles)||data.pending.miles<0||!Number.isSafeInteger(data.pending?.kills)||data.pending.kills<0||
   !data.monsters.every(m=>Number.isSafeInteger(m.hp)&&m.hp>=0&&Number.isSafeInteger(m.maxHp)&&m.hp<=m.maxHp&&Number.isSafeInteger(m.slot)&&Number.isSafeInteger(m.generation)))throw Error('Invalid world view')
  if(data.observed&&!observer.sample(data.observed))throw Error('Invalid monster projection')
  view={...data,observed:data.observed??view?.observed};stale=false;show()
 }
 function fail(){observer.close();closed=true;bearer='';pending=null;view=undefined;clearInterval(timer);clearInterval(renewal);status.textContent='세션 종료';show()}
 async function poll(){
  if(closed||busy||pending||document.hidden)return
  busy=true;show()
  try{const r=await request('/api/hunt',{op:'read',region,seed});if(!r.ok){if(r.status===401||r.status===403)fail();else{stale=true;status.textContent='연결 확인 중'}return}ingest(r.data)}
  catch{stale=true;status.textContent='연결 확인 중'}finally{busy=false;show()}
 }
 async function submit(){
  if(!pending||busy||closed)return
  busy=true;show()
  try{
   const command=pending,r=await request('/api/hunt',command)
   if(!r.ok){
    if(r.status===401||r.status===403){fail();return}
    if(r.status===429||r.status>=500){status.textContent='연결 확인 후 같은 요청을 재시도해 주세요.';return}
    pending=null;stale=true;status.textContent='요청 거절: '+(r.data?.error??'authority');return
   }
   ingest(r.data);pending=null
   status.textContent=command.op==='redeem'?'보상 확인 · 잔액 '+r.data.home?.miles:'공동 체력 갱신'
  }catch{status.textContent='연결 확인 후 같은 요청을 재시도해 주세요.'}
  finally{busy=false;show()}
 }
 attack.onclick=async()=>{
  const m=target();if(!view||!m||busy||stale||pending)return
  // Refresh stationary authoritative foot. Movement accepts direction only.
  busy=true;show()
  try{const p=await request('/api/movement',{op:'read'})
   if(!p.ok)throw Error('Position denied')
   const movement=await request('/api/movement',{op:'move',sequence:p.data.nextSequence,dx:0,dz:0})
   if(!movement.ok)throw Error('Position refresh denied')
   pending={op:'attack',region,seed,slot:m.slot,generation:m.generation,sequence:view.nextSequence}
  }catch{status.textContent='이동 확인이 필요해요.'}
  finally{busy=false;show()}
  await submit()
 }
 redeem.onclick=()=>{if(!view||busy||stale||pending)return;pending={op:'redeem',sequence:view.nextSequence};void submit()}
 retry.onclick=()=>void submit()
 exit.onclick=async()=>{
  if(closed){panel.remove();return}
  try{await request('/api/world',{op:'account-release'})}finally{observer.close();closed=true;bearer='';pending=null;view=undefined;clearInterval(timer);clearInterval(renewal);panel.remove()}
 }
 await poll();if(closed)throw Error('Hunt session denied');timer=setInterval(()=>void poll(),900)
 renewal=setInterval(async()=>{if(closed)return;try{const r=await request('/api/world',{op:'account-renew'});if(!r.ok)throw Error('Lease')}catch{fail()}},8000)
 return {ready:()=>!!view&&!closed}
}
