import type {Pose} from '../talk/pair.ts'
import {thinker,type Level} from './computer.ts'
import {begin,legal,play,replay,type Match} from './match.ts'
import {readMoves,writeMoves,type StrategyPacket} from './packet.ts'
import type {Kind,Side} from './types.ts'

export type Way='idle'|'pet'|'local'|'online'
export type Offer={host:number,kind:Kind,side:Side,set:number}
// A pet is seen thinking, then the piece travels, then there is a breath.
export const pace={think:1100,travel:1350}
// A friend whose phone went dark for a moment may come back to the board.
export const patience=90_000
let serial=0
type Link={host:number,guest:number,id:number,side:Side,set:number,theirs:StrategyPacket|null,quit:boolean}
export function strategySession(role:number|null,now=Date.now,rand=Math.random){
 let way:Way='idle',m:Match|null=null,mine:Side=1,level:Level=0,ready=0,mind:ReturnType<typeof thinker>|undefined,spent=0
 let link:Link|undefined,offers:(Offer&{id:number})[]=[],notice='',away=0,kind:Kind='janggi'
 const friend=()=>link?link.host===role?link.guest:link.host:-1
 function clear(text=''){way='idle';m=null;link=undefined;mind=undefined;away=0;notice=text}
 function leave(){
  // My last move, or my goodbye, stays up a little after the chair is empty.
  if(link&&m)farewell={packet:{...packet()!,quit:!m.end||link.quit},until:now()+5000}
  clear()
 }
 let farewell:{packet:StrategyPacket,until:number}|undefined
 const rested=()=>{ready=now()+pace.travel+pace.think;mind=undefined;spent=0}
 function start(next:Kind,sets:readonly number[]){m=begin(next,sets);kind=next;ready=now()+pace.think;mind=undefined;spent=0}
 function put(step:number){if(!m||!play(m,step))return false;rested();return true}
 // The table itself holds my hand back while another one is still moving.
 const myTurn=()=>!!m&&!m.end&&(way==='local'||m.pos.turn===mine)
 function packet():StrategyPacket|undefined{
  if(!link){
   if(farewell&&now()<farewell.until)return farewell.packet
   farewell=undefined;return
  }
  return {strat:kind,host:link.host,guest:link.guest,id:link.id,side:link.side,set:link.set,seq:m?.log.length??0,tail:writeMoves(m?.log??[]),quit:link.quit}
 }
 function follow(peers:readonly Pose[]){
  offers=[]
  const from=new Map<number,StrategyPacket>()
  for(const p of peers){
   const t=p.table;if(!t||!('strat'in t)||from.has(p.role))continue
   from.set(p.role,t)
   if(t.host===p.role&&t.guest===-1&&!t.quit)offers.push({host:t.host,kind:t.strat,side:t.side,set:t.set,id:t.id})
  }
  if(!link)return
  const hosting=link.host===role
  if(hosting&&link.guest<0){
   // First come, first seated.
   for(const [who,t] of from)if(t.host===role&&t.id===link.id&&t.guest===who&&!t.quit){link.guest=who;link.theirs=t;open(t.set);return}
   return
  }
  const other=friend(),raw=from.get(other),t=raw?.id===link.id&&raw.host===link.host?raw:undefined
  if(!m){
   if(!t||t.quit)return clear('친구가 자리를 떠났어요.')
   if(t.guest===role){link.theirs=t;open(t.set)}else if(t.guest>=0)clear('다른 친구가 먼저 앉았어요.')
   return
  }
  if(m.end)return
  if(t?.quit){m.end={winner:mine,why:'resign'};return}
  if(!t){
   away||=now()
   if(now()-away>patience)m.end={winner:mine,why:'away'}
   return
  }
  away=0;link.theirs=t
  // Whatever I have not seen yet, move by move, and only on their turn.
  const missing=t.seq-m.log.length,moves=readMoves(t.tail)
  if(missing>0&&missing<=moves.length)for(const step of moves.slice(-missing)){if(m.pos.turn===mine||!put(step))break}
 }
 function open(theirSet:number){
  const l=link!,own=l.set;mine=(l.host===role?l.side:-l.side) as Side
  start(kind,mine>0?[own,theirSet]:[theirSet,own])
 }
 return {
  pet(next:Kind,side:Side,set:number,how:Level){
   clear();way='pet';mine=side;level=how;const theirs=Math.floor(rand()*4);start(next,side>0?[set,theirs]:[theirs,set])
  },
  local(next:Kind,sets:readonly number[]){clear();way='local';mine=1;start(next,sets)},
  host(next:Kind,side:Side,set:number){
   if(role===null)return false
   clear();farewell=undefined;way='online';kind=next;serial=Math.max(serial+1,now()*1024+Math.floor(rand()*1024))
   link={host:role,guest:-1,id:serial,side,set,theirs:null,quit:false};return true
  },
  join(who:number,set:number){
   const o=offers.find(f=>f.host===who);if(role===null||!o)return false
   clear();farewell=undefined;way='online';kind=o.kind;link={host:who,guest:role,id:o.id,side:o.side,set,theirs:null,quit:false};return true
  },
  move(step:number){return myTurn()&&put(step)},
  // Giving up keeps the board on the table, so both can look at it.
  resign(){if(!m||m.end)return;m.end={winner:(way==='local'?-m.pos.turn:-mine) as Side,why:'resign'};if(link)link.quit=true},
  // Back to my own last turn: a pet's answer goes back with it.
  back(){
   if(!m||way==='online'||!m.log.length)return false
   const drop=way==='local'||m.pos.turn!==mine&&!m.end?1:m.end&&m.pos.turn!==mine?1:2
   if(m.log.length<drop)return false
   const old=replay(m.kind,m.sets,m.log.slice(0,-drop));if(!old)return false
   m=old;mind=undefined;spent=0;ready=now()+pace.think;return true
  },
  leave,packet,
  // Called every frame. `ms` is how much of this frame may go into thinking.
  tick(peers:readonly Pose[],ms=6,clock=()=>performance.now()){
   if(role!==null)follow(peers)
   if(way!=='pet'||!m||m.end||m.pos.turn===mine||now()<ready-pace.think)return
   mind??=thinker(m,level,rand)
   const began=clock();let done=spent>=mind.time
   while(!done&&clock()-began<ms)done=!!mind.work.next().done
   spent+=clock()-began
   if(done){spent=Infinity;if(now()>=ready)put(mind.best())}
  },
  view(){return {way,kind,match:m,mine,level,offers,notice,friend:friend(),waiting:way==='online'&&!m,hosting:link?.host===role,away:!!away,myTurn:myTurn(),moves:myTurn()?legal(m!):[]}}
 }
}
export type StrategySession=ReturnType<typeof strategySession>
export type StrategyView=ReturnType<StrategySession['view']>
