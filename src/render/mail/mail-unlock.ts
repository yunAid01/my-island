import {add,button} from './mail-dom.ts'
export const mailProofRequired='mail-proof-required'
type Send=(body:object,proof?:string)=>Promise<Response>
type Prompt=()=>Promise<string|null>
// Memory is tied to this authenticated store instance, never persistent storage.
// Only a specific challenge prompts. A normal authorization error never asks.
export function mailSession(send:Send,ask:Prompt){
 let proof:string|undefined
 let asking:Promise<string|null>|undefined
 async function challenged(res:Response){
  if(res.status!==403)return false
  try{return (await res.clone().json()).code===mailProofRequired}catch{return false}
 }
 return async(body:object)=>{
  const res=await send(body,proof)
  if(res.status===401)proof=undefined
  if(!await challenged(res))return res
  proof=undefined
  asking??=ask().finally(()=>{asking=undefined})
  const next=await asking
  if(!next)throw Error('편지함 잠금 해제를 취소했어요.')
  const retry=await send(body,next)
  if(await challenged(retry))throw Error('개인 편지함 암호가 맞지 않아요. 다시 시도해 주세요.')
  if(retry.ok)proof=next
  return retry
 }
}
const css='#mailUnlock{width:min(365px,90vw);box-sizing:border-box;border:2px solid #e5c9a2;border-radius:18px;background:#fffaf0;color:#62422f;padding:22px;box-shadow:0 9px 28px #2c352b60}#mailUnlock::backdrop{background:#20393388}#mailUnlock h2{margin:0;color:#286f60;font-size:19px}#mailUnlock p{font-size:14px;line-height:1.5}#mailUnlock input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #baa17d;border-radius:8px;font-size:16px}#mailUnlock .row{display:flex;justify-content:end;gap:8px;margin-top:15px}#mailUnlock button{padding:10px 16px;border:0;border-radius:10px;min-height:44px;background:#dfcfaf;color:#62422f}#mailUnlock button:last-child{background:#237564;color:#fff}#mailUnlock output{font-size:13px;color:#a04442}'
export function promptMailProof():Promise<string|null>{
 return new Promise(resolve=>{
  const modal=add(document.body,'dialog');modal.id='mailUnlock'
  const style=add(document.head,'style','',css)
  modal.setAttribute('aria-labelledby','mailUnlockTitle')
  const title=add(modal,'h2','','개인 편지함 열기');title.id='mailUnlockTitle'
  add(modal,'p','','게임 입장 암호와 다른, 나만의 편지함 암호를 입력해 주세요. 이 페이지를 닫으면 다시 입력해야 해요.')
  const label=add(modal,'label','','개인 편지함 암호');label.htmlFor='mailUnlockInput'
  const input=add(modal,'input');input.id='mailUnlockInput';input.type='password'
  input.autocomplete='off';input.spellcheck=false;input.maxLength=128
  input.setAttribute('autocapitalize','none')
  const status=add(modal,'output');status.setAttribute('aria-live','polite')
  const row=add(modal,'div','row')
  let done=false
  function finish(value:string|null){
   if(done)return
   done=true;input.value=''
   modal.close();modal.remove();style.remove();resolve(value)
  }
  function submit(){
   if(input.value.length<32||input.value.length>128){status.textContent='개별 발급받은 긴 암호를 입력해 주세요.';return}
   finish(input.value)
  }
  button(row,'취소',()=>finish(null));button(row,'열기',submit)
  modal.oncancel=e=>{e.preventDefault();finish(null)}
  modal.onclose=()=>finish(null)
  modal.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===input){e.preventDefault();submit()}}
  modal.showModal();input.focus()
 })
}
