import test from 'node:test'
import assert from 'node:assert/strict'
import {tableSession,finish,jumps} from '../../../../src/world/fair/fair-table.ts'
import {readPose,publicPose} from '../../../../src/world/talk/pair.ts'
import {selectGuestStorage} from '../../../../src/render/online/island-storage.ts'

// Five sit down here, as many as the largest world has.
selectGuestStorage(0,'dkrc')
let time=0
const now=()=>time
const session=role=>tableSession(role,now,()=>.999)
const pose=(role,table)=>({role,zone:'travel',park:true,seed:0,x:5,y:0,z:4,yaw:0,action:'',age:0,wave:false,table})

test('simultaneous hosts of the same online game gather at one table, different games need a choice',()=>{
 const group=[0,1,2,3,4].map(session)
 function tick(){
  const peers=group.map((s,i)=>pose(i,s.packet())).reverse()
  group.forEach(s=>s.tick(peers))
 }
 for(const s of group)s.host('memory')
 tick();tick();tick()
 assert.deepEqual(group.map(s=>s.view().mode),['host','guest','guest','guest','guest'])
 assert.ok(group[0].start());tick()
 for(const s of group)assert.deepEqual(s.view().players,[0,1,2,3,4])
 group.forEach(s=>s.leave());tick()
 group[0].host('race');group[1].host('memory');tick()
 assert.equal(group[1].view().mode,'host')
 assert.equal(group[1].view().offers[0].game,'race')
 assert.ok(group[1].join(0));tick()
 assert.ok(group[0].start())
})

test('memory hides misses, keeps matches and extra turns, and deals all eight pairs',()=>{
 const s=session(null),view=()=>s.view().board
 for(const count of [0,2.1,6])assert.equal(s.local('memory',count),false)
 assert.ok(s.local('memory',3))
 assert.equal(s.packet(),undefined)
 assert.ok(view().cards.every(c=>c===-1))
 assert.ok(!s.play(-1)&&!s.play(16)&&!s.play(3.1))
 assert.ok(s.play(0)&&!s.play(0)&&s.play(1))
 assert.deepEqual(view().pair,[0,1]);assert.equal(view().turn,1)
 assert.ok(!s.play(2))
 time+=1400;s.tick([])
 assert.deepEqual(view().pair,[])
 assert.ok(view().cards.every(c=>c===-1))
 for(let i=0;i<8;i++){
  assert.ok(s.play(i)&&s.play(i+8))
  assert.equal(view().turn,1)
  time+=1400;s.tick([])
  assert.ok(!s.play(i))
 }
 assert.deepEqual(view().wins,[1])
 assert.equal(view().scores[1],8)
})

test('race resolves boosts and setbacks, clamps the winning roll and locks input while moving',()=>{
 for(const [cell,d] of Object.entries(jumps)){
  let die=1
  const s=tableSession(null,now,()=>(die-.5)/6)
  assert.ok(s.local('race',2))
  // Reach the target without touching any other bonus tile.
  const n=+cell
  for(let i=0;i<20;i++){
   const b=s.view().board,left=n-b.scores[b.turn]
   die=Math.min(6,left)
   while(die<left&&jumps[b.scores[b.turn]+die])die--
   assert.ok(s.play())
   assert.ok(!s.play())
   time+=1400;s.tick([])
   if(left===die)break
  }
  assert.equal(s.view().board.effect,d)
  assert.equal(s.view().board.scores[s.view().board.by],n+d)
 }
 const s=session(null)
 assert.ok(s.local('race',4))
 for(let i=0;i<64&&!s.view().board.wins.length;i++){s.play();time+=1400;s.tick([])}
 const b=s.view().board
 assert.equal(b.scores[b.wins[0]],finish)
 assert.ok(!s.play())
})

test('four drops to the lowest open row, rejects a full column, and checks diagonals',()=>{
 const s=session(null)
 assert.ok(s.local('four',2))
 for(const c of [0,1,1,2,4,2,2,3,4,3,5,3,3]){
  assert.ok(s.play(c))
  time+=1400;s.tick([])
 }
 assert.deepEqual(s.view().board.wins,[0])
 assert.deepEqual([...s.view().board.line].sort((a,b)=>a-b),[17,23,29,35])
 s.leave();s.local('four',2)
 for(let i=0;i<6;i++){assert.ok(s.play(0));time+=1400;s.tick([])}
 assert.ok(!s.play(0)&&!s.play(-1)&&!s.play(7))
})

test('a computer takes its own turns in all three games and never publishes local play',()=>{
 for(const game of ['race','memory','four']){
  const s=session(3);assert.ok(s.local(game,1))
  assert.equal(s.view().bot,1)
  assert.ok(s.play(game==='race'?undefined:0))
  if(game==='memory')assert.ok(s.play(1))
  const seq=s.view().board.seq
  assert.ok(!s.view().mine&&!s.play(2))
  for(let i=0;i<8;i++){time+=1400;s.tick([])}
  assert.ok(s.view().board.seq>seq)
  assert.equal(s.packet(),undefined)
 }
})

test('four devices retain seats, acknowledge each move once, ignore stale steps and stop on exit',()=>{
 const peers=[0,1,2,3].map(session)
 function tick(){
  const packets=peers.map((s,i)=>JSON.parse(JSON.stringify(publicPose(pose(i,s.packet())))))
  peers.forEach((s,i)=>s.tick(packets.map(p=>readPose(p,i)).filter(Boolean)))
 }
 const host=peers[2]
 host.host('four');tick();assert.ok(!host.start())
 for(const i of [0,1,3])assert.ok(peers[i].join(2))
 tick();assert.ok(host.start());tick()
 const seats=host.view().players
 assert.equal(seats[0],2)
 assert.equal(new Set(seats).size,4)
 for(const s of peers)assert.deepEqual(s.view().players,seats)
 const stale=host.packet()
 assert.ok(!peers[0].play(2))
 for(let step=0;step<9;step++){
  const current=peers[seats[step%4]]
  assert.ok(current.view().mine)
  assert.ok(current.play(step%7))
  assert.ok(!current.play(step%7))
  for(let i=0;i<4;i++)tick()
  time+=950;tick();tick()
  for(const s of peers)assert.deepEqual(s.view().board,host.view().board)
  assert.equal(host.view().board.seq,step+1)
 }
 peers[0].tick([pose(2,stale)])
 assert.equal(peers[0].view().board.seq,9)
 peers[1].leave();tick();tick()
 assert.equal(host.view().mode,'idle')
 assert.ok(host.view().error)
 assert.equal(peers[3].packet(),undefined)
})

test('only current members can submit inputs and hidden memory identities stay host-side',()=>{
 const h=session(1),g=session(2)
 h.host('memory');g.tick([pose(1,h.packet())])
 assert.ok(g.join(1));h.tick([pose(2,g.packet())])
 assert.ok(h.start())
 assert.equal(h.packet().log,'')
 assert.ok(h.play(1)&&h.play(0))
 assert.equal(h.packet().log,'1100')
 time+=1400;h.tick([pose(2,g.packet())]);g.tick([pose(1,h.packet())])
 const wait=g.packet()
 assert.ok(g.play(3))
 h.tick([pose(2,wait),pose(3,g.packet())])
 assert.equal(h.view().board.seq,2,'an observer cannot take a seat after the start')
 h.tick([pose(2,{...g.packet(),id:88}),pose(3,g.packet())])
 assert.equal(h.view().board?.seq??0,0)
})

test('public packets reject malformed state, wrong senders, extraneous data and off-site play',()=>{
 const s=session(3);s.host('memory')
 const value=s.packet()
 assert.ok(readPose(pose(3,value),2))
 assert.ok(JSON.stringify(pose(3,value)).length<4096)
 // oxlint-disable-next-line no-sparse-arrays -- the hole is the case under test
 const slots=[3,,1];slots.extra='not a role'
 for(const p of [null,{},[1],{...value,players:slots},{...value,host:1},{...value,id:0},{...value,players:[3,3]},
  {...value,players:[3,1,0,2,2]},{...value,game:'x'},{...value,leak:{}},
  {...value,log:'x'.repeat(3000)},{...value,log:'91'},{...value,log:'0000',players:[3,1]}]){
  assert.equal(readPose(pose(3,p),1),null)
  assert.equal(publicPose(pose(3,p)).table,undefined)
 }
 assert.equal(readPose({...pose(3,value),park:undefined},2),null)
 assert.equal(readPose({...pose(3,value),zone:'home'},2),null)
})
