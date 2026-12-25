import test from 'node:test'
import assert from 'node:assert/strict'
import {deck,shuffle,newRound,act,blackjackValue,pokerValue,comparePoker,validMeld,cardText} from '../../../../src/world/cards/rules/standard-cards.ts'
const c=(rank,suit='S')=>({rank,suit})
test('standard deck has 52 unique cards, optional Jokers and shuffle preserves them',()=>{
 const full=deck(true);assert.equal(full.length,54);assert.equal(new Set(full.map(cardText)).size,54)
 assert.equal(deck().length,52)
 assert.deepEqual(shuffle(full,()=>.37).map(cardText).sort(),full.map(cardText).sort())
})
test('blackjack values soft aces and busts correctly',()=>{
 assert.equal(blackjackValue([c(1),c(13),c(9)]),20)
 assert.equal(blackjackValue([c(1),c(1),c(9)]),21)
 assert.equal(blackjackValue([c(13),c(11),c(5)]),25)
})
test('poker evaluates straights, flushes, full houses and high card ties',()=>{
 const sf=[1,10,11,12,13].map(r=>c(r,'H'))
 const fh=[c(3),c(3,'H'),c(3,'D'),c(2),c(2,'H')]
 assert.ok(comparePoker(sf,fh)>0)
 assert.ok(pokerValue([1,2,3,4,5].map((r,i)=>c(r,i%2?'C':'H')))[0]===4)
 assert.equal(comparePoker(sf,sf),0)
})
test('Hula melds require distinct suits or consecutive same-suit cards',()=>{
 assert.ok(validMeld([c(4),c(4,'H'),c(4,'D')]))
 assert.ok(validMeld([c(3),c(4),c(5)]))
 assert.ok(!validMeld([c(3),c(5),c(6)]))
 assert.ok(!validMeld([c(4),c(4),c(4)]))
})
test('one-card matching, draw penalty and illegal card selection',()=>{
 const s=newRound('one',()=>.51);s.hands=[[c(2,'H'),c(9,'C')],[c(4,'H')]];s.discard=[c(5,'H')];s.suit='H'
 assert.equal(act(s,'play',[1]),false)
 assert.equal(act(s,'play',[0]),true);assert.equal(s.penalty,2);assert.equal(s.turn,1)
 const n=s.hands[1].length;assert.equal(act(s,'draw'),true);assert.equal(s.hands[1].length,n+2);assert.equal(s.penalty,0);assert.equal(s.turn,0)
})
test('Doubt detects both lies and honest claims without exposing hands until challenge',()=>{
 const s=newRound('doubt',()=>.4);s.hands=[[c(7),c(3)],[c(3,'H')]];s.claim=1
 assert.ok(act(s,'play',[0]));assert.equal(s.turn,1);assert.equal(s.pile.length,1)
 assert.ok(act(s,'challenge'));assert.equal(s.hands[0].length,2);assert.equal(s.pile.length,0)
 const z=newRound('doubt',()=>.4);z.hands=[[c(1),c(3)],[c(3,'H')]];z.claim=1
 assert.ok(act(z,'play',[0]));assert.ok(act(z,'challenge'));assert.equal(z.hands[1].length,2)
})
test('every mode begins as a distinct playable round',()=>{
 for(const mode of ['one','hula','doubt','poker','blackjack']){
  const s=newRound(mode,()=>.4)
  assert.equal(s.mode,mode);assert.equal(s.turn,0);assert.ok(s.hands.every(h=>h.length>=2));assert.equal(s.finished,false)
 }
})

test('declaring one-card prevents the penalty; color Joker and spade ace stack',()=>{
 const s=newRound('one',()=>.51);s.hands=[[c(14,'J'),c(9,'C')],[c(1,'S'),c(4,'H'),c(3)]]
 s.discard=[c(5,'H')];s.suit='H'
 assert.ok(act(s,'declare'));assert.ok(act(s,'play',[0],'C'))
 assert.equal(s.hands[0].length,1);assert.equal(s.penalty,7);assert.equal(s.suit,'C')
 assert.ok(act(s,'play',[0]));assert.equal(s.penalty,12)
})
test('hula registration and final discard resolve a complete game',()=>{
 const s=newRound('hula',()=>.4);s.hands[0]=[c(3),c(4),c(5),c(9)]
 s.drawn=true;assert.ok(act(s,'meld',[0,1,2]));assert.equal(s.melds[0].length,1)
 assert.ok(act(s,'discard',[0]));assert.equal(s.winner,0);assert.ok(s.finished)
})
test('5-card draw and dealer blackjack reach explicit conclusions',()=>{
 const p=newRound('poker',()=>.4);assert.ok(act(p,'swap',[]));assert.ok(act(p,'swap',[]));assert.ok(p.finished)
 const b=newRound('blackjack',()=>.4);b.hands=[[c(1),c(13)],[c(11),c(9)]];b.dealer=[c(11),c(7)]
 assert.ok(act(b,'stand'));assert.ok(act(b,'stand'));assert.ok(b.finished);assert.deepEqual(b.results,['승리 · 블랙잭','승리'])
})
test('one-card plays several cards of the same rank together and stacks their attacks',()=>{
 const s=newRound('one',()=>.51);s.hands=[[c(9,'H'),c(9,'C'),c(9,'D'),c(4,'S')],[c(4,'H'),c(5,'H')]];s.discard=[c(9,'S')];s.suit='S'
 assert.equal(act(s,'play',[0,3]),false,'different ranks cannot go together')
 assert.equal(act(s,'play',[0,1,2]),true)
 assert.equal(s.hands[0].length,1);assert.equal(s.discard.length,4);assert.equal(s.suit,'D');assert.equal(s.turn,1)
 const a=newRound('one',()=>.51);a.hands=[[c(2,'H'),c(2,'C'),c(8,'S')],[c(4,'H'),c(5,'D')]];a.discard=[c(6,'H')];a.suit='H'
 assert.equal(act(a,'play',[1,0]),false,'the first card must match the table')
 assert.equal(act(a,'play',[0,1]),true);assert.equal(a.penalty,4);assert.equal(a.suit,'C')
})
