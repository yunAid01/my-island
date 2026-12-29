import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,inCheck,legal,longest,play,rulesOf,taken} from '../../../../src/world/strategy/match.ts'
import {copy,from,move,passing,to} from '../../../../src/world/strategy/types.ts'
import {thinker} from '../../../../src/world/strategy/computer.ts'
import {finale,told} from '../../../../src/world/strategy/words.ts'

const sq=s=>'abcdefgh'.indexOf(s[0])+(8-s[1])*8
const run=(m,text)=>{for(const w of text.split(' '))assert.ok(play(m,move(sq(w.slice(0,2)),sq(w.slice(2,4)),+(w[4]??0))),w);return m}
const at=(r,c)=>r*9+c
// A janggi position from a short list of [row, column, piece].
function set(pieces,turn=1){const m=begin('janggi');m.pos.board.fill(0);for(const [r,c,v] of pieces)m.pos.board[at(r,c)]=v;m.pos.turn=turn;m.seen.clear();return m}
const goes=(m,i)=>legal(m).filter(s=>from(s)===i&&!passing(s)).map(to).sort((a,b)=>a-b)
function count(kind,depth,sets){
 const r=rulesOf(kind),p=copy(begin(kind,sets).pos)
 const walk=d=>{let n=0;for(const s of r.steps(p)){const side=p.turn,u=r.make(p,s);if(!r.danger(p,side))n+=d>1?walk(d-1):1;r.undo(p,s,u)}return n}
 return walk(depth)
}
test('the number of openings matches the published counts for chess',()=>{
 assert.deepEqual([1,2,3].map(d=>count('chess',d)),[20,400,8902])
})
test('castling, en passant and promotion move every piece they should',()=>{
 const m=run(begin('chess'),'e2e4 a7a6 g1f3 a6a5 f1c4 a5a4 e1g1')
 assert.equal(m.pos.board[sq('g1')],6);assert.equal(m.pos.board[sq('f1')],4);assert.equal(m.pos.board[sq('h1')],0)
 const n=run(begin('chess'),'e2e4 a7a6 e4e5 d7d5 e5d6');assert.equal(n.pos.board[sq('d5')],0);assert.deepEqual(taken(n),[-1])
 // The chance to take in passing lasts a single move.
 const late=run(begin('chess'),'e2e4 a7a6 e4e5 d7d5 a2a3 a6a5');assert.ok(!legal(late).includes(move(sq('e5'),sq('d6'))))
 const p=run(begin('chess'),'e2e4 d7d5 e4d5 c7c6 d5c6 g8f6 c6b7 f6g8 b7a82');assert.equal(p.pos.board[sq('a8')],2)
 assert.ok(!play(begin('chess'),move(sq('e1'),sq('g1'))))
})
test('chess ends by mate, stalemate, repetition, and when nobody can win',()=>{
 assert.deepEqual(run(begin('chess'),'f2f3 e7e5 g2g4 d8h4').end,{winner:-1,why:'mate'})
 assert.deepEqual(run(begin('chess'),'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8').end,{winner:0,why:'repeat'})
 const s=begin('chess');s.pos.board.fill(0);s.pos.castle=0;s.pos.board[sq('a8')]=-6;s.pos.board[sq('c7')]=6;s.pos.board[sq('h1')]=5
 assert.ok(play(s,move(sq('h1'),sq('b1'))));assert.equal(s.end,null);assert.ok(!legal(s).includes(move(sq('a8'),sq('b8'))))
 const b=begin('chess');b.pos.board.fill(0);b.pos.castle=0;b.pos.board[sq('a8')]=-6;b.pos.board[sq('c6')]=6;b.pos.board[sq('b1')]=5
 assert.ok(play(b,move(sq('b1'),sq('b6'))));assert.deepEqual(b.end,{winner:0,why:'stalemate'})
 const k=begin('chess');k.pos.board.fill(0);k.pos.castle=0;k.pos.board[sq('a8')]=-6;k.pos.board[sq('e4')]=6;k.pos.board[sq('d5')]=-3
 assert.ok(play(k,move(sq('e4'),sq('d5'))));assert.deepEqual(k.end,{winner:0,why:'bare'})
})
test('a cannon jumps one piece, never a cannon, and takes no cannon',()=>{
 const m=set([[9,4,7],[0,3,-7],[5,0,5],[5,2,1],[5,6,-6]])
 assert.deepEqual(goes(m,at(5,0)),[at(5,3),at(5,4),at(5,5),at(5,6)])
 m.pos.board[at(5,2)]=-5;assert.deepEqual(goes(m,at(5,0)),[])
 m.pos.board[at(5,2)]=1;m.pos.board[at(5,6)]=-5;assert.deepEqual(goes(m,at(5,0)),[at(5,3),at(5,4),at(5,5)])
})
test('palace lines carry chariots, cannons and soldiers aslant, and only from their points',()=>{
 const m=set([[9,4,7],[0,4,-7],[2,3,1],[2,4,-1]])
 assert.ok(goes(m,at(2,3)).includes(at(1,4)));m.pos.board[at(1,3)]=1;assert.ok(!goes(m,at(1,3)).includes(at(0,4)))
 const c=set([[8,4,7],[0,3,-7],[9,3,6]]);assert.ok(!goes(c,at(9,3)).includes(at(8,4)));assert.ok(!goes(c,at(9,3)).includes(at(7,5)))
 const p=set([[9,4,7],[0,3,-7],[7,3,5],[8,4,3]]);assert.ok(goes(p,at(7,3)).includes(at(9,5)))
})
test('horses and elephants stop at whatever stands on their way',()=>{
 const m=set([[9,4,7],[0,3,-7],[5,4,4]]);assert.equal(goes(m,at(5,4)).length,8);m.pos.board[at(4,4)]=-1;assert.equal(goes(m,at(5,4)).length,6)
 const e=set([[9,4,7],[0,3,-7],[5,4,2]]);assert.equal(goes(e,at(5,4)).length,8);e.pos.board[at(3,5)]=-1;assert.equal(goes(e,at(5,4)).length,7)
})
test('kings left face to face, two passes, or a very long game are settled on points',()=>{
 const m=set([[9,4,7],[0,4,-7],[5,4,6],[3,0,-1]])
 assert.ok(play(m,move(at(5,4),at(5,5))));assert.equal(m.end,null);assert.ok(play(m,move(at(3,0),at(4,0))))
 assert.deepEqual(m.end,{winner:1,why:'faceoff'});assert.match(finale(m),/빅장/)
 const q=begin('janggi');for(let i=0;i<2;i++)assert.ok(play(q,legal(q).find(passing)))
 // 한 holds the extra point and a half when all pieces are still there.
 assert.deepEqual(q.end,{winner:-1,why:'count'});assert.ok(longest>=150)
})
test('nobody may pass out of danger or make the same picture a third time in janggi',()=>{
 const m=set([[9,4,7],[0,3,-7],[5,4,-6]]);assert.ok(inCheck(m));assert.ok(!legal(m).some(passing))
 const r=begin('janggi'),a=move(at(9,0),at(8,0)),b=move(at(0,0),at(1,0)),c=move(at(8,0),at(9,0)),d=move(at(1,0),at(0,0))
 for(const s of [a,b,c,d,a,b,c])assert.ok(play(r,s));assert.ok(!legal(r).includes(d))
})
test('the four openings place horses and elephants from their own left',()=>{
 const m=begin('janggi',[0,1]);assert.deepEqual([1,2,6,7].map(c=>m.pos.board[at(9,c)]),[4,2,4,2])
 assert.deepEqual([7,6,2,1].map(c=>m.pos.board[at(0,c)]),[-2,-4,-2,-4])
})
test('the computer finds a mate in one, only plays legal moves, and rests between small steps',()=>{
 const m=run(begin('chess'),'f2f3 e7e5 g2g4'),t=thinker(m,2,()=>.5);let steps=0
 while(!t.work.next().done&&steps++<5e4);assert.equal(t.best(),move(sq('d8'),sq('h4')));assert.ok(steps>3)
 for(const kind of ['janggi','chess'])for(const level of [0,1]){
  const g=begin(kind,[2,3])
  for(let i=0;i<6;i++){const w=thinker(g,level,()=>.3);for(let k=0;k<400&&!w.work.next().done;k++);const before=g.pos.board.slice();assert.ok(play(g,w.best()));assert.ok(told(g,before,g.log.at(-1)))}
 }
})
