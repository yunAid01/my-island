import {leastSeats,mostSeats,onlineModes,onlineNames,type OnlineMode,type OnlineView} from '../../../world/cards/rooms/online-cards.ts'
import {dailyWin} from '../../../world/cards/rooms/ledger.ts'
import {stakes,type Stake} from '../../../world/cards/rooms/wager.ts'
import {worldNames as mailNames} from '../../online/island-storage.ts'
import type {CardPurse} from './card-purse.ts'
import {lesson} from './lesson.ts'
import {modeCover} from './mode-cover.ts'

export type Choice={mode:OnlineMode,seats:number,people:number,stake:Stake}
export type LobbyActs={alone(c:Choice):void,host(c:Choice):void,join(id:string):void,leave():void,start():void,tarot():void}
// Where a round can grow, say so before anything is staked.
const big=' 점수가 크면 건 마일리지의 네 배까지 오갈 수 있어요.',grows:Partial<Record<OnlineMode,string>>={matgo:big,gostop:big,poker:' 판을 키우면 세 배까지 오갈 수 있어요.'}
const make=<K extends keyof HTMLElementTagNameMap>(tag:K,cl='',text='')=>{const n=document.createElement(tag);n.className=cl;n.textContent=text;return n}
export function cardLobby(main:HTMLElement,o:{purse:CardPurse,online:boolean,role:number|null,acts:LobbyActs}){
 const choice:Choice={mode:'one',seats:4,people:1,stake:0},covers=new Map<OnlineMode,HTMLCanvasElement>()
 let taught:{mode:OnlineMode,list:HTMLElement}|undefined
 const button=(parent:Element,text:string,run:()=>void,key:string,cl='')=>{const b=make('button',cl,text);b.type='button';b.dataset.oc=key;b.onclick=run;parent.append(b);return b}
 const teach=(mode:OnlineMode)=>{if(taught?.mode!==mode)taught={mode,list:lesson(mode)};return taught.list}
 function row(title:string,items:readonly {text:string,on:boolean,key:string,run:()=>void,off?:boolean}[]){
  const box=make('div','oc-row');box.setAttribute('role','group');box.setAttribute('aria-label',title)
  for(const i of items){const b=button(box,i.text,i.run,i.key);b.setAttribute('aria-pressed',String(i.on));b.disabled=!!i.off}
  return [make('h3','',title),box]
 }
 function waiting(r:NonNullable<OnlineView['room']>){
  const left=make('div'),right=make('div'),two=make('div','oc-two'),seats=make('div','oc-seats'),mine=r.host===o.role
  for(const m of r.members)seats.append(make('span','oc-seat',mailNames[m]+(m===o.role?' · 나':'')))
  for(let i=r.members.length;i<r.seats;i++)seats.append(make('span','oc-seat','펫 친구'))
  left.append(make('h3','',onlineNames[r.mode]+' · '+r.seats+'자리'+(r.stake?' · '+r.stake+'마일':'')),seats,make('p','oc-note',mine?'친구가 자기 기기에서 이 방에 들어오면 자리가 채워져요. 빈자리는 펫 친구가 앉아요.':'방장이 시작할 때까지 기다려요.'))
  if(mine)button(left,'게임 시작',o.acts.start,'start','oc-go')
  button(left,'방 나가기',o.acts.leave,'leave','oc-go plain')
  right.append(make('h3','','규칙'),teach(r.mode));two.append(left,right);main.replaceChildren(two)
 }
 function render(state:OnlineView){
  if(state.room)return waiting(state.room)
  const {mode}=choice,least=leastSeats(mode),most=mostSeats(mode),set=(next:Partial<Choice>)=>{Object.assign(choice,next);render(state)}
  choice.seats=Math.max(least,Math.min(most,choice.seats));choice.people=Math.min(choice.people,choice.seats,4)
  if(!o.purse.can(choice.stake))choice.stake=0
  const focus=(document.activeElement as HTMLElement|null)?.dataset?.oc,scroll=main.scrollTop
  const tiles=make('div','oc-tiles');tiles.setAttribute('role','group');tiles.setAttribute('aria-label','게임 고르기')
  for(const m of onlineModes){
   let cover=covers.get(m);if(!cover)covers.set(m,cover=modeCover(m))
   const b=button(tiles,'',()=>set({mode:m}),m),lo=leastSeats(m),hi=mostSeats(m);b.append(cover,onlineNames[m],make('small','',lo===hi?lo+'명':lo+'~'+hi+'명'));b.setAttribute('aria-pressed',String(m===mode))
  }
  const two=make('div','oc-two'),left=make('div'),right=make('div')
  if(least<most)left.append(...row('몇 자리로 할까요?',[2,3,4,5].map(n=>({text:n+'명',on:n===choice.seats,key:'seats-'+n,run:()=>set({seats:n}),off:n<least||n>most}))))
  left.append(...row('이 기기에서 할 사람',[1,2,3,4].map(n=>({text:n===1?'나 혼자':n+'명',on:n===choice.people,key:'people-'+n,run:()=>set({people:n}),off:n>choice.seats}))))
  if(o.purse.open()){
   left.append(...row('마일리지 살짝 걸기',stakes.map(n=>({text:n?String(n):'그냥 하기',on:n===choice.stake,key:'stake-'+n,run:()=>set({stake:n}),off:!o.purse.can(n)||n>0&&choice.people>1}))))
   if(choice.stake&&choice.people>1)choice.stake=0
   left.append(make('p','oc-note',choice.people>1?'한 기기에서 돌려 할 때는 마일리지 없이 해요.':'섬 안의 마일리지로만 해요.'+(grows[mode]??'')+' 하루에 '+dailyWin+'까지만 딸 수 있고, 도중에 나가면 건 만큼은 돌아오지 않아요.'))
  }
  button(left,choice.people>1?choice.people+'명이 번갈아 시작':'펫 친구들과 시작',()=>o.acts.alone({...choice}),'solo','oc-go')
  if(o.online){
   button(left,'온라인 친구와 할 방 만들기',()=>o.acts.host({...choice}),'host','oc-go plum')
   if(state.offers.length)left.append(make('h3','','친구가 만든 방'))
   for(const f of state.offers){const b=button(left,mailNames[f.host]+'의 '+onlineNames[f.mode]+' · '+f.members.length+'/'+f.seats+(f.stake?' · '+f.stake+'마일':'')+' 들어가기',()=>o.acts.join(f.id),'join-'+f.host,'oc-go plain');b.disabled=!o.purse.can(f.stake)}
  }
  button(left,'복슬이 타로 · 오늘의 카드',o.acts.tarot,'tarot','oc-go plain')
  right.append(make('h3','','규칙'),teach(mode));two.append(left,right);main.replaceChildren(tiles,two)
  main.scrollTop=scroll;if(focus)main.querySelector<HTMLElement>('[data-oc="'+focus+'"]')?.focus({preventScroll:true})
 }
 return {render,choose(mode:OnlineMode){choice.mode=mode}}
}
