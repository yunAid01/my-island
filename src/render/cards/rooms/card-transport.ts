import {cardRequest,type CardRoom,type OnlineCommand,type OnlineView} from '../../../world/cards/rooms/online-cards.ts'
import {memberFetch} from '../../hud/session-over.ts'
import {overOf,petWait,turnOf} from '../../../world/cards/rooms/private-game.ts'

// One table, two ways to reach it: friends' own devices through the server, or
// this device alone with pets (and people who pass it around).
export type Reply=OnlineView&{changed:boolean,error:string}
export type Transport={request(c:OnlineCommand):Promise<Reply>,role():number,local:boolean,people:number,
 // How long the pet on turn is thinking, at a table of my own.
 wait?():number}
export class SessionOver extends Error{}
export function remoteTable(token:string,role:number):Transport{
 return {local:false,people:1,role:()=>role,async request(command){
  const r=await memberFetch(token,'/api/cards',{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8500)})
  if(r.status===401)throw new SessionOver('입장 세션이 끝났어요. 게임에 다시 입장해 주세요.')
  if(!r.ok)throw Error('카드방 서버 연결이 잠시 끊겼어요. 자동으로 다시 연결해요.')
  return await r.json() as Reply
 }}
}
export function localTable(people=1,rand=Math.random):Transport{
 const rooms:CardRoom[]=[];let now=1,holder=0
 const id=()=>'local-'+Array.from({length:16},()=>Math.floor(rand()*36).toString(36)).join('')
 return {local:true,people,role:()=>holder,wait:()=>rooms[0]?.game?petWait(rooms[0].game):2400,async request(c){
  // The table waits for no clock of its own: each look lets one pet move.
  now+=10_000
  const reply=cardRequest(rooms,holder,c,now,id,rand)
  if(c.op==='create'&&rooms[0]){
   for(let i=1;i<people;i++)cardRequest(rooms,i,{op:'join',id:rooms[0].id},now,id,rand)
   return {...reply,...cardRequest(rooms,0,{op:'start',id:rooms[0].id,rev:rooms[0].rev},now,id,rand)}
  }
  const g=rooms[0]?.game;if(!g)return reply
  const turn=turnOf(g);if(overOf(g)||turn>=people||turn===holder)return reply
  holder=turn;return {...reply,...cardRequest(rooms,holder,{op:'read'},now-999,id,rand),changed:true}
 }}
}
