import type {Suit} from '../rules/standard-cards.ts'
import {deal,leastSeats,mostSeats,move,onlineModes,overOf,petMove,privateView,seatsOf,standard,turnOf,type Action,type OnlineMode,type PrivateGame} from './private-game.ts'
import {validStake,type Stake} from './wager.ts'
export {onlineModes,onlineNames,onlineSeats,mostSeats,leastSeats,type OnlineMode} from './private-game.ts'

const validRole=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<4
const validMode=(v:unknown):v is OnlineMode=>onlineModes.includes(v as OnlineMode)
const validId=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9-]{16,64}$/.test(v)
const validSeats=(mode:OnlineMode,n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=leastSeats(mode)&&n<=mostSeats(mode)
const nat=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
const commands=['play','draw','meld','discard','challenge','accept','swap','hit','stand','declare','match','go','stop','attach','thanks','raise','shake','bomb','flip'] as const satisfies readonly Action[]
export type OnlineCommand={op:'read'}|{op:'create',mode:OnlineMode,seats?:number,stake?:Stake}|{op:'join',id:string}|{op:'leave',id:string}|{op:'start',id:string,rev:number}|{op:'move',id:string,rev:number,command:typeof commands[number],selection:number[],suit:Suit}
export function validCardRequest(v:unknown):v is OnlineCommand{
 if(!v||typeof v!=='object'||Array.isArray(v))return false
 const c=v as OnlineCommand,keys=Object.keys(c).length
 if(c.op==='read')return keys===1
 if(c.op==='create')return validMode(c.mode)&&(keys===2||keys===4&&validSeats(c.mode,c.seats)&&validStake(c.stake))
 if(!('id'in c)||!validId(c.id))return false
 if(c.op==='join'||c.op==='leave')return keys===2
 if(c.op==='start')return keys===3&&nat(c.rev)
 return c.op==='move'&&keys===6&&nat(c.rev)&&commands.includes(c.command)&&Array.isArray(c.selection)&&c.selection.length<=54&&c.selection.every(n=>nat(n)&&n<54)&&new Set(c.selection).size===c.selection.length&&['S','H','D','C'].includes(c.suit)
}
// Seats beyond the members belong to pet friends once a round has begun.
export type CardRoom={id:string,mode:OnlineMode,host:number,members:number[],rev:number,touched:number,game:PrivateGame|null,seats?:number,stake?:Stake}
export const roomSeats=(r:Pick<CardRoom,'mode'|'seats'>)=>r.seats??leastSeats(r.mode)
const lifetime=30*60_000
// Long enough to see what a pet just did, short enough not to wait for it.
export const petPause=850
function sound(r:CardRoom,g:PrivateGame){
 if(g?.kind==='standard'?!Array.isArray(g.round?.hands):g?.kind==='gems'?!Array.isArray(g.scores)||!g.state:!Array.isArray(g?.state?.hands))return false
 return seatsOf(g)===roomSeats(r)&&(standard(r.mode)?g.kind==='standard'&&g.round.mode===r.mode:g.kind===(r.mode==='joker'||r.mode==='gems'?r.mode:'hwatu'))
}
export function cardRooms(v:unknown):v is CardRoom[]|undefined{
 if(v===undefined)return true
 if(!Array.isArray(v)||v.length>4)return false
 const members:number[]=[]
 for(const r of v){
  if(!r||!validId(r.id)||!validMode(r.mode)||!validRole(r.host)||!nat(r.rev)||!nat(r.touched)||r.seats!==undefined&&!validSeats(r.mode,r.seats)||r.stake!==undefined&&!validStake(r.stake)||
   !Array.isArray(r.members)||r.members.length<1||r.members.length>roomSeats(r)||r.members[0]!==r.host||!r.members.every(validRole)||new Set(r.members).size!==r.members.length)return false
  members.push(...r.members)
  if(r.game!==null&&!sound(r,r.game))return false
 }
 return new Set(members).size===members.length&&new Set(v.map(r=>r.id)).size===v.length
}
function active(rooms:CardRoom[],now:number){return rooms.filter(r=>now-r.touched<lifetime)}
const summary=(r:CardRoom)=>({id:r.id,mode:r.mode,host:r.host,members:r.members.slice(),rev:r.rev,seats:roomSeats(r),stake:r.stake??0})
export function cardView(rooms:CardRoom[],role:number,now:number){
 const available=active(rooms,now),r=available.find(t=>t.members.includes(role))
 return {room:r?{...summary(r),seat:r.members.indexOf(role),game:r.game?privateView(r.game,r.members.indexOf(role),r.stake):null}:null,
  offers:r?[]:available.filter(t=>!t.game&&t.members.length<roomSeats(t)).map(summary)}
}
export type OnlineView=ReturnType<typeof cardView>
export function cardRequest(rooms:CardRoom[],role:number,c:OnlineCommand,now:number,id:()=>string,rand=Math.random){
 const list=active(rooms,now),own=list.find(r=>r.members.includes(role)),target='id'in c?list.find(r=>r.id===c.id):undefined
 const reply=(changed:boolean,error='')=>({changed,error,...cardView(rooms,role,now)})
 if(!validRole(role)||!validCardRequest(c))return reply(false,'잘못된 요청이에요.')
 if(c.op==='read'){
  // Reading is also what moves the table on while a pet friend is thinking.
  const g=own?.game
  if(!own||!g||overOf(g)||turnOf(g)<own.members.length||now-own.touched<petPause)return reply(false)
  const next=petMove(g,rand);if(!next)return reply(false)
  own.game=next;own.rev++;own.touched=now;return reply(true)
 }
 if(c.op==='create'){
  if(own)return reply(false,'이미 참가한 카드방이 있어요.')
  list.push({id:id(),host:role,members:[role],mode:c.mode,rev:0,touched:now,game:null,seats:c.seats??leastSeats(c.mode),stake:c.stake??0})
 }else if(c.op==='join'){
  if(own||!target||target.game||target.members.length>=roomSeats(target))return reply(false,'참가할 수 없는 방이에요.')
  target.members.push(role);target.rev++;target.touched=now
 }else{
  if(!own||own!==target)return reply(false,'내 카드방이 아니에요.')
  if(c.op==='leave'){
   if(own.game||own.host===role)list.splice(list.indexOf(own),1)
   else{own.members=own.members.filter(m=>m!==role);own.rev++;own.touched=now}
  }else{
   if(c.rev!==own.rev)return reply(false,'다른 동작이 먼저 처리됐어요.')
   if(c.op==='start'){
    if(own.host!==role||own.game||own.members.length<1)return reply(false,'방장이 시작할 수 있어요.')
    own.game=deal(own.mode,roomSeats(own),rand)
   }else{
    if(!own.game)return reply(false,'아직 시작 전이에요.')
    const game=move(own.game,own.members.indexOf(role),c,rand)
    if(!game)return reply(false,'지금 할 수 없는 동작이에요.')
    own.game=game
   }
   own.rev++;own.touched=now
  }
 }
 rooms.splice(0,rooms.length,...list)
 return reply(true)
}
