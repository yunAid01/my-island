import {buyHammer,hammerKinds,heldHammer,holdHammer,ownsHammer,refundHammers} from '../../world/monsters/hammer-kinds.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {hammerDemo,hammerPhotos} from './demo.ts'
import {css} from './style.ts'

const num=(n:number)=>n.toLocaleString('ko-KR')
const hello=['어서 와! 때려도 안 아픈 망치만 팔아. 내가 직접 맞아 봤거든.','오래 누를수록 커져. 진짜로!','망치마다 휘두르는 법이 달라. 하나씩 눌러 봐.','새로 만든 특별 망치 봤어? 아래쪽에 있어. 내 자랑이야.']
type Context={state:()=>Settlement,save:()=>unknown,locked:()=>boolean}
export function hammerMenu(ctx:Context){
 const panel=document.createElement('dialog');panel.id='hammerMenu';panel.setAttribute('aria-labelledby','hammerMenuTitle')
 panel.innerHTML='<style>'+css+'</style><div class="front"><h2 id="hammerMenuTitle">뿅뿅 망치 가게</h2><span class="purse"></span><button data-close>닫기</button></div><div class="stage"><p></p></div><div class="shelf">'+
  hammerKinds.map((h,i)=>'<div class="card" data-kind="'+i+'"><i></i><div><small>'+h.island+'</small><b>'+h.name+'</b></div><div class="deal"><span class="cost">'+num(h.miles)+'</span><button></button></div></div>').join('')+
  '</div><p class="keeper" role="status"></p>'
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!,cards=[...panel.querySelectorAll<HTMLElement>('.card')]
 let photo:ReturnType<typeof hammerPhotos>|undefined,demo:ReturnType<typeof hammerDemo>|undefined,look=0,since=0,visits=0
 function paint(message?:string){
  const s=ctx.state(),held=heldHammer(s),locked=ctx.locked()
  get('.purse').textContent=num(s.miles)
  get('.stage p').textContent=hammerKinds[look]!.say
  cards.forEach((card,i)=>{
   const own=ownsHammer(s,i),short=s.miles<hammerKinds[i]!.miles,b=card.querySelector('button')!,cost=card.querySelector<HTMLElement>('.cost')!
   card.dataset.look=String(i===look);card.dataset.on=String(i===held)
   cost.hidden=own;cost.classList.toggle('short',short)
   b.textContent=own?i===held?'들고 있어':'이걸로 들기':'사기';b.disabled=locked||(own?i===held:short)
  })
  if(message!==undefined)get('.keeper').textContent=message
 }
 function choose(kind:number,message?:string){if(look!==kind){look=kind;since=performance.now()}paint(message)}
 cards.forEach((card,i)=>{
  card.onclick=()=>choose(i)
  card.querySelector('button')!.onclick=e=>{
   e.stopPropagation()
   if(ctx.locked())return paint('저장 상태를 먼저 확인해 줘.')
   const s=ctx.state(),name=hammerKinds[i]!.name,bought=!ownsHammer(s,i)
   if(!(bought?buyHammer(s,i):holdHammer(s,i)))return paint('지금은 바꿀 수 없어.')
   ctx.save();choose(i,name+(bought?', 이제 네 거야! 친구 옆에서 꾹 눌러 봐.':'로 바꿔 들었어.'))
  }
 })
 // The show runs only while the counter is open.
 function play(now:number){
  if(!panel.open)return
  demo!.draw(look,(now-since)/1000);requestAnimationFrame(play)
 }
 get('[data-close]').onclick=()=>panel.close()
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 return {open:()=>panel.open,show(kind?:number){
  if(panel.open)return
  if(!demo){demo=hammerDemo(innerWidth<=620);get('.stage').prepend(demo.canvas)}
  if(!photo){photo=hammerPhotos();cards.forEach((card,i)=>card.querySelector('i')!.append(photo!(i)))}
  const back=ctx.locked()?0:refundHammers(ctx.state());if(back)ctx.save()
  panel.showModal();look=-1;choose(kind??heldHammer(ctx.state()),back?'망치값을 내렸어! 전에 더 낸 '+num(back)+'마일은 돌려줄게.':hello[visits++%hello.length])
  const at=cards[look]!;at.scrollIntoView({block:'nearest'});(at.querySelector<HTMLButtonElement>('button:not(:disabled)')??get<HTMLButtonElement>('[data-close]')).focus({preventScroll:true})
  requestAnimationFrame(play)
 }}
}
