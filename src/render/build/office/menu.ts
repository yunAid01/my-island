import {isWork,order,owned,workCode,workLimit,works} from '../../../world/build/works.ts'
import type {Settlement} from '../../../world/land/settlement.ts'
import {piecePhoto} from '../models.ts'
import {css} from './menu-style.ts'

const num=(n:number)=>n.toLocaleString('ko-KR')
const hello=['어서 와! 섬에 뭘 지어 볼까?','기둥은 바닥까지, 못은 두 번씩! 그게 꾸익 건설이야.','설계도는 다 그려 뒀어. 고르기만 해!']
type Context={state:()=>Settlement,placed:(code:number)=>number,save:()=>boolean,locked:()=>boolean,reset:()=>void,build:()=>void,room:()=>boolean}
// The order book on the counter of 꾸익 건설.
export function orderMenu(ctx:Context){
 const panel=document.createElement('dialog');panel.id='workOrder';panel.setAttribute('aria-labelledby','workOrderTitle')
 panel.innerHTML='<style>'+css+'</style><div class="front"><h2 id="workOrderTitle">꾸익 건설</h2><span class="purse miles"></span><span class="purse wood"></span><button data-close>닫기</button></div><div class="stripe"></div><div class="shelf">'+
  works.map((w,i)=>'<div class="card"><i></i><div><b>'+w.name+'</b><p>'+w.say+'</p><p>'+w.use+'.</p></div><div class="deal"><div class="cost"></div><button data-order="'+i+'">주문하기</button></div></div>').join('')+
  '</div><div class="foot"><p role="status"></p><button data-build>내 섬에 짓기</button></div>'
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!,cards=[...panel.querySelectorAll<HTMLElement>('.card')]
 let visits=0
 const chip=(text:string,kind:string,short=false)=>{const s=document.createElement('span');s.className=kind+(short?' short':'');s.textContent=text;return s}
 function paint(message?:string){
  const s=ctx.state()
  get('.purse.miles').textContent=num(s.miles);get('.purse.wood').textContent='목재 '+s.wood
  cards.forEach((card,i)=>{
   const w=works[i]!,code=workCode+i,own=owned(s,code),up=ctx.placed(code)
   card.querySelector('.cost')!.replaceChildren(chip(num(w.miles),'miles',s.miles<w.miles),chip('목재 '+w.wood,'timber',s.wood<w.wood),...own?[chip(up?'섬에 '+up+' · 보관 '+Math.max(0,own-up):'보관 '+own,'own')]:[])
   card.querySelector<HTMLButtonElement>('button')!.disabled=ctx.locked()||own>=workLimit||s.miles<w.miles||s.wood<w.wood
   const frame=card.querySelector('i')!;if(!frame.firstChild)frame.innerHTML=piecePhoto(code)
  })
  const ready=works.some((_,i)=>owned(s,workCode+i)>ctx.placed(workCode+i))
  get<HTMLButtonElement>('[data-build]').disabled=!ready||!ctx.room()
  if(message!==undefined)get('.foot p').textContent=message
 }
 for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-order]'))b.onclick=()=>{
  if(ctx.locked())return paint('저장 상태를 먼저 확인해 줘.')
  const code=workCode+Number(b.dataset.order),error=isWork(code)?order(ctx.state(),code):'지금은 지을 수 없어.'
  if(error)return paint(error)
  const kept=ctx.save()
  paint(kept?works[code-workCode]!.name+' 준비 완료! 내 섬에 짓기를 눌러 자리를 골라 줘.':'저장할 수 없어 이번 접속 동안만 유지돼.')
 }
 get('[data-build]').onclick=()=>{panel.close();ctx.build()}
 get('[data-close]').onclick=()=>panel.close()
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 return {open:()=>panel.open,show(){if(panel.open)return;ctx.reset();panel.showModal();paint(hello[visits++%hello.length])}}
}
