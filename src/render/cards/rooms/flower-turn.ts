import {gostopLegal,hwatu,scoreGostop} from '../../../world/cards/rules/gostop.ts'
import {flowerScene} from '../table/card-scenes.ts'
import type {GameOf,Shown,Turn} from './turn.ts'

export type FlowerActions=ReturnType<typeof gostopLegal>
const names=['소나무','매화','벚꽃','등나무','창포','모란','싸리','달','국화','단풍','오동','비']
const kinds={bright:'광',animal:'열끗',ribbon:'띠',plain:'피'}
export const flowerName=(id:number)=>{const c=hwatu[id]!;return c.month+'월 '+names[c.month-1]+' '+(c.double?'쌍피':kinds[c.kind])}
// Lift a card, then tap where it should land: the matching card on the floor,
// or the pack when nothing matches. Both cards slap down in one move.
export function flowerTurn(g:GameOf<'hwatu'>,t:Turn):Shown{
 const live=t.mine&&!t.covered,month=(id:number)=>hwatu[id]!.month,held=[...t.picked][0],up=live&&g.phase==='play'&&held!==undefined&&g.hand.includes(held)?held:undefined
 const has=(type:string,card?:number)=>g.legal.some(a=>a.type===type&&(card===undefined||'card'in a&&month(a.card)===month(card)))
 const pairs=up===undefined?[]:g.table.filter(id=>month(id)===month(up))
 const lift=(id:number)=>{t.picked.clear();t.picked.add(id);t.redraw()}
 const play=(id:number)=>{
  if(up!==id)return lift(id)
  if(pairs.length===2)return t.tell('바닥의 두 장 중 가져올 패를 눌러요.')
  t.act('play',[id])
 }
 if(live){
  if(g.phase==='decision'){t.key({label:'고!',mark:'go'},()=>t.act('go',[]));t.key({label:'스톱!',quiet:true,mark:'stop'},()=>t.act('stop',[]))}
  else if(g.phase==='play'){
   for(const type of ['bomb','shake'] as const){
    const a=g.legal.find(a=>a.type===type&&(up===undefined||'card'in a&&month(a.card)===month(up)))
    if(a&&'card'in a){const card=type==='shake'&&up!==undefined&&has('shake',up)?up:a.card;t.key({label:type==='bomb'?month(card)+'월 폭탄!':month(card)+'월 흔들기',mark:type,glow:type==='bomb'},()=>t.act(type,[card]))}
   }
   if(has('flip'))t.key({label:'패 안 내고 뒤집기',quiet:true,mark:'flip'},()=>t.act('flip',[]))
  }
 }
 const legal=g.phase==='match'?g.legal.flatMap(a=>a.type==='match'?[a.card]:[]):pairs
 const scene=flowerScene({...g,hidden:t.covered},t.seat,t.others,t.room,{label:flowerName,legal,...(up===undefined?{}:{held:up}),
  ...(live&&g.phase==='play'?{play,toss:id=>{const n=g.table.filter(f=>month(f)===month(id)).length;if(n===2)lift(id);else t.act('play',[id])}}:{}),
  ...(live&&g.phase==='match'?{match:id=>t.act('match',[id])}:up!==undefined?{match:id=>t.act('play',pairs.length===2?[up,id]:[up])}:{}),
  ...(up!==undefined&&!pairs.length?{drop:()=>t.act('play',[up])}:{})})
 const score=(i:number)=>scoreGostop(g.captured[i]!).total+'점'+(g.go[i]?' · '+g.go[i]+'고':'')
 return {scene,note:t.covered?'다른 사람은 잠깐 돌아서 주세요.':(up===undefined?g.message:pairs.length?'바닥의 '+month(up)+'월을 눌러 착!':'짝이 없어요. 가운데 더미를 눌러 내려놔요.')+' · 내 '+score(t.seat),tag:i=>g.handCounts[i]+'장 · '+score(i)}
}
