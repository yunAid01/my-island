import test from 'node:test'
import assert from 'node:assert/strict'
import {cardRooms,cardRequest,cardView} from '../src/world/cards/rooms/online-cards.ts'
const id='0123456789abcdef',now=1000,rand=()=>.27
function opened(mode='one',members=[0,1]){
 const rooms=[]
 const apply=(role,cmd)=>cardRequest(rooms,role,cmd,now,()=>id,rand)
 assert.ok(apply(members[0],{op:'create',mode}).changed)
 for(const role of members.slice(1))assert.ok(apply(role,{op:'join',id}).changed)
 assert.ok(apply(members[0],{op:'start',id,rev:rooms[0].rev}).changed)
 return {rooms,apply}
}
test('each device gets only its own hand; deck and other faces never leave the server',()=>{
 for(const mode of ['one','hula','doubt','poker','blackjack','joker','matgo','gostop']){
  const seats=mode==='gostop'?[0,1,3]:[0,1],{rooms,apply}=opened(mode,seats)
  const a=cardView(rooms,0,now),b=cardView(rooms,1,now),outside=cardView(rooms,2,now)
  assert.equal(outside.room,null);assert.equal(outside.offers.length,0)
  assert.ok(a.room.game.hand.length>0);assert.ok(b.room.game.hand.length>0)
  assert.equal(a.room.game.handCounts[0],a.room.game.hand.length)
  assert.equal(b.room.game.handCounts[1],b.room.game.hand.length)
  for(const v of [a,b]){
   assert.equal(v.room.game.hands,undefined);assert.equal(v.room.game.stock,undefined)
   assert.equal(v.room.game.random,undefined);assert.equal(v.room.game.revealedHands,undefined)
  }
 }
})
test('wrong role, stale revision, duplicate action, and unauthorized leave do not mutate a round',()=>{
 const {rooms,apply}=opened('one'),rev=rooms[0].rev,snapshot=structuredClone(rooms)
 for(const role of [1,2])assert.equal(apply(role,{op:'move',id,rev,command:'draw',selection:[],suit:'S'}).changed,false)
 assert.equal(apply(2,{op:'leave',id}).changed,false);assert.deepEqual(rooms,snapshot)
 assert.ok(apply(0,{op:'move',id,rev,command:'draw',selection:[],suit:'S'}).changed)
 const after=structuredClone(rooms)
 assert.equal(apply(0,{op:'move',id,rev,command:'draw',selection:[],suit:'S'}).changed,false)
 assert.deepEqual(rooms,after);assert.equal(cardView(rooms,1,now).room.game.turn,1)
 assert.ok(apply(1,{op:'leave',id}).changed);assert.equal(cardView(rooms,0,now).room,null)
})
test('rooms expire, create/join are bounded, and saved containers are validated',()=>{
 const {rooms,apply}=opened('one')
 assert.ok(cardRooms(rooms));assert.ok(cardRooms(undefined));assert.ok(!cardRooms([{id:'bad'}]))
 assert.equal(apply(0,{op:'create',mode:'joker'}).changed,false)
 assert.equal(cardView(rooms,0,now+31*60_000).room,null)
})

test('three different players can play separate hwatu turns without revealing hands',()=>{
 const {rooms,apply}=opened('gostop',[0,1,3])
 const seat0=cardView(rooms,0,now).room,seat1=cardView(rooms,1,now).room,seat2=cardView(rooms,3,now).room
 assert.deepEqual([seat0.seat,seat1.seat,seat2.seat],[0,1,2])
 assert.equal(seat1.game.legal.length,0);assert.equal(seat2.game.legal.length,0)
 let turns=0
 for(let i=0;i<120;i++){
  const r=rooms[0],g=r.game.state
  if(g.phase==='ended')break
  const role=r.members[g.turn],view=cardView(rooms,role,now).room.game,a=view.legal[0]
  const result=apply(role,{op:'move',id,rev:r.rev,command:a.type,selection:'card'in a?[a.card]:[],suit:'S'})
  assert.ok(result.changed)
  if(r.game.state.turn!==g.turn)turns++
 }
 assert.ok(turns>3);assert.equal(rooms[0].game.state.phase,'ended')
})
