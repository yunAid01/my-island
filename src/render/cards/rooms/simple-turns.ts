import {cardLabel,gemGoal,gemNames} from '../../../world/cards/rules/fair-cards.ts'
import {jokerScene} from '../table/card-scenes.ts'
import {gemScene,sum} from './gem-scene.ts'
import type {GameOf,Shown,Turn} from './turn.ts'

export function jokerTurn(g:GameOf<'joker'>,t:Turn):Shown{
 const live=t.mine&&!t.covered
 const scene=jokerScene({...g,hidden:t.covered},t.seat,t.others,t.room,{label:cardLabel,picked:t.picked,orders:t.orders,from:g.from,
  tease:i=>{if(!t.picked.delete(i))t.picked.add(i);t.redraw()},...(live?{take:i=>t.act('draw',[i])}:{})})
 return {scene,note:t.covered?'다른 사람은 잠깐 돌아서 주세요.':live?'초록빛 카드를 쓱 훑다가 손을 떼면 그 카드를 뽑아요.':'짝 '+g.pairs[t.seat]+'개'+(g.finished?'':' · 카드를 들거나 섞어서 헷갈리게 해 봐요.'),
  tag:i=>g.handCounts[i]?g.handCounts[i]+'장 · 짝 '+g.pairs[i]+'개':'다 비웠어요!'}
}
export function gemTurn(g:GameOf<'gems'>,t:Turn):Shown{
 const off=g.gem.workshops[t.seat]!
 return {over:true,scene:gemScene(g.gem,t.seat,t.others,t.room,t.mine?m=>t.act('play',[m]):undefined,t.tell),
  note:'내 점수 '+g.scores[t.seat]+'/'+gemGoal+' · 칩 '+sum(g.gem.wallets[t.seat]!)+'/10'+(sum(off)?' · 할인 '+off.map((k,i)=>k?gemNames[i]+' '+k:'').filter(Boolean).join(' '):''),
  tag:i=>g.scores[i]+'/'+gemGoal+'점 · 칩 '+sum(g.gem.wallets[i]!)}
}
