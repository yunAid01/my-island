import {mailStyle,type MailStyle} from '../world/mail-style.js'
type Letter={id:string,role:number,to:number,text:string,time:number,style?:MailStyle}
const offline='마을 우체국에 연결하지 못했어. 잠시 뒤에 다시 시도해 줘.'
export function villagePost(token:string){
 let pending:{op:string,text:string,to:number,id:string,style?:MailStyle}|undefined
 async function call(body:object){
  if(!token)throw Error('서버 저장이 연결된 섬에서 편지를 보낼 수 있어.')
  let res:Response
  try{
   res=await fetch('/api/profile',{method:'POST',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
    body:JSON.stringify(body),signal:AbortSignal.timeout(11000)})
  }catch{throw Error(offline)}
  if(res.status===401)throw Error('입장 시간이 만료됐어. 섬에 다시 들어와 줘.')
  if(res.status===422)throw Error('보낸 편지가 20통이야. 내 우체통에서 오래된 편지를 지워 줘.')
  if(res.status===400)throw Error('받는 사람과 편지 내용을 확인해 줘.')
  if(!res.ok)throw Error(offline)
  return res.json()
 }
 async function send(text:string,to:number,style?:MailStyle){
  text=text.trim()
  if(!pending||pending.text!==text||pending.to!==to||mailStyle(pending.style)!==mailStyle(style))pending={op:'villageSend',text,to,id:crypto.randomUUID(),...(style&&style!=='cream'?{style}:{})}
  const sent=pending
  const reply=await call(sent)
  if(!reply?.ok)throw Error(offline)
  if(pending===sent)pending=undefined
  return ''
 }
 return {async send(text:string,to:number,style?:MailStyle){
  try{return await send(text,to,style)}catch(e){return e instanceof Error?e.message:offline}
 },async read():Promise<{letters:Letter[]}>{
  const reply=await call({op:'villageRead'})
  if(!Array.isArray(reply?.letters))throw Error(offline)
  return reply
 },async remove(id:string){
  const reply=await call({op:'villageRemove',id})
  return reply?.ok?'':offline
 }}
}
