import {hwatu,startGostop,scoreGostop,playGostop,gostopView,gostopLegal,gostopBot,type GostopState,type GostopAction,type Hwatu} from '../world/gostop.ts'
import {boksulCardArt} from './standard-card-board.ts'
const names=['소나무','매화','벚꽃','등나무','창포','모란','싸리','달','국화','단풍','오동','비']
const tones=['#397764','#a74464','#cb6482','#8865a6','#447ba8','#af5269','#81764e','#394f87','#aa8137','#b85f38','#64794e','#62788c']
const kinds={bright:'광',animal:'열끗',ribbon:'띠',plain:'피'}
const accents=['✿','✦','❀','◆','❋','❁','✿','☾','✺','❦','◇','☂']
const style=`
#gostopRoom{width:min(920px,calc(100vw - 20px));max-height:90dvh;overflow:auto;border:4px solid #b18255;border-radius:26px;background:#fff3da;color:#284c43;padding:clamp(10px,2vw,22px);font:inherit;box-shadow:0 18px 70px #203c3766}
#gostopRoom::backdrop{background:#17382eaa}
#gostopRoom header{display:flex;gap:10px;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:2;background:#fff3da;padding:5px 0}
#gostopRoom h2,#gostopRoom h3,#gostopRoom p{margin:0 0 8px}#gostopRoom h2 small{display:block;color:#92684c;font-size:.6em}
#gostopRoom button{border:1px solid #356f5d;border-radius:12px;background:#478e78;color:#fff9e9;font:inherit;font-weight:700;min-height:40px;padding:8px 13px;cursor:pointer}
#gostopRoom button:disabled{opacity:.55;cursor:default}
#gostopRoom button:focus-visible{outline:3px solid #e3ac43;outline-offset:2px}
#gostopRoom .gs-menu{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin:18px 0}
#gostopRoom .gs-scores{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));margin:10px 0}
#gostopRoom .gs-seat{background:#f1e3c4;border:2px solid transparent;border-radius:14px;padding:10px;font-size:13px}
#gostopRoom .gs-seat.active{border-color:#c88a37;background:#ffedb7}
#gostopRoom .gs-seat strong{display:block;font-size:16px}
#gostopRoom .gs-seat small{display:block;line-height:1.45}
#gostopRoom .gs-felt{border:6px solid #a7764d;background:radial-gradient(ellipse at top,#3f987b,#21604f);border-radius:20px;color:#fff4d6;padding:12px;box-shadow:inset 0 4px 12px #0c4537aa}
#gostopRoom .gs-hand{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0 12px;align-items:center}
#gostopRoom .gs-card{box-sizing:border-box;position:relative;display:grid;grid-template-rows:17px 1fr 17px;place-items:center;gap:1px;flex:none;width:clamp(47px,8vw,66px);height:clamp(76px,12vw,100px);padding:3px;border:2px solid var(--tone);border-radius:8px;background:linear-gradient(165deg,#fffaf0,#efe4cc);box-shadow:0 3px 0 #9c8263,0 5px 9px #0d372c55;color:var(--tone);font-size:11px;line-height:1}
#gostopRoom .gs-card b,#gostopRoom .gs-card small{z-index:1;white-space:nowrap;font-size:inherit}
#gostopRoom .gs-card svg{width:100%;height:100%;max-height:54px;z-index:1}
#gostopRoom .gs-card i{position:absolute;font-style:normal;font-size:40px;opacity:.17;color:var(--tone)}
#gostopRoom .gs-card:not(:disabled):is(button):hover{transform:translateY(-3px);box-shadow:0 0 0 3px #f3d36a,0 5px 9px #0d372c55}
#gostopRoom .gs-status{font-weight:bold;padding:12px 0 4px}
#gostopRoom .gs-pass{padding:25px;text-align:center;background:#f1e2bd;border-radius:13px}
#gostopRoom .gs-actions{display:flex;flex-wrap:wrap;gap:8px}
#gostopRoom details{background:#f5e6c7;border-radius:12px;padding:10px;margin:10px 0;font-size:13px;line-height:1.55}
#gostopRoom summary{cursor:pointer;font-weight:700}
#gostopRoom .gs-card[data-bright]{border-color:#b78632;color:#ad6c24;background:linear-gradient(165deg,#fffdf1,#f7df93)}
@media(max-width:450px){#gostopRoom .gs-scores{grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:4px}#gostopRoom .gs-seat{padding:5px}#gostopRoom .gs-hand{gap:5px}#gostopRoom .gs-felt{padding:7px;border-width:4px}}
`
const rules='<details><summary>규칙 안내원 조다현 · 우리 섬 고스톱 규칙</summary><p>복슬이 화투 48장(12개월마다 4장). 맞고는 2인 7점, 고스톱은 3인 3점부터 고/스톱을 선택해요. 손패 한 장을 내고 산패 한 장을 뒤집어요. 같은 달이 한 장이면 가져오고, 두 장이면 선택, 세 장이면 모두 가져와요. 없으면 바닥에 남겨요.</p><p>광: 3광 3점(비광 포함 2점), 4광 4점, 5광 15점. 열끗·띠는 각각 5장부터 1점씩, 고도리 5점, 홍단·초단·청단 각각 3점. 피는 10장부터 1점씩, 쌍피는 2장으로 계산해요. 고는 점수가 다시 오를 때 다음 선택을 하고 스톱 시 고 1회당 1점을 더해요.</p><p>간편판: 총통, 폭탄, 흔들기, 뻑, 보너스피, 피박·광박 및 배수 규칙은 생략돼요. 끝까지 스톱하지 않으면 나가리. 점수 기록만 있고 돈·마일리지·베팅·교환 보상은 없어요.</p></details>'
function cardArt(c:Hwatu){
 return '<b>'+c.month+'월</b><i aria-hidden="true">'+accents[c.month-1]+'</i>'+
  boksulCardArt({suit:['H','D','C','S'][Math.floor((c.month-1)/3)]! as 'H'|'D'|'C'|'S',rank:c.id%13+1})+
  '<small>'+ (c.double?'쌍피':c.bird?'고도리':c.ribbon==='red'?'홍단':c.ribbon==='grass'?'초단':c.ribbon==='blue'?'청단':kinds[c.kind])+'</small>'
}
export function cardNode(id:number,action?:()=>void){
 const c=hwatu[id]!,node=document.createElement(action?'button':'span')
 node.className='gs-card';node.style.setProperty('--tone',tones[c.month-1]!)
 node.setAttribute('aria-label',c.month+'월 '+names[c.month-1]+' '+(c.double?'쌍피':kinds[c.kind]));node.title=node.getAttribute('aria-label')!
 if(c.kind==='bright')node.setAttribute('data-bright','')
 node.innerHTML=cardArt(c)
 if(action&&node instanceof HTMLButtonElement){node.type='button';node.onclick=action}
 return node
}
export function gostopRoom(openOnline?:()=>void){
 const dialog=document.createElement('dialog');dialog.id='gostopRoom';dialog.setAttribute('aria-labelledby','gsTitle')
 dialog.innerHTML='<style>'+style+'</style><header><h2 id="gsTitle"><small>꾸버랜드 · 복슬이 카드방</small>복슬이 화투</h2><button data-exit aria-label="닫기">닫기 ×</button></header><main></main>'+rules
 document.body.append(dialog)
 const content=dialog.querySelector('main')!
 let g:GostopState|null=null,humans=1,visible=-1,timer=0
 const name=(i:number)=>i<humans?('참가자 '+(i+1)):('복슬봇 '+(i-humans+1))
 function button(label:string,action:()=>void){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;return b}
 function close(){clearTimeout(timer);g=null;visible=-1;dialog.close()}
 function menu(){
  clearTimeout(timer);g=null;visible=-1
  content.innerHTML='<p>복슬이와 사계절을 담은 화투 한 판! 같은 기기에서 손패를 가리며 교대하거나 복슬봇과 즐겨요.</p><div class="gs-menu"></div>'
  const grid=content.querySelector('.gs-menu')!
  if(openOnline)grid.append(button('온라인 친구와 · 서로 다른 기기',()=>{close();openOnline()}))
  for(const n of [2,3] as const)for(const h of [1,n])grid.append(button((n===2?'맞고 · 2인':'고스톱 · 3인')+(h===1?' · 복슬봇과':' · 번갈아 하기'),()=>{
   humans=h;visible=h===1?0:-1;g=startGostop(n);render()
  }))
 }
 function dispatch(a:GostopAction){
  if(!g)return
  const old=g.turn,next=playGostop(g,old,a)
  if(!next)return
  g=next
  if(humans>1&&old!==g.turn)visible=-1
  render()
 }
 function row(title:string,cards:number[],action?: (id:number)=>void,legal:number[]=[]){
  const section=document.createElement('section'),heading=document.createElement('h3'),hand=document.createElement('div')
  heading.textContent=title;hand.className='gs-hand'
  for(const id of cards)hand.append(cardNode(id,action&&legal.includes(id)?()=>action(id):undefined))
  if(!cards.length)hand.append('없어요.')
  section.append(heading,hand);return section
 }
 function render(){
  if(!dialog.open||!g)return
  clearTimeout(timer)
  const v=gostopView(g,visible===g.turn?visible:-1),active=v.turn<humans,ended=v.phase==='ended'
  const score=document.createElement('div');score.className='gs-scores'
  v.captured.forEach((cards,i)=>{
   const s=scoreGostop(cards),seat=document.createElement('div')
   seat.className='gs-seat'+(!ended&&v.turn===i?' active':'')
   seat.innerHTML='<strong>'+name(i)+'</strong><b>'+s.total+'점</b><small>손패 '+v.handCounts[i]+'장 · 고 '+v.go[i]+'회</small><small>광 '+s.brightCount+' · 열끗 '+s.animalCount+' · 띠 '+s.ribbonCount+' · 피 '+s.plainCount+'</small><small>광 '+s.bright+'점 · 열끗 '+s.animal+'점 · 띠 '+s.ribbon+'점 · 피 '+s.plain+'점</small>'
   score.append(seat)
  })
  const info=document.createElement('p');info.className='gs-status';info.setAttribute('role','status')
  info.textContent=ended?(v.winner===null?'나가리 · 무승부':name(v.winner)+' 승리 · 최종 '+v.points+'점'):name(v.turn)+' 차례 · '+v.message
  const felt=document.createElement('div');felt.className='gs-felt'
  const actions=gostopLegal(g,v.turn),canAct=active&&visible===v.turn&&!ended
  const legal=actions.filter(a=>a.type==='match').map(a=>'card'in a?a.card:-1)
  felt.append(row('바닥패 · 산패 '+v.stockCount+'장',v.table,canAct?id=>dispatch({type:'match',card:id}):undefined,legal))
  if(v.pending)felt.append(row('맞출 카드', [v.pending.card]))
  content.replaceChildren(score,info,felt)
  if(ended){content.append(button('새 판 고르기',menu));return}
  if(!active){
   timer=window.setTimeout(()=>{if(g&&dialog.open)dispatch(gostopBot(g))},600);return
  }
  if(!canAct){const pass=document.createElement('section');pass.className='gs-pass';pass.append(name(v.turn)+'에게 기기를 전달해 주세요. ',button('내 손패 보기',()=>{visible=v.turn;render()}));content.append(pass);return}
  if(v.phase==='play')content.append(row('내 손패',v.hand.slice().sort((a,b)=>a-b),id=>dispatch({type:'play',card:id}),v.hand))
  else if(v.phase==='decision'){const choices=document.createElement('div');choices.className='gs-actions';choices.append(button('고! 계속하기',()=>dispatch({type:'go'})),button('스톱! 판 끝내기',()=>dispatch({type:'stop'})));content.append(choices)}
 }
 dialog.querySelector('[data-exit]')!.addEventListener('click',close)
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 return {open(){if(!dialog.open){dialog.showModal();menu()}}}
}