import {worldNames as mailNames} from '../online/island-storage.ts'
import {memberWorld} from '../../world/homes/house-lots.ts'
import type {Walk} from '../hud/autowalk.ts'
import {allMailPosts,mailStop,mailboxAt} from '../../world/mail/mailbox.ts'
import {envelope,privateSeal} from './stationery.ts'

type Context={
 post:{show:(box:number,secret?:boolean)=>void}|null,active:()=>number,full?:boolean,
 walk:Walk,position:()=>{x:number,z:number},notice:(msg:string)=>void,
 reset:()=>void,canGo:()=>boolean
}
// Only the original couple has a private post office.
const owner=(n:number)=>!memberWorld()&&(n===0||n===1)
export function mailWalk(ctx:Context){
 const panel=document.createElement('dialog')
 panel.id='mailDirections'
 panel.setAttribute('aria-label','우체통 길 찾기')
 const location=()=>{const {x,z}=ctx.position();return mailboxAt(x,z,!!ctx.full)}
 function visit(box:number,secret=false){
  if(secret&&(!ctx.full||!owner(ctx.active())||!owner(box)))return
  if(ctx.canGo()&&location()===box){
   ctx.reset()
   ctx.post?.show(box,secret)
  }else ctx.notice('우체통 앞으로 조금 더 가까이 와 줘.')
 }
 function close(){
  panel.close()
  panel.replaceChildren()
  ctx.reset()
 }
 function show(){
  if(!ctx.post||panel.open)return
  if(!ctx.canGo()){ctx.notice('본섬에서 산책할 때 집 앞 우체통을 찾아가자.');return}
  ctx.reset()
  const seat=ctx.active()
  if(!mailNames[seat]||(!ctx.full&&!owner(seat)))return
  panel.innerHTML='<h2>어느 우체통으로 갈까?</h2><p>집 앞까지 걸어갈게요.</p>'
  function route(parent:HTMLElement,box:number,secret=false){
   const btn=document.createElement('button')
   btn.type='button'
   btn.onclick=()=>{
    close()
    if(!ctx.canGo()||ctx.active()!==seat)return
    if(location()===box){visit(box,secret);return}
    // Stand slightly to one side when delivering to another player's home.
    const stop=mailStop(box)
    ctx.walk(box===seat?allMailPosts[box]!.x:stop.x,stop.z,()=>{
     if(ctx.active()===seat)visit(box,secret)
    })
   }
   parent.append(btn)
   return btn
  }
  if(ctx.full){
   const addresses=document.createElement('div')
   addresses.className='addresses'
   for(const [box,name] of mailNames.entries()){
    const btn=route(addresses,box)
    btn.dataset.box=String(box)
    if(box===seat)btn.className='mine'
    btn.innerHTML=envelope+'<strong>'+name+'</strong><small>'+(box===seat?'내 우체통 열기':'편지 쓰기')+'</small>'
   }
   panel.append(addresses)
   if(owner(seat)){
    const office=document.createElement('section')
    office.className='privatePost'
    office.setAttribute('aria-label','둘만의 비밀 우체국')
    office.innerHTML='<h3>'+privateSeal+'둘만의 비밀 우체국</h3>'
    const inbox=route(office,seat,true),write=route(office,1-seat,true)
    inbox.dataset.secret='mine';inbox.textContent='비밀 편지함 열기'
    write.dataset.secret='partner';write.textContent=mailNames[1-seat]+'에게 쓰기'
    panel.append(office)
   }
  }else{
   for(const to of ['partner','mine']){
    const box=to==='mine'?seat:1-seat
    const btn=route(panel,box)
    btn.dataset.to=to
    btn.innerHTML=envelope+(box===seat?'내 우체통 열기':mailNames[box]+'에게 편지 쓰기')
   }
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
  if(box!==undefined)return {label:box===ctx.active()?'내 우체통 열기':mailNames[box]+'에게 편지 쓰기',run:()=>visit(box)}
 }}
}
