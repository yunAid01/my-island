import {menuPhoto} from '../../render/icons/menu-photo.ts'
import {memberFetch} from '../../render/hud/session-over.ts'
import {cleanMessage,messageMax,partNames,stateNames,type Part,type SentReport} from '../../world/bug-box/report.js'
import {sheetLook} from './look.ts'

export type BugBox={show:()=>void}
const refusal:Record<number,string>={
 429:'한 시간에 10번까지 보낼 수 있어요. 조금 뒤에 다시 보내 주세요.',
 501:'신고함을 준비하는 중이에요. 적은 글은 그대로 둘게요.'
}
export function bugBox({token,where}:{token:string,where:()=>string}):BugBox{
 const dialog=document.createElement('dialog');dialog.id='bugBox';dialog.setAttribute('aria-labelledby','bugTitle')
 dialog.innerHTML=`<style>${sheetLook}</style><form>
  <div class="islandPageTitle"><h2 id="bugTitle">${menuPhoto('bug0')}버그 신고</h2><button type="button" class="shut" aria-label="닫기">×</button></div>
  <fieldset><legend>어떤 부분이 문제예요?</legend>${Object.entries(partNames).map(([id,name])=>`<label><input type="radio" name="part" value="${id}" required><span>${name}</span></label>`).join('')}</fieldset>
  <label class="words" for="bugWords">무슨 일이 있었는지 적어 주세요</label>
  <textarea id="bugWords" maxlength="${messageMax}" rows="5" required placeholder="예: 낚시하다가 화면이 멈췄어요"></textarea>
  <p class="about"></p><p class="answer" role="status"></p>
  <button type="submit" class="send">보내기</button></form>
  <section hidden><h3>내가 보낸 신고</h3><ul></ul></section>`
 document.body.append(dialog)
 const find=<E extends Element>(q:string)=>dialog.querySelector<E>(q)!
 const form=find<HTMLFormElement>('form'),words=find<HTMLTextAreaElement>('textarea'),answer=find<HTMLElement>('.answer'),send=find<HTMLButtonElement>('.send'),mine=find<HTMLElement>('section')
 const ask=(body:object)=>memberFetch(token,'/api/admin',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
 // How far each earlier report has come, so nobody has to ask.
 async function look(){
  const reply=await ask({op:'my-bugs'}).catch(()=>undefined)
  if(!reply?.ok)return
  const list=await reply.json() as SentReport[]
  mine.hidden=!list.length
  mine.querySelector('ul')!.replaceChildren(...list.map(r=>{
   const row=document.createElement('li'),text=document.createElement('span'),state=document.createElement('b')
   text.textContent=r.message;state.textContent=stateNames[r.state];state.dataset.state=r.state
   row.append(text,state);return row
  }))
 }
 let at=''
 find<HTMLButtonElement>('.shut').onclick=()=>dialog.close()
 form.onsubmit=async event=>{
  event.preventDefault()
  const message=cleanMessage(words.value),part=new FormData(form).get('part') as Part
  if(message.length<2){answer.textContent='무슨 일이 있었는지 조금만 더 적어 주세요.';words.focus();return}
  send.disabled=true;answer.textContent='보내고 있어요…'
  const reply=await ask({op:'bug',part,message,place:at}).catch(()=>undefined)
  send.disabled=false
  if(reply?.ok){words.value='';answer.textContent='잘 받았어요. 고치면 아래에 표시할게요. 고마워요!';void look()}
  // What was written stays, so nothing has to be typed twice.
  else answer.textContent=refusal[reply?.status??0]??'보내지 못했어요. 적은 글은 그대로 있으니 잠시 뒤에 다시 눌러 주세요.'
 }
 return {show(){
  if(dialog.open)return
  at=where();answer.textContent=''
  // Opened from the card of web/error-card.js: its number goes first.
  const button=document.getElementById('bugReport'),fault=button?.dataset.fault
  if(fault&&!words.value)words.value='오류 번호 '+fault+': '
  if(button)delete button.dataset.fault
  find<HTMLElement>('.about').textContent='이름, 지금 있는 곳('+at+'), 기기 종류가 함께 가요.'
  dialog.showModal();void look()
 }}
}
