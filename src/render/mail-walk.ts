import type {Walk} from './autowalk.ts'
import {mailPosts,mailStop,mailboxAt} from '../world/mailbox.ts'
import {seatNames} from './island-storage.ts'
import {envelope} from './stationery.ts'

type Context={
 post:{show:(box:number)=>void}|null,active:()=>0|1,
 walk:Walk,position:()=>{x:number,z:number},notice:(msg:string)=>void,
 reset:()=>void,canGo:()=>boolean
}
export function mailWalk(ctx:Context){
 const panel=document.createElement('dialog')
 panel.id='mailDirections'
 panel.setAttribute('aria-label','우체통 길 찾기')
 const names=seatNames()
 const location=()=>{const {x,z}=ctx.position();return mailboxAt(x,z)}
 function visit(box:number){
  if(ctx.canGo()&&location()===box){ctx.reset();ctx.post?.show(box)}
  else ctx.notice('우체통 앞으로 조금 더 가까이 와 줘.')
 }
 function close(){panel.close();ctx.reset()}
 function show(){
  if(!ctx.post||panel.open)return
  if(!ctx.canGo()){ctx.notice('본섬에서 산책할 때 집 앞 우체통을 찾아가자.');return}
  ctx.reset()
  const seat=ctx.active()
  panel.innerHTML='<h2>어느 우체통으로 갈까?</h2><p>집 앞까지 걸어갈게요.</p>'
  for(const to of ['partner','mine']){
   const btn=document.createElement('button'),box=to==='mine'?seat:1-seat
   btn.dataset.to=to
   btn.innerHTML=envelope+(box===seat?'내 우체통 열기':names[box]+'에게 편지 쓰기')
   btn.onclick=()=>{
    close()
    if(!ctx.canGo()||ctx.active()!==seat)return
    if(location()===box){visit(box);return}
    // Leave space for the other player who just delivered the letter.
    const stop=mailStop(box)
    ctx.walk(box===seat?mailPosts[box]!.x:stop.x,stop.z,()=>{
     if(ctx.active()===seat)visit(box)
    })
   }
   panel.append(btn)
  }
  const cancel=document.createElement('button')
  cancel.textContent='나중에 갈래'
  cancel.onclick=close
  panel.append(cancel)
  panel.showModal()
 }
 if(ctx.post)document.body.append(panel)
 panel.onkeydown=e=>e.stopPropagation()
 panel.oncancel=e=>{e.preventDefault();close()}
 return {show,open:()=>panel.open,nearby(){
  if(!ctx.post)return
  const box=location()
  if(box!==undefined)return {label:box===ctx.active()?'내 우체통 열기':names[box]+'에게 편지 쓰기',run:()=>visit(box)}
 }}
}
