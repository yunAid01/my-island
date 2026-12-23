import {chart} from '../world/chart.ts'
import {ids,names,type Region} from '../world/terrain.ts'
import {islands} from '../world/islands.ts'
import {islet} from './islets.ts'

export function installChart(select:(i:number)=>void,depart:(alone:boolean)=>void){
 const panel=document.createElement('dialog')
 panel.id='chart'
 panel.setAttribute('aria-label','꾸익 군도 지도')
 const lines=ids.slice(1).map(id=>{
  const {x,y}=chart[id]
  return '<path data-path="'+id+'" d="M50 50 Q'+(21+x/2)+' '+(29+y/2)+' '+x+' '+y+'"/>'
 }).join('')
 panel.innerHTML=`<div class="ocean">
 <h2>꾸익 군도</h2><button id="fold" aria-label="지도 닫기">×</button>
 <div class="routes"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg></div></div>
 <div class="legend"><div aria-live="polite"><b></b><span></span><p></p></div>
 <div class="go"><button id="look">지형 보기</button><button id="single">혼자 가기</button><button id="board">같이 가기</button></div></div>`
 document.body.append(panel)
 const routes=panel.querySelector('.routes')!
 const board=panel.querySelector<HTMLButtonElement>('#board')!
 const single=panel.querySelector<HTMLButtonElement>('#single')!
 let picked:Region='home'
 function choose(id:Region){
  picked=id
  const entry=chart[id]
  panel.querySelector('b')!.textContent=names[ids.indexOf(id)]!
  panel.querySelector('span')!.textContent=id==='home'?'본섬 · 생활과 축제의 중심':islands[id].ride+(entry.related?'  ·  단서 ↔ '+names[ids.indexOf(entry.related)]:'')
  panel.querySelector('p')!.textContent=entry.line
  single.disabled=board.disabled=id==='home'
  routes.querySelectorAll('button').forEach(b=>{
   b.setAttribute('aria-pressed',String(b.dataset.id===id))
   b.classList.toggle('rival',b.dataset.id===entry.related)
  })
  routes.querySelectorAll('path[data-path]').forEach(p=>p.classList.toggle('active',p.getAttribute('data-path')===id))
 }
 for(const id of ids){
  const b=document.createElement('button')
  b.dataset.id=id
  b.style.left=chart[id].x+'%'
  b.style.top=chart[id].y+'%'
  if(id==='home')b.style.filter='drop-shadow(0 0 7px #fff4a5)'
  b.innerHTML=islet(id)+'<strong>'+names[ids.indexOf(id)]+'</strong>'
  b.onclick=()=>choose(id)
  routes.append(b)
 }
 panel.querySelector<HTMLButtonElement>('#fold')!.onclick=()=>panel.close()
 panel.querySelector<HTMLButtonElement>('#look')!.onclick=()=>{panel.close();select(ids.indexOf(picked))}
 board.onclick=()=>{panel.close();select(ids.indexOf(picked));depart(false)}
 single.onclick=()=>{panel.close();select(ids.indexOf(picked));depart(true)}
 return {show:(id:Region)=>{choose(id);panel.showModal()},opened:()=>panel.open}
}
