import {gostopRoom} from './gostop-room.ts'
import {onlineCardRoom} from './online-card-room.ts'
import {standardCardRoom} from './standard-card-board.ts'
import {tableSession,type TableView,type TableGame} from '../world/fair-table.ts'
import {worldNames as mailNames} from './island-storage.ts'
import {fairBoard,games,rules,seats} from './fair-board.ts'
import {cardTable} from './fair-card-board.ts'
import {tableRoomCss} from './card-room-style.ts'
import {fairStyle} from './fair-style.ts'
import {cover,portrait} from './fair-toys.ts'

const eye='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12Q12-4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="4"/></svg>'
const gameIds=Object.keys(games) as TableGame[]

export function fairTable(role:number|null,token=''){
 const online=role!==null&&token?onlineCardRoom(token,role):null
 const session=tableSession(role),standard=standardCardRoom(online?()=>online.open():undefined),gostop=gostopRoom(online?()=>online.open():undefined)
 const modal=document.createElement('dialog')
 modal.id='fairTable';modal.setAttribute('aria-labelledby','faTitle')
 modal.innerHTML='<style>'+fairStyle+tableRoomCss('fairTable')+'#fairTable.at-table>:is(.fa-head,.fa-content,.fa-notice){display:none}</style><div class="fa-head"><h2 id="faTitle"></h2>'+
  '<button data-viewpoint hidden></button><button data-leave hidden>나가기</button><button data-close aria-label="닫기">×</button></div>'+
  '<div class="fa-content"></div><div class="fa-notice" role="status"></div>'+
  '<div class="fa-question" hidden><div><p></p><button data-cancel>계속할래요</button><button data-confirm>나갈래요</button></div></div>'
 document.body.append(modal)
 const get=<E extends HTMLElement=HTMLElement>(selector:string)=>modal.querySelector<E>(selector)!
 const content=get('.fa-content'),question=get('.fa-question'),viewpoint=get('[data-viewpoint]')
 let game:TableGame='memory',count=2,first=false,previous='',lastPage=''
 let board:(ReturnType<typeof fairBoard>&{close?:()=>void})|undefined
 const clearBoard=()=>{board?.close?.();board=undefined}
 function lobby(){
  content.innerHTML='<div class="fa-lobby">'+
   '<div class="fa-games" role="group" aria-label="게임 고르기">'+
   gameIds.map(name=>'<button data-game="'+name+'">'+cover[name]+games[name]+'</button>').join('')+'</div>'+
   '<div class="fa-detail" aria-live="polite"></div><button data-standard class="fa-primary">복슬이 트럼프 카드룸</button><button data-gostop class="fa-primary">복슬이 화투 · 고스톱/맞고</button>'+
   (online?'<button data-onlinecards class="fa-primary">온라인 카드방 · 서로 다른 기기</button>':'')+
   '<div class="fa-cut">한 기기에서</div><div class="fa-count" role="group" aria-label="참가 인원">'+
   [1,2,3,4].map(n=>'<button data-count="'+n+'">'+(n===1?'1인 · 봇과':n+'인')+'</button>').join('')+'</div>'+
   '<button data-local class="fa-primary"></button>'+
   (role===null?'':'<div class="fa-cut">온라인 친구와 · 2~4인</div><button class="fa-online" data-host>친구와 할 방 만들기</button><div class="fa-offers"></div>')+'</div>'
 }
 function options(v:TableView){
  for(const id of gameIds)get('[data-game="'+id+'"]').setAttribute('aria-pressed',String(game===id))
  if(game==='joker'&&count>2)count=2
  for(let n=1;n<=4;n++){const b=get<HTMLButtonElement>('[data-count="'+n+'"]');b.hidden=game==='joker'&&n>2;b.setAttribute('aria-pressed',String(n===count))}
  if(role!==null){get('[data-host]').hidden=game==='joker';get('.fa-offers').hidden=game==='joker'}
  get('.fa-detail').textContent='규칙 안내원 조다현 · '+rules[game]
  get('[data-local]').textContent=count===1?'복슬봇과 시작하기':count+'명 번갈아 하기'
  if(role!==null)offers(v)
 }
 function offers(v:TableView){
  get('.fa-offers').innerHTML=v.offers.map(o=>
   '<button data-join="'+o.host+'"'+(o.players.length>=4?' disabled':'')+'><strong>'+mailNames[o.host]+'의 '+games[o.game]+
    '</strong> · '+o.players.length+'/4 · '+(o.players.length>=4?'가득 참':'참가하기')+'</button>').join('')
 }
 function waiting(v:TableView){
  const host=v.mode==='host',joining=!host&&!v.players.includes(role!)
  content.innerHTML='<div class="fa-wait">'+portrait(4)+'<p>'+rules[v.game]+'</p>'+
   '<div class="fa-cut">'+mailNames[v.host]+'의 테이블 · '+v.players.length+'/4</div>'+
   '<div class="fa-score">'+seats(v)+'</div><p role="status">'+(host?'친구도 꾸버랜드에서 보드게임을 열고 이 방에 참가하면 돼요.':
    joining?'참가 신청 중이에요.':'방장이 게임을 시작할 때까지 기다려요.')+'</p>'+
   (host?'<button data-start class="fa-online"'+(v.players.length<2?' disabled':'')+'>'+(v.players.length<2?'친구 기다리는 중':v.players.length+'명으로 시작')+'</button>':'')+
   '<div class="fa-offers"></div></div>'
  if(host&&v.players.length===1)offers(v)
 }
 function seatView(){
  content.classList.toggle('fa-first',first)
  viewpoint.setAttribute('aria-pressed',String(first))
  viewpoint.innerHTML=eye+(first?'보드 뷰':'1인칭')
  viewpoint.setAttribute('aria-label',first?'위에서 내려다보기':'1인칭 내 자리에서 보기')
 }
 function render(){
  if(!modal.open)return
  const v=session.view(),b=v.board,idle=v.mode==='idle'
  const page=idle?'lobby':b?'play':'wait'
  // The live loop calls this each frame. Update only changes that affect the table.
  const stamp=page+';'+(b?[b.seq,b.pair.length,v.mine].join():JSON.stringify([v.mode,v.host,v.game,v.players,v.error,v.offers]))
  if(stamp===previous)return
  previous=stamp
  if(page!==lastPage){
   if(!question.hidden)cancel()
   lastPage=page;clearBoard()
   modal.classList.toggle('fa-playing',!!b)
   get('[data-close]').hidden=!idle
   get('[data-leave]').hidden=idle
   viewpoint.hidden=!b||v.game==='gems'||v.game==='joker'
   get('#faTitle').innerHTML='<small>꾸버랜드</small>'+(idle?'보드게임 살롱':games[v.game])
   content.className='fa-content'
   if(idle)lobby()
   else if(b){
    content.classList.add('fa-play')
    board=v.game==='gems'||v.game==='joker'?cardTable(modal,v.game,role,{rules:()=>[games[v.game],rules[v.game]],exit:requestExit,play:move=>{session.play(move);render()},again}):fairBoard(content,v.game,role)
    seatView()
   }
   modal.scrollTop=0
  }
  if(idle)options(v)
  else if(b)board!(v)
  else{
   get('#faTitle').lastChild!.textContent=games[v.game]
   waiting(v)
  }
  get('.fa-notice').textContent=v.error
 }
 let prior:HTMLElement|null=null
 function cancel(){
  question.hidden=true;content.inert=get('.fa-head').inert=false
  prior?.focus({preventScroll:true});prior=null
 }
 function leave(){
  if(!question.hidden)cancel()
  session.leave();render()
 }
 function again(){
  const local=session.view().mode==='local'
  leave()
  if(local)session.local(game,count)
  render()
 }
 function close(){
  session.leave()
  if(!question.hidden)cancel()
  previous=lastPage=''
  clearBoard()
  content.replaceChildren()
  modal.close()
 }
 function requestExit(){
  if(!question.hidden)return cancel()
  const v=session.view()
  if(v.mode==='idle')return close()
  if(!v.board||v.board.wins.length)return leave()
  prior=document.activeElement as HTMLElement
  question.hidden=false;content.inert=get('.fa-head').inert=true
  get('.fa-question p').textContent=v.mode==='local'?'지금 하는 게임을 끝낼까요?':'나가면 친구들의 게임도 끝나요. 나갈까요?'
  get('[data-cancel]').focus()
 }
 modal.oncancel=e=>{e.preventDefault();requestExit()}
 modal.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)requestExit();return}
  if(e.repeat&&[' ','Enter'].includes(e.key))e.preventDefault()
  if(!question.hidden||!e.key.startsWith('Arrow'))return
  const el=e.target as HTMLElement
  const move=el.hasAttribute('data-flip')?'flip':el.hasAttribute('data-drop')?'drop':''
  if(!move)return
  e.preventDefault()
  const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:(move==='flip'?4:1)*(e.key==='ArrowDown'?1:-1)
  const buttons=modal.querySelectorAll<HTMLButtonElement>('[data-'+move+']')
  for(let i=Number(el.dataset[move])+step;i>=0&&i<buttons.length;i+=step){
   if(!buttons[i]!.disabled){buttons[i]!.focus();break}
  }
 }
 modal.onclick=e=>{
  const button=(e.target as Element).closest('button')
  // The 3D card table answers its own buttons.
  if(button?.closest('.tr-room'))return
  if(!button||button.disabled)return
  const d=button.dataset
  if('cancel'in d)return cancel()
  if('confirm'in d)return leave()
  if(!question.hidden)return
  if('onlinecards'in d){if(session.view().mode==='idle'){close();online?.open()}return}
  if('gostop'in d){if(session.view().mode==='idle'){close();gostop.open()}return}
  if('standard'in d){if(session.view().mode==='idle'){close();standard.open()}return}
  if('close'in d||'leave'in d)return requestExit()
  if('viewpoint'in d){first=!first;return seatView()}
  if(d.game||d.count){
   if(d.game)game=d.game as TableGame
   if(d.count)count=Number(d.count)
   return options(session.view())
  }
  if('local'in d)session.local(game,count)
  else if('host'in d)session.host(game)
  else if(d.join!==undefined)session.join(Number(d.join))
  else if('start'in d)session.start()
  else if('again'in d)return again()
  else if(d.flip!==undefined)session.play(Number(d.flip))
  else if(d.drop!==undefined)session.play(Number(d.drop))
  else if('roll'in d)session.play()
  render()
 }
 function open(){
  if(modal.open)return
  modal.showModal()
  render()
  get('[data-game="'+game+'"]').focus({preventScroll:true})
 }
 function tick(peers:Parameters<typeof session.tick>[0]){
  online?.tick(peers)
  if(!modal.open)return
  session.tick(peers)
  render()
 }
 return {open,tick,packet:()=>online?.packet()??session.packet()}
}
