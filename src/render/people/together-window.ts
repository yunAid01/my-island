/** The chat inside the waiting window; `leave` hands an unfinished line on. */
export type WaitingTalk=(dialog:HTMLDialogElement)=>{leave:()=>void}

/** The one window of a trip together: invitation, waiting room and refusals. */
export function togetherWindow(reset:()=>void,title:()=>string,urgent:()=>boolean,talk?:WaitingTalk){
 const dialog=document.createElement('dialog')
 dialog.id='together'
 dialog.innerHTML='<b tabindex="-1"></b><p></p><button>같이 가기</button> <button>취소</button>'
 document.body.append(dialog)
 const yes=dialog.querySelector('button')!,no=dialog.querySelectorAll('button')[1]!
 const label=dialog.querySelector('p')!,head=dialog.querySelector('b')!,strip=talk?.(dialog)
 let due=false
 const chatting=()=>(document.getElementById('chatPanel') as HTMLDialogElement|null)?.open===true
 function write(text:string,choice='',refuse='취소'){
  for(const [e,s] of [[head,title()],[label,text],[yes,choice||'같이 가기'],[no,refuse]] as const)if(e.textContent!==s)e.textContent=s
  if(yes.hidden!==!choice)yes.hidden=!choice
 }
 // Somebody typing in the chat finishes first; only an invitation cannot wait.
 function raise(){
  const typing=chatting()
  if(!due||dialog.open||typing&&!urgent())return
  due=false;reset();dialog.showModal()
  if(typing)head.focus()
 }
 return {dialog,yes,no,write,raise,
  up:()=>dialog.open||due,
  show(text:string,choice='',refuse?:string){write(text,choice,refuse);due=!dialog.open;raise()},
  shut(){due=false;if(dialog.open){dialog.close();strip?.leave()}}
 }
}
