import {chart} from '../world/chart.ts'
import {ids,names,type Region} from '../world/terrain.ts'
import {islands} from '../world/islands.ts'
import {islet} from './islets.ts'

export function installChart(select:(i:number)=>void,depart:(alone:boolean)=>void){
 const panel=document.createElement('dialog')
 panel.id='chart'
 panel.setAttribute('aria-label','꾸익 군도 지도')
 const lines=ids.slice(1).map((id,i)=>{
  const {x,y}=chart[id]
  const dx=x-50,dy=y-50,bend=(i%2?1:-1)*6
  return '<path data-path="'+id+'" d="M50 50 Q'+(50+dx*.47-dy*.14+bend*.38)+' '+(50+dy*.44+dx*.14+bend*.26)+' '+x+' '+y+'"/>'
 }).join('')
 panel.innerHTML=`<style>
 #chart{border:5px solid #fff6df;border-radius:22px;background:#fff6df;color:#375949}
 #chart .ocean{background:radial-gradient(ellipse at 48% 46%,#a5d4bd,#62aeb1 75%,#398d9c)}
 #chart .ocean:before{background:repeating-radial-gradient(ellipse at 54% 53%,transparent 0 24px,#edf6df18 25px 26px,transparent 27px 42px);opacity:.8}
 #chart h2{color:#fbf2ce;text-shadow:0 1px #457477;letter-spacing:-.045em;z-index:2}
 #chart .routes{inset:9% 3% 3%}
 #chart .routes>svg{stroke:#eef6d6a8;stroke-dasharray:.35 1.5;stroke-width:.5}
 #chart .routes .active{stroke:#fce2a3;stroke-width:1;stroke-dasharray:.55 .9}
 #chart .routes button{gap:0;min-width:44px;min-height:44px}
 #chart .routes button svg{width:min(16vw,16.5vh,130px);filter:drop-shadow(0 3px 2px #154b5560)}
 #chart .routes strong{font-size:clamp(11px,1.6vw,15px);letter-spacing:-.025em;color:#315f58;background:#fff8e2;border:1px solid #ebd5a8;padding:4px 9px;border-radius:10px;box-shadow:0 2px #286c7355}
 #chart .routes button[aria-pressed=true] strong{background:#235e58;color:#fff8e2;outline:2px solid #ebc477}
 #chart .routes button[aria-pressed=true] svg{transform:scale(1.06) translateY(-3%)}
 #chart .routes button.rival strong{background:#896655;color:#fff8e2}
 #chart .legend{background:#fff6df;border-top:2px solid #e2cd9f;color:#375949}
 #chart .legend span{color:#80613f}
 #chart .legend p{color:#5e6957}
 #chart .go button{border-radius:11px;font-weight:800}
 @media(max-width:550px){#chart .routes button svg{width:min(21vw,11.7vh)}#chart .routes strong{font-size:11px;padding:4px 5px}#chart .routes{inset:10% 2% 2%}}
 @media(max-height:520px){#chart .routes button svg{width:13vh}#chart .routes{inset:11% 3% 3%}#chart .routes strong{font-size:11px}}
</style><div class="ocean">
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
