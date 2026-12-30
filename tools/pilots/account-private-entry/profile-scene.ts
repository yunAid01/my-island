// Local synthetic preview only. Uses the real profile client and existing
// player wardrobe model; does not grant new clothing or change other fields.
import {accountProfileClient,type AccountProfileState} from '../../../src/app/network/account-profile-client.ts'
import {validWardrobe,clothes} from '../../../src/world/wardrobe/player-clothes.ts'
import {startAccountPreview} from '../../../src/app/session/account-preview-entry.ts'
import type {AccountEntryTicket,AccountPreviewAdapter} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const client=accountProfileClient(ticket)
 if((await client.load()).kind!=='loaded')throw Error('Profile unavailable')
 const state=()=>client.snapshot()?.state
 const wardrobe=()=>{const w=state()?.wardrobe;return validWardrobe(w)?w:null}
 const request=async(op:string)=>{
  const r=await fetch('/pilot',{method:'POST',headers:{Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'},body:JSON.stringify({op}),cache:'no-store'})
  if(!r.ok)throw Error('Private preview denied')
  return r.json()
 }
 const adapter:AccountPreviewAdapter={open:async()=>{
  const approved=await request('open')
  return {...approved,transport:{publish:()=>request('publish'),renew:()=>request('renew'),release:async()=>{try{await request('release')}finally{client.close()}},
   events:()=>request('events'),acknowledge:()=>request('ack')},snapshot:()=>request('snapshot')}
 }}
 let worn:{wearing?:number,hat?:number}={}
 const updateWorn=()=>{const w=wardrobe();worn=w?{wearing:w.wearing,hat:w.hat}:{}}
 updateWorn()
 const appearance=()=>worn // Tiny cached appearance, never clone a whole profile per frame.
 const runtime=await startAccountPreview({parent:document.querySelector('main')!,ticket,adapter,appearance})
 const panel=document.createElement('div'),label=document.createElement('label'),outfit=document.createElement('select')
 const localLabel=document.createElement('label'),look=document.createElement('select'),save=document.createElement('button'),status=document.createElement('output')
 panel.style.cssText='position:absolute;left:12px;right:12px;top:48px;background:#fff8e7ee;padding:8px;z-index:5;display:grid;gap:4px;max-width:280px'
 label.textContent='보유 의상 ';localLabel.textContent='이 월드 주민 옷장 선택 (검수) '
 label.append(outfit);localLabel.append(look);save.textContent='저장';status.setAttribute('role','status')
 panel.append(label,localLabel,save,status);document.querySelector('.account-preview-runtime')!.append(panel)
 const refresh=()=>{
  const w=wardrobe(),l=state()?.looks
  outfit.replaceChildren(...(w?.owned??[]).map(i=>new Option(clothes[i]?.name??String(i),String(i),false,w?.wearing===i)))
  look.replaceChildren(...[0,1,2].map(i=>new Option('스타일 '+(i+1),String(i),false,Array.isArray(l)&&l[0]===i)))
  save.disabled=!w||!Array.isArray(l);status.textContent='저장 버전 '+client.snapshot()?.revision
 }
 refresh()
 save.onclick=async()=>{
  const next=client.snapshot()?.state,w=next?.wardrobe,l=next?.looks
  if(!next||!validWardrobe(w)||!Array.isArray(l))return
  save.disabled=outfit.disabled=look.disabled=true
  const result=client.pending()?await client.retry():await client.save({...next,wardrobe:{...w,wearing:Number(outfit.value)},looks:[Number(look.value),...l.slice(1)]} as AccountProfileState)
  if(result.kind==='saved'){updateWorn();refresh();status.textContent='저장 완료 · '+result.profile.revision;outfit.disabled=look.disabled=false}
  else if(result.kind==='retry'){status.textContent='연결 확인 후 다시 저장';save.disabled=false}
  else{status.textContent='저장이 중단되었어요. 재입장해 주세요.'}
 }
 return runtime
}
