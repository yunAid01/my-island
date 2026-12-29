import {cardLabel} from '../../../world/cards/rules/fair-cards.ts'
import {jokerScene} from '../table/card-scenes.ts'
import type {GameOf,Shown,Turn} from './turn.ts'

export function jokerTurn(g:GameOf<'joker'>,t:Turn):Shown{
 const live=t.mine&&!t.covered
 const scene=jokerScene({...g,hidden:t.covered},t.seat,t.others,t.room,{label:cardLabel,picked:t.picked,orders:t.orders,from:g.from,
  tease:i=>{if(!t.picked.delete(i))t.picked.add(i);t.redraw()},...(live?{take:i=>t.act('draw',[i])}:{})})
 return {scene,note:t.covered?'다른 사람은 잠깐 돌아서 주세요.':live?'초록빛 카드를 쓱 훑다가 손을 떼면 그 카드를 뽑아요.':'짝 '+g.pairs[t.seat]+'개'+(g.finished?'':' · 카드를 들거나 섞어서 헷갈리게 해 봐요.'),
  tag:i=>g.handCounts[i]?g.handCounts[i]+'장 · 짝 '+g.pairs[i]+'개':'다 비웠어요!'}
}
