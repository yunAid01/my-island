import {affordable,built,jewelGoal,jewelLegal,jewelNames,lacking,mostKept,moves,sum,wild} from '../../../world/cards/rules/jewels.ts'
import {amounts,asState,gemScene} from './gem-scene.ts'
import type {GameOf,Shown,Turn} from './turn.ts'

// One turn at the jewel workshop: pick chips from the bank, or lift a stall to
// read it and then buy it or keep it for later.
export function gemTurn(v:GameOf<'gems'>,t:Turn):Shown{
 const g=asState(v.gem),seat=t.seat,live=t.mine&&!v.finished,wallet=v.gem.wallets[seat]!,picked=[...t.picked],off=built(g,seat)
 const set=(next:number[])=>{t.picked.clear();for(const m of next)t.picked.add(m);t.redraw()}
 const chosen=picked.find(m=>m<41),chips=picked.filter(m=>m>=41)
 function chip(color:number){
  const one=moves.take(color),two=moves.pair(color)
  if(chips.includes(two))return set([])
  if(chips.includes(one))return chips.length===1&&v.gem.bank[color]!>=4?set([two]):set(chips.filter(m=>m!==one))
  const plain=chips.filter(m=>m<46);if(plain.length>=3)return t.tell('서로 다른 색은 세 개까지예요.')
  set([...plain,one])
 }
 let note='내 점수 '+v.scores[seat]+'/'+jewelGoal+' · 칩 '+sum(wallet)+'/10'+(sum(off)?' · 할인 '+off.map((n,i)=>n?jewelNames[i]+' '+n:'').filter(Boolean).join(' '):'')
 if(live&&v.gem.back)note='칩은 열 개까지예요. 내 칩에서 '+v.gem.back+'개를 눌러 돌려놔요.'
 else if(live&&chosen!==undefined){
  const id=chosen<12?v.gem.market[Math.floor(chosen/4)]![chosen%4]!:chosen<15?v.gem.kept[seat]![chosen-12]!:-1,keep=chosen<12?chosen+20:chosen
  if(id>=0){
   const less=lacking(g,seat,id),can=affordable(g,seat,id)
   t.key({label:'사기',mark:'buy',glow:can,off:!can},()=>t.act('play',[chosen]))
   note=can?sum(less)?'무지개 칩 '+sum(less)+'개를 섞어서 살 수 있어요.':'지금 살 수 있어요!':amounts(less)+' 모자라요.'+(wallet[wild]?' 무지개 칩 '+wallet[wild]+'개는 대신 쓸 수 있어요.':'')
  }else note='안 보고 한 장을 찜해요. 나만 볼 수 있어요.'
  if(chosen<12||chosen>=20){const full=v.gem.kept[seat]!.length>=mostKept;t.key({label:full?'찜 '+mostKept+'장 꽉 참':v.gem.bank[wild]?'찜하고 무지개 칩':'찜하기',mark:'keep',off:full},()=>t.act('play',[keep]))}
  t.key({label:'내려놓기',quiet:true,mark:'down'},()=>set([]))
 }else if(live&&chips.length){
  const ready=jewelLegal(g,seat,chips);t.key({label:'칩 가져오기',mark:'take',glow:ready,off:!ready},()=>t.act('play',chips))
  t.key({label:'다시 고르기',quiet:true,mark:'down'},()=>set([]))
  note=chips[0]!>=46?'같은 색 두 개를 가져와요.':ready?'서로 다른 색 '+chips.length+'개를 가져와요.':'다른 색을 더 고르거나, 같은 칩을 한 번 더 눌러 두 개를 가져와요.'
 }else if(live){
  if(jewelLegal(g,seat,[moves.pass]))t.key({label:'쉬어 가기',mark:'pass'},()=>t.act('play',[moves.pass]))
  else note='은행의 칩이나 가게 카드를 눌러요 · '+note
 }
 return {over:true,scene:gemScene(v.gem,seat,t.others,t.room,{picked:t.picked,live,chip,card:m=>set(t.picked.has(m)?[]:[m]),back:c=>t.act('play',[moves.back(c)])}),note,
  tag:i=>v.scores[i]+'/'+jewelGoal+'점 · 칩 '+sum(v.gem.wallets[i]!)+(v.gem.kept[i]!.length?' · 찜 '+v.gem.kept[i]!.length:'')}
}
