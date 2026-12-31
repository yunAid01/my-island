import {bugsFrom,goodsFrom,isBugKind} from '../../world/halls/save.js'
import {goods} from '../../world/halls/goods.ts'
import {plants} from '../../world/halls/plants.ts'
import {nameOf,stageName,stageOf,timeLeft,waiting,type Bed} from '../../world/halls/layout.ts'
import {insects} from '../../world/nature/insects.ts'
import {picture} from './cards.ts'
import {dressBook} from './style.ts'
/** The little page for one plant or ornament you stand beside. */
export function carePage(){
 dressBook()
 const panel=document.createElement('dialog');panel.id='plantCare';panel.setAttribute('aria-labelledby','plantCareName');document.body.append(panel)
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 return {open:()=>panel.open,show(b:Bed,now:number,own:boolean,act:{water:()=>void,move:()=>void,lift:()=>void}){
  const p=plants[b.kind],stage=stageOf(b,now),left=timeLeft(b,now)
  panel.innerHTML='<i></i><h3 id="plantCareName"></h3><p></p>';panel.querySelector('h3')!.textContent=nameOf(b.kind);panel.querySelector('i')!.append(picture(b.kind))
  panel.querySelector('p')!.textContent=p?(stage===3?p.note:stageName[stage]+' · '+waiting(left)+' 뒤에 활짝 피어.'+(b.wet?' 물은 이미 줬어.':'')):isBugKind(b.kind)?insects[b.kind-bugsFrom]!.note:goods[b.kind-goodsFrom]!.note
  const button=(text:string,run:()=>void,water=false)=>{const a=document.createElement('button');a.type='button';a.textContent=text;if(water)a.dataset.water='';a.onclick=()=>{panel.close();run()};panel.append(a)}
  if(own){if(p&&stage<3&&!b.wet)button('물 주기 · 더 빨리 자라',act.water,true);button('옮기기',act.move);button(p?(stage?'뽑아서 씨앗으로 돌리기':'씨앗 다시 꺼내기'):isBugKind(b.kind)?'잠시 치워 두기':'가방에 넣기',act.lift)}
  button('닫기',()=>{});if(!panel.open)panel.showModal()
 }}
}
