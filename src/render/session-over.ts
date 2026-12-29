// The four worlds allow one place per account. Once the server says this page
// lost it, nothing here may save or speak for the account any more.
export type Ending='elsewhere'|'expired'
export const endingText:Record<Ending,string>={
 elsewhere:'다른 곳에서 이 계정으로 로그인해서 여기서는 연결이 끝났어요.',
 expired:'로그인한 지 하루가 지나 연결이 끝났어요.'
}
let ending:Ending|undefined
const waiting=new Set<(why:Ending)=>void>()
export const memberToken=(token:string)=>token.startsWith('f1.')
export const sessionOver=()=>ending
export function onSessionOver(run:(why:Ending)=>void){
 if(ending)run(ending);else waiting.add(run)
 return ()=>{waiting.delete(run)}
}
function notice(why:Ending){
 if(typeof document==='undefined'||!document.body)return
 const box=document.createElement('div'),text=document.createElement('p'),again=document.createElement('button')
 box.id='loginAgain';box.setAttribute('role','alertdialog');box.setAttribute('aria-labelledby','loginAgainText')
 box.style.cssText='position:fixed;inset:0;z-index:9000;display:grid;place-content:center;gap:14px;justify-items:center;padding:24px;background:#12332fcc;color:#fffbea;text-align:center;font-size:17px'
 text.id='loginAgainText';text.style.margin='0'
 text.textContent=endingText[why]+' 지금부터는 저장되지 않으니 다시 로그인해 주세요.'
 again.type='button';again.style.color='#3e382c';again.textContent='다시 로그인하기';again.onclick=()=>location.reload()
 box.append(text,again)
 // An open dialog sits above the page, so the notice must be one too.
 const dialog=document.createElement('dialog')
 dialog.style.cssText='border:0;padding:0;background:none'
 dialog.oncancel=e=>e.preventDefault()
 dialog.append(box);document.body.append(dialog);dialog.showModal?.();again.focus()
}
export function endSession(why:Ending){
 if(ending)return
 ending=why
 for(const run of [...waiting])run(why)
 waiting.clear();notice(why)
}
// 409 alone still means "somebody saved first"; only this code ends a session.
export async function endingOf(res:Response):Promise<Ending|undefined>{
 if(res.status===401)return 'expired'
 if(res.status!==409)return
 try{return (await res.clone().json())?.code==='session'?'elsewhere':undefined}catch{return}
}
export async function memberFetch(token:string,url:string,init:RequestInit){
 const four=memberToken(token)
 if(four&&ending)throw Error('expired')
 const res=await fetch(url,init)
 if(four){const why=await endingOf(res);if(why)endSession(why)}
 return res
}
