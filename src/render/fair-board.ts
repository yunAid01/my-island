import {cardTable} from './fair-card-board.ts'
import {finish,jumps,type TableBoard,type TableGame,type TableView} from '../world/fair-table.ts'
import {worldNames as mailNames} from './island-storage.ts'
import {cardBack,dice,portrait,stickers} from './fair-toys.ts'
import {raceSpot,raceSteps} from './fair-track.ts'

export const games:Record<TableGame,string>={memory:'그림 짝맞추기',race:'주사위 경주',four:'네 줄 잇기',gems:'반짝 보석 공방',joker:'조커 피하기'}
export const rules:Record<TableGame,string>={
 memory:'그림이 같은 카드 두 장을 찾으면 한 번 더! 여덟 쌍 중 가장 많이 모은 사람이 이겨요.',
 race:'주사위를 굴려 24칸을 먼저 달리세요. 노란 칸은 앞으로, 보라 칸은 뒤로 한 번 더 움직여요.',
 four:'줄을 눌러 내 말을 떨어뜨려요. 가로, 세로, 대각선 중 한 방향으로 네 개를 이으면 승리!',
 gems:'보석을 모아서 공방 카드를 구매하세요. 같은 색의 공방을 모을수록 다음 구매가 할인돼요. 먼저 10점을 만들면 승리!',
 joker:'트럼프 카드로 같은 숫자 짝을 자동으로 버려요. 상대의 뒷면 카드 한 장을 뽑아 손패를 먼저 다 비우면 승리! 한 기기에서 번갈아 해요.'
}
const colors=['#ffa4ab','#f4d2ff','#ffe281','#76e2c2']
export function seatName(v:TableView,i:number){
 if(v.mode!=='local')return mailNames[i]!
 if(v.bot!==null)return i===v.bot?'복슬봇':'나'
 return (i+1)+'번'
}
export function seats(v:TableView){
 const b=v.board
 return v.players.map(i=>{
  const active=b&&(b.wins.length?b.wins.includes(i):b.turn===i)
  const detail=!b?i===v.host?'방장':'준비 완료':b.game==='four'?(b.wins.length?'':active?'차례':'대기'):
   b.scores[i]+(b.game==='race'?'칸':'쌍')
  return '<div class="fa-seat'+(active?' fa-active':'')+'" style="--seat:'+colors[i]+'">'+portrait(i)+
   '<div>'+seatName(v,i)+'<small>'+detail+'</small></div></div>'
 }).join('')
}

const glove='<svg aria-hidden="true" viewBox="0 0 80 64" stroke="#4c2c42" stroke-width="3" stroke-linejoin="round">'+
 '<path fill="#ffe2b9" d="M19 36Q22 10 37 9Q59 3 65 20Q76 39 47 48L33 54Z"/>'+
 '<path fill="#ffd1a0" d="M39 32Q41 9 54 17Q63 21 53 34"/>'+
 '<path fill="var(--seat)" d="M5 53L16 31Q35 27 49 53L46 62H6Z"/><path d="M13 41Q37 42 41 62" fill="none" stroke="#fff1c4"/></svg>'
function cells(game:TableGame){
 if(game==='memory')return '<div class="fa-grid fa-deck">'+Array.from({length:16},(_,i)=>
  '<button data-flip="'+i+'"><span class="fa-flip"><span>'+cardBack+'</span><span></span></span></button>').join('')+'</div>'
 if(game==='four')return '<div class="fa-grid fa-four">'+Array.from({length:7},(_,c)=>
  '<button data-drop="'+c+'" aria-label="'+(c+1)+'열에 놓기">'+Array.from({length:6},(_,r)=>'<span data-slot="'+(r*7+c)+'"></span>').join('')+'</button>').join('')+'</div>'
 const stops=Array.from({length:finish+1},(_,i)=>{
  const {x,y}=raceSpot(i),change=jumps[i],special=!i||i===finish
  const style=special?'fa-goal':change?change>0?'fa-fast':'fa-slow':''
  const number=change?'<small>'+i+'</small><span>'+(change>0?'+':'')+change+'</span>':i
  return '<div class="fa-stop '+style+'" style="left:'+x+'%;top:'+y+'%">'+(!i?'출발':i===finish?'도착':number)+'</div>'
 }).join('')
 const road='M10 90H90V70H10V50H90V30H10V10H90'
 const arrows=Array.from({length:finish},(_,i)=>{
  const p=raceSpot(i),q=raceSpot(i+1)
  return '<path d="M-1 -1.5L1 0L-1 1.5" transform="translate('+((p.x+q.x)/2)+' '+((p.y+q.y)/2)+') rotate('+(p.y!==q.y?-90:p.x<q.x?0:180)+')"/>'
 }).join('')
 return '<div class="fa-track"><svg class="fa-road" viewBox="0 0 100 100" stroke-linejoin="round" aria-hidden="true">'+
  '<path fill="none" stroke="#38907d" stroke-width="8" d="'+road+'"/><path fill="none" stroke="#f0b467" stroke-width="6" d="'+road+'"/>'+
  '<g stroke="#7f4e33" stroke-width="1" stroke-linecap="round" fill="none">'+arrows+'</g></svg>'+stops+'</div>'
}

function status(v:TableView,b:TableBoard){
 if(b.wins.length){
  if(b.wins.length===v.players.length)return '<strong>무승부!</strong>다시 한 판 해 볼까요?'
  return '<strong>'+b.wins.map(i=>seatName(v,i)).join(' · ')+(b.wins.length>1?' 공동':'')+' 승리!</strong>'+
   (b.game==='four'?'한 줄 완성!':b.game==='memory'?'그림 '+Math.max(...b.scores)+'쌍을 찾았어요.':'가장 먼저 도착했어요.')
 }
 const turn=seatName(v,b.turn)
 const heading='<strong>'+(turn==='나'?'내':turn)+' 차례'+(v.mode!=='local'&&v.mine?' · 내가 할게요':'')+'</strong>'
 if(b.game==='memory'){
  if(b.pair.length===2)return b.cards[b.pair[0]!]===b.cards[b.pair[1]!]?
   '<strong>찾았다!</strong>'+turn+' 한 번 더!':'<strong>아쉬워요!</strong>다음은 '+turn+' 차례예요.'
  return heading+(b.pair.length?'두 번째 카드를 골라요.':'같은 그림 두 장을 찾아요.')
 }
 if(b.game==='four')return heading+'가로 · 세로 · 대각선으로 네 개를 이어요.'
 if(!b.seq)return heading+'먼저 도착하면 승리!'
 return heading+seatName(v,b.by)+' · '+b.die+'칸'+(b.effect?' '+(b.effect>0?'+ ':'− ')+Math.abs(b.effect)+'칸':'')+' 이동'
}

function updateCards(el:HTMLElement,b:TableBoard,mine:boolean){
 const matching=b.pair.length===2&&b.cards[b.pair[0]!]===b.cards[b.pair[1]!]
 el.querySelectorAll<HTMLButtonElement>('[data-flip]').forEach((button,i)=>{
  const face=b.cards[i]!,open=face>=0
  button.disabled=!mine||open
  button.dataset.open=String(open)
  button.dataset.paired=String(open&&(matching||!b.pair.includes(i)))
  button.setAttribute('aria-label',(i+1)+'번 카드 · '+(open?stickers[face]:'뒷면'))
  const front=button.querySelector<HTMLElement>('.fa-flip>span+span')!
  if(front.dataset.face===String(face))return
  front.dataset.face=String(face)
  front.innerHTML=open?portrait(face):''
 })
}

function updateColumns(el:HTMLElement,b:TableBoard,mine:boolean,animate:boolean){
 el.querySelectorAll<HTMLButtonElement>('[data-drop]').forEach((col,c)=>{
  col.disabled=!mine||b.cells[c]!==-1
  col.style.setProperty('--seat',colors[b.turn]!)
  col.querySelector(':scope > svg')?.remove()
  col.insertAdjacentHTML('afterbegin',portrait(b.turn))
  const labels:string[]=[]
  col.querySelectorAll<HTMLSpanElement>('[data-slot]').forEach((hole,r)=>{
   const i=r*7+c,player=b.cells[i]!
   if(player<0)return
   labels.push(stickers[player]!)
   hole.classList.toggle('fa-line',b.line.includes(i))
   if(hole.firstChild)return
   hole.style.setProperty('--seat',colors[player]!)
   hole.innerHTML=portrait(player)
   if(animate&&b.last===i)hole.animate([
    {translate:'0 -'+((r+1)*113)+'%'},{translate:'0 0',offset:.74},{translate:'0 -13%',offset:.88},{translate:'0 0'}
   ],{duration:380,easing:'ease-in'})
  })
  col.setAttribute('aria-label',(c+1)+'열 · '+(labels.reverse().join(', ')||'빈 칸'))
 })
}

function marker(index:number,seat:number,shared:boolean){
 const {x,y}=raceSpot(index)
 const dx=shared?(seat%2?4:-4):0,dy=shared?(seat>1?4:-4):0
 return {top:y+dy+'%',left:x+dx+'%',width:shared?'9.6%':'12%'}
}
function updateTrack(el:HTMLElement,v:TableView,b:TableBoard,prev:number[],animate:boolean){
 const track=el.querySelector<HTMLElement>('.fa-track')!
 const button=el.querySelector<HTMLButtonElement>('[data-roll]')!
 button.disabled=!v.mine
 button.innerHTML=dice(b.die||5)+(v.mine?'주사위 굴리기':'기다리는 중')
 button.hidden=!!b.wins.length
 for(const i of v.players){
  let piece=track.querySelector<HTMLElement>('[data-piece="'+i+'"]')
  if(!piece){
   piece=document.createElement('div')
   piece.dataset.piece=String(i);piece.className='fa-piece'
   piece.style.setProperty('--seat',colors[i]!)
   piece.innerHTML=portrait(i)
   track.append(piece)
  }
  const spot=(scores:number[])=>marker(scores[i]!,i,v.players.some(j=>i!==j&&scores[i]===scores[j]))
  const destination=spot(b.scores)
  Object.assign(piece.style,destination)
  if(!animate||!prev.length)continue
  const start=spot(prev)
  if(i!==b.by){
   piece.animate([start,destination],{duration:220})
   continue
  }
  const path=raceSteps(prev[i]!,b.scores[i]!,b.effect)
  piece.animate([start,...path.map(n=>marker(n,i,false)),destination],{delay:340,duration:Math.min(640,140*path.length+70),fill:'backwards'})
  const toss=el.querySelector<HTMLElement>('.fa-draw')!
  toss.innerHTML=dice(b.die)
  toss.animate([
   {opacity:0,transform:'translateY(75%) rotate(-120deg) scale(.25)'},
   {opacity:1,transform:'translateY(-12%) rotate(335deg) scale(1.08)',offset:.57},
   {opacity:1,transform:'rotate(368deg) scale(1)',offset:.81},
   {opacity:0,transform:'rotate(370deg) scale(.93)'}
  ],{duration:530})
 }
}

export function fairBoard(host:HTMLElement,game:TableGame,role:number|null){
 if(game==='gems'||game==='joker')return cardTable(host,game,role)
 host.innerHTML='<div class="fa-score"></div><div class="fa-viewport"><div class="fa-peers" aria-hidden="true"></div><div class="fa-board fa-'+game+'">'+cells(game)+'</div>'+
  '<div class="fa-hands" aria-hidden="true">'+glove+glove+'</div><div class="fa-draw" style="opacity:0"></div></div>'+
  '<div class="fa-foot"><output aria-live="polite"></output>'+(game==='race'?'<button class="fa-primary" data-roll></button>':'')+
  '<button class="fa-primary" data-again hidden></button></div>'
 let seq=-1,scores:number[]=[],won=false,chair=-1
 return (v:TableView)=>{
  const b=v.board!,done=!!b.wins.length
  const animate=seq>=0&&b.seq===seq+1&&!matchMedia('(prefers-reduced-motion:reduce)').matches
  const seat=v.mode==='local'?(v.bot!==null?0:b.turn):role!
  if(chair!==seat){
   chair=seat
   host.querySelector<HTMLElement>('.fa-hands')!.style.setProperty('--seat',colors[seat]!)
   host.querySelector('.fa-peers')!.innerHTML=v.players.filter(i=>i!==seat)
    .map(i=>'<span style="--seat:'+colors[i]+'">'+portrait(i)+'</span>').join('')
  }
  host.querySelector('.fa-score')!.innerHTML=seats(v)
  host.querySelector('output')!.innerHTML=status(v,b)
  if(game==='memory')updateCards(host,b,v.mine)
  else if(game==='race')updateTrack(host,v,b,scores,animate)
  else updateColumns(host,b,v.mine,animate)
  const again=host.querySelector<HTMLButtonElement>('[data-again]')!
  again.hidden=!done
  again.textContent=v.mode==='local'?'한 번 더':'게임 고르기'
  if(done&&!won&&animate){
   const stars=document.createElement('div')
   stars.className='fa-stars';stars.setAttribute('aria-hidden','true')
   for(let i=0;i<30;i++){
    const bit=document.createElement('i')
    bit.style.cssText='left:'+(i*53%100)+'%;background:'+colors[i%4]+';animation-delay:'+(i%9*.1+.3)+'s'
    stars.append(bit)
   }
   host.append(stars)
   setTimeout(()=>stars.remove(),3300)
  }
  won=done;seq=b.seq;scores=b.scores.slice()
 }
}
