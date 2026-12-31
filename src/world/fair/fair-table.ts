import {gemStart,gemPlay,gemLegal,gemBot,gemGoal,jokerStart,jokerLegal,jokerPlay,jokerWinner,type GemState,type JokerState} from '../cards/rules/fair-cards.ts'
import type {Pose} from '../talk/pair.ts';import {isSeat as seat,perSeat} from '../homes/house-lots.ts'
import {validGesture,type CardGesture} from '../cards/deck/card-gesture.ts';import {validStrategy,type StrategyPacket} from '../strategy/packet.ts'

export type TableGame='memory'|'race'|'four'|'gems'|'joker'
export const finish=24
export const jumps:Record<number,number>={3:4,7:3,10:-3,14:4,17:-4,21:2,23:-3}
export type TableBoard={
 game:TableGame,turn:number,by:number,last:number,seq:number,wins:number[],scores:number[],
 cells:number[],line:number[],cards:number[],pair:number[],die:number,effect:number,gem?:GemState,joker?:JokerState
}
type Offer={host:number,game:TableGame,players:number[]}
// Only the host rolls and deals. The public log contains a column, a die,
// or the position and face of a card that has actually been turned over.
type Deal=Offer&{id:number,log:string|null,busy:boolean}
type Request={host:number,id:number,seq:number,move:number}
export type TablePacket=Deal|Request|CardGesture|StrategyPacket
export type TableView=Offer&{
 mode:'idle'|'local'|'host'|'guest',offers:Offer[],board:TableBoard|null,
 mine:boolean,error:string,bot:number|null
}
const limit=1024
/** Everybody of a world fits round one table. */
export const mostSeats=5
const between=(v:number,a:number,b:number)=>Number.isInteger(v)&&v>=a&&v<=b
const kind=(s:string)=>s==='memory'||s==='race'||s==='four'||s==='gems'||s==='joker'
const blank=(n:number):number[]=>Array(n).fill(-1)
function board(game:TableGame,players:number[]):TableBoard{
 return {game,turn:players[0]!,by:-1,last:-1,seq:0,wins:[],scores:perSeat(0),
  cards:blank(16),pair:[],cells:blank(42),line:[],die:0,effect:0,...(game==='gems'?{gem:gemStart()}:{})}
}

function run(cells:number[],last:number,role:number){
 for(const [x,y] of [[1,0],[0,1],[1,1],[-1,1]] as const){
  const line=[last]
  for(const side of [-1,1]){
   let c=last%7,r=Math.floor(last/7)
   while(true){
    c+=x*side;r+=y*side
    if(c<0||c>=7||r<0||r>=6||cells[r*7+c]!==role)break
    line.push(r*7+c)
   }
  }
  if(line.length>=4)return line
 }
 return []
}
function landing(cells:number[],col:number){
 if(!between(col,0,6))return -1
 for(let i=35+col;i>=0;i-=7)if(cells[i]===-1)return i
 return -1
}
function settle(b:TableBoard){
 if(b.pair.length!==2)return
 const i=b.pair[0]!,j=b.pair[1]!
 if(b.cards[i]!==b.cards[j])b.cards[i]=b.cards[j]=-1
 b.pair=[]
}
function high(b:TableBoard,players:number[]){
 const best=Math.max(...b.scores)
 return players.filter(i=>b.scores[i]===best)
}
function apply(b:TableBoard,players:number[],move:number,face:number){
 const role=b.turn,next=players[(players.indexOf(role)+1)%players.length]!
 if(b.wins.length)return false
 if(b.game==='gems'){
  const points=gemPlay(b.gem!,role,move)
  if(points===undefined)return false
  b.last=move;b.scores[role]!+=points
  if(b.scores[role]!>=gemGoal||b.gem!.market.every(i=>i<0))b.wins=high(b,players)
  else b.turn=next
 }else if(b.game==='race'){
  if(!between(move,1,6))return false
  const cell=Math.min(finish,b.scores[role]!+move)
  b.die=move;b.effect=jumps[cell]??0
  b.last=b.scores[role]=cell+b.effect
  if(b.last===finish)b.wins=[role]
  else b.turn=next
 }else if(b.game==='memory'){
  if(!between(move,0,15)||b.cards[move]!==-1||!between(face,0,7))return false
  b.cards[move]=face;b.pair.push(move);b.last=move
  if(b.pair.length===2){
   if(b.cards[b.pair[0]!]===face){
    b.scores[role]!++
    if(!b.cards.includes(-1))b.wins=high(b,players)
   }else b.turn=next
  }
 }else{
  const i=landing(b.cells,move)
  if(i<0)return false
  b.cells[i]=role;b.last=i
  b.line=run(b.cells,i,role)
  if(b.line.length)b.wins=[role]
  else if(!b.cells.includes(-1))b.wins=players.slice()
  else b.turn=next
 }
 b.by=role;b.seq++
 // The action log must always fit inside a single presence message.
 if(b.seq===limit&&!b.wins.length)b.wins=high(b,players)
 return true
}
const hex='0123456789abcdef'
function replay(p:Deal){
 const {game,players,log,busy}=p
 const memory=game==='memory'
 if(game==='joker'||log===null||players.length<2||typeof log!=='string'||log.length>limit*(memory?2:1))return null
 const b=board(game,players),seen=blank(16),frequency=Array<number>(8).fill(0)
 for(let i=0;i<log.length;i++){
  const move=hex.indexOf(log[i]!)
  let face=-1
  if(memory){
   face=hex.indexOf(log[++i]!)
   if(!between(face,0,7)||move<0)return null
   if(seen[move]===-1){
    if(++frequency[face]!>2)return null
    seen[move]=face
   }else if(seen[move]!==face)return null
  }
  settle(b)
  if(!apply(b,players,move,face))return null
 }
 if(busy&&(!b.seq||memory&&b.pair.length!==2))return null
 if(!busy)settle(b)
 return b
}
function exact(v:object,keys:string[]){
 return Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
}
export function validTable(value:unknown,p:Pose):value is TablePacket{
 if(!value||typeof value!=='object'||p.zone!=='travel'||p.park!==true||!seat(p.role))return false
 // In a private card room only the look of my hand is public.
 if('cards'in value)return validGesture(value)
 if('strat'in value)return validStrategy(value,p.role,seat)
 const a=value as Deal|Request
 if(!seat(a.host)||!Number.isSafeInteger(a.id)||a.id<=0)return false
 if('game' in a){
  const roles=a.players
  return exact(a,['host','id','players','game','log','busy'])&&a.host===p.role&&kind(a.game)&&a.game!=='joker'&&
   Array.isArray(roles)&&roles.length>0&&roles.length<=mostSeats&&roles[0]===a.host&&roles.length===Object.keys(roles).length&&
   Object.keys(roles).every((k,i)=>String(i)===k)&&roles.every(seat)&&new Set(roles).size===roles.length&&typeof a.busy==='boolean'&&
   (a.log===null?!a.busy:!!replay(a))
 }
 return exact(a,['host','id','seq','move'])&&a.host!==p.role&&between(a.seq,0,limit)&&between(a.move,-2,15)
}

function legal(b:TableBoard,move:number){
 if(b.game==='gems')return gemLegal(b.gem!,b.turn,move)
 if(b.game==='joker')return jokerLegal(b.joker!,b.turn,move)
 if(b.game==='race')return move===-1
 if(b.game==='four')return landing(b.cells,move)>=0
 return between(move,0,15)&&b.cards[move]===-1
}
function botMove(b:TableBoard,known:number[],rand:()=>number){
 if(b.game==='gems')return gemBot(b.gem!,b.turn)
 if(b.game==='joker')return Math.floor(rand()*b.joker!.hands[1-b.turn]!.length)
 if(b.game==='race')return -1
 if(b.game==='memory'){
  const hidden=known.map((_,i)=>i).filter(i=>b.cards[i]===-1)
  const card=b.pair[0]
  const pair=hidden.find(i=>known[i]!==-1&&(card===undefined?
   hidden.some(j=>j!==i&&known[j]===known[i]):b.cards[card]===known[i]))
  const fresh=hidden.filter(i=>known[i]===-1),pool=fresh.length?fresh:hidden
  return pair??pool[Math.floor(rand()*pool.length)]!
 }
 const options=[3,2,4,1,5,0,6].filter(c=>legal(b,c))
 for(const role of [1,0]){
  const win=options.find(c=>run(b.cells,landing(b.cells,c),role).length)
  if(win!==undefined)return win
 }
 return options[0]!
}
let serial=0
export function tableSession(role:number|null,now=Date.now,rand=Math.random){
 let mode:TableView['mode']='idle',bot:number|null=null,error=''
 let table:Deal|undefined,b:TableBoard|null=null,pending:Request|undefined
 let hosts:Deal[]=[],ready=0,thinking=0,deck:number[]=[],seen=blank(16)
 function leave(message=''){
  mode='idle';bot=null;b=null;table=undefined;pending=undefined;error=message
  ready=thinking=0;seen=blank(16)
 }
 function create(game:TableGame,players:number[]){
  error=''
  serial=Math.max(now()*1024+Math.floor(rand()*1024),serial+1)
  table={host:players[0]!,players,id:serial,game,log:null,busy:false}
 }
 function host(game:TableGame){
  if(role===null||!seat(role)||mode!=='idle'||!kind(game)||game==='joker')return false
  mode='host';create(game,[role]);return true
 }
 function join(owner:number){
  const offer=hosts.find(h=>h.host===owner)
  const empty=mode==='host'&&!b&&table?.players.length===1
  if(role===null||!seat(role)||mode!=='idle'&&!empty||!offer||offer.players.length>=mostSeats)return false
  error='';mode='guest';table=offer
  return true
 }
 function start(){
  if(!table||(mode!=='host'&&mode!=='local')||b||table.players.length<2)return false
  table.log=''
  b=board(table.game,table.players)
  if(b.game==='joker'){
   b.joker=jokerStart(rand);const won=jokerWinner(b.joker)
   b.scores=[...b.joker.pairs,0,0];if(won>=0)b.wins=[won]
  }
  if(b.game==='memory'){
   deck=Array.from({length:16},(_,i)=>i%8)
   for(let i=15;i>0;i--){
    const j=Math.floor(rand()*(i+1)),v=deck[i]!
    deck[i]=deck[j]!;deck[j]=v
   }
  }
  return true
 }
 function local(game:TableGame,count:number){
  if(mode!=='idle'||!kind(game)||!between(count,1,mostSeats)||game==='joker'&&count>2)return false
  mode='local';bot=count===1?1:null
  create(game,[0,1,2,3,4].slice(0,Math.max(2,count)))
  return start()
 }
 function mine(){
  return !!b&&!table?.busy&&!pending&&!b.wins.length&&(mode==='local'?b.turn!==bot:b.turn===role)
 }
 function commit(move:number){
  if(!b||!table||table.busy||!legal(b,move))return false
  if(b.game==='joker'){
   if(mode!=='local'||!jokerPlay(b.joker!,b.turn,move,rand))return false
   b.by=b.turn;b.last=move;b.seq++;b.scores=[...b.joker!.pairs,0,0]
   const winner=jokerWinner(b.joker!);if(winner>=0)b.wins=[winner];else b.turn=1-b.turn
   table.busy=true;ready=now()+650;thinking=ready+640
   return true
  }
  const card=b.game==='memory',value=b.game==='race'?1+Math.floor(rand()*6):move
  if(!apply(b,table.players,value,deck[move]??-1))return false
  table.log+=hex[value]!
  if(card){
   seen[move]=deck[move]!
   table.log+=hex[seen[move]!]!
  }
  table.busy=!card||b.pair.length===2
  ready=now()+(table.busy?(b.game==='four'?900:1300):0)
  thinking=ready+1200
  return true
 }
 function play(move=-1){
  if(!mine()||!table||!b||!legal(b,move))return false
  if(mode!=='guest')return commit(move)
  pending={host:table.host,id:table.id,seq:b.seq,move}
  return true
 }
 function packet():TablePacket|undefined{
  if(!table||mode==='local')return
  if(mode==='guest')return pending??{host:table.host,id:table.id,seq:b?.seq??0,move:-2}
  return {...table,players:table.players.slice()}
 }
 const closed='친구가 자리를 떠나서 게임이 끝났어.'
 function tick(peers:Pose[]){
  if(mode!=='local'){
   const seats=new Map<number,Deal|Request>()
   hosts=[]
   for(const peer of peers){
    const q=peer.table
    if(peer.role===role||seats.has(peer.role)||!validTable(q,peer)||'cards'in q||'strat'in q)continue
    seats.set(peer.role,q)
    if('game' in q&&q.log===null)hosts.push(q)
   }
   const current=table
   if(!current||b?.wins.length)return
   if(mode==='guest'){
    const q=seats.get(current.host)
    if(!q||!('game'in q)||q.id!==current.id||q.game!==current.game)return leave(closed)
    if(current.log!==null){
     if(q.log===null||!q.log.startsWith(current.log)||q.players.join()!==current.players.join())return
     if(q.log===current.log&&(!current.busy||q.busy))return
    }
    if(q.log!==null&&!q.players.includes(role!))return leave('게임이 먼저 시작됐어.')
    table=q
    if(q.log!==null){
     b=replay(q)
     if(pending&&b&&pending.seq<b.seq)pending=undefined
    }
    return
   }
   const accepted=(i:number)=>{
    const q=seats.get(i)
    return q&&'move'in q&&q.host===current.host&&q.id===current.id?q:undefined
   }
   if(!b){
    current.players=[current.host,...[0,1,2,3,4].filter(i=>accepted(i)?.move===-2)]
    if(current.players.length===1){
     const same=hosts.filter(o=>o.host<current.host&&o.game===current.game&&o.players.length<mostSeats)
     const first=same.sort((a,b)=>a.host-b.host)[0]
     if(first)join(first.host)
    }
    return
   }
   if(!current.players.slice(1).every(accepted))return leave(closed)
   const input=accepted(b.turn)
   if(!current.busy&&input&&input.seq===b.seq&&input.move!==-2)commit(input.move)
  }
  if(!table||!b)return
  if(table.busy&&now()>=ready){
   settle(b);table.busy=false
  }
  if(b.turn===bot&&!table.busy&&!b.wins.length&&now()>=thinking)commit(botMove(b,seen,rand))
 }
 function view():TableView{
  return {mode,offers:hosts.map(({host,game,players})=>({host,game,players})),players:table?.players??[],
   host:table?.host??-1,game:table?.game??'memory',mine:mine(),board:b,error,bot}
 }
 return {host,join,local,start,play,leave,tick,packet,view}
}
