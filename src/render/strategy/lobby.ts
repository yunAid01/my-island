import {levels,type Level} from '../../world/strategy/computer.ts'
import {sets} from '../../world/strategy/janggi.ts'
import type {Offer,StrategyView} from '../../world/strategy/session.ts'
import type {Kind,Side} from '../../world/strategy/types.ts'
import {lessons,sideName} from '../../world/strategy/words.ts'
import {teachers} from '../../world/cards/rooms/card-guide.ts'
import {teacherFace} from '../cards/rooms/teacher-faces.ts'
import {worldNames} from '../online/island-storage.ts'
import {covers} from './covers.ts'

export type Choice={kind:Kind,with:'pet'|'local'|'online',level:Level,side:Side,mine:number,theirs:number,hangul:boolean}
export type LobbyActs={start():void,host():void,join(o:Offer):void,cancel():void,changed():void}
export const kindNames:Record<Kind,string>={janggi:'장기',chess:'체스'}
// A pet for each level, the sleepiest first.
export const petFor=[['boksul','복슬이'],['curl','곱슬이'],['wawa','와와']] as const
const make=<K extends keyof HTMLElementTagNameMap>(tag:K,cl='',text='')=>{const n=document.createElement(tag);n.className=cl;n.textContent=text;return n}
export function lessonList(kind:Kind){
 const list=make('ul','cl')
 for(const [who,text] of lessons[kind]){
  const li=make('li',who==='spoon'?'right':''),fig=make('figure'),img=make('img')
  img.src=teacherFace(who);img.alt='';fig.append(img,teachers[who]);li.append(fig,make('p','',text));list.append(li)
 }
 return list
}
export function strategyLobby(main:HTMLElement,c:Choice,online:boolean,acts:LobbyActs){
 const button=(parent:Element,text:string,run:()=>void,key:string,cl='')=>{const b=make('button',cl,text);b.type='button';b.dataset.st=key;b.onclick=run;parent.append(b);return b}
 function row(title:string,items:readonly {text:string,on:boolean,key:string,run:()=>void}[]){
  const box=make('div','oc-row');box.setAttribute('role','group');box.setAttribute('aria-label',title)
  for(const i of items)button(box,i.text,i.run,i.key).setAttribute('aria-pressed',String(i.on))
  return [make('h3','',title),box]
 }
 function waiting(v:StrategyView){
  const left=make('div'),right=make('div'),two=make('div','oc-two')
  left.append(make('h3','',kindNames[v.kind]),make('p','oc-note',v.hosting?'친구도 꾸버랜드 보드게임에서 '+kindNames[v.kind]+'를 열고 "온라인 친구와"를 고르면 이 방이 보여요. 친구가 앉으면 바로 시작해요.':'친구의 판에 앉는 중이에요.'))
  button(left,'그만 기다리기',acts.cancel,'cancel','oc-go plain');right.append(make('h3','','규칙'),lessonList(v.kind));two.append(left,right);main.replaceChildren(two)
 }
 function render(v:StrategyView){
  if(v.waiting)return waiting(v)
  const set=(next:Partial<Choice>)=>{Object.assign(c,next);acts.changed();render(v)},focus=(document.activeElement as HTMLElement|null)?.dataset?.st,scroll=main.scrollTop
  const tiles=make('div','st-tiles');tiles.setAttribute('role','group');tiles.setAttribute('aria-label','게임 고르기')
  for(const kind of ['janggi','chess'] as const){const b=button(tiles,'',()=>set({kind}),kind);b.innerHTML=covers[kind];b.append(kindNames[kind]);b.setAttribute('aria-pressed',String(c.kind===kind))}
  const two=make('div','oc-two'),left=make('div'),right=make('div'),opening=(title:string,key:'mine'|'theirs')=>row(title,sets.map((name,i)=>({text:name,on:c[key]===i,key:key+i,run:()=>set({[key]:i})})))
  left.append(...row('누구와 둘까요?',[['pet','펫 친구와'],['local','한 기기에서 둘이'],...(online?[['online','온라인 친구와']]:[])].map(([id,text])=>({text:text!,on:c.with===id,key:id!,run:()=>set({with:id as Choice['with']})}))))
  if(c.with==='pet')left.append(...row('얼마나 잘 두는 친구로 할까요?',levels.map((name,i)=>({text:name+' · '+petFor[i]![1],on:c.level===i,key:'level'+i,run:()=>set({level:i as Level})}))))
  if(c.with!=='local')left.append(...row('내 편',([1,-1] as const).map(s=>({text:sideName(c.kind,s)+(s>0?' · 먼저':c.kind==='janggi'?' · 덤 1.5점':' · 나중'),on:c.side===s,key:'side'+s,run:()=>set({side:s})}))))
  if(c.kind==='janggi'){
   if(c.with==='local')left.append(...opening('초의 상차림','mine'),...opening('한의 상차림','theirs'))
   else left.append(...opening('내 상차림','mine'))
   left.append(...row('말 글자',[[false,'한자'],[true,'한글']].map(([on,text])=>({text:text as string,on:c.hangul===on,key:'letters'+on,run:()=>set({hangul:on as boolean})}))))
  }
  if(c.with==='online'){
   const open=v.offers.filter(f=>f.kind===c.kind)
   if(open.length)left.append(make('h3','','친구가 기다리고 있어요'))
   for(const f of open)button(left,worldNames[f.host]+'의 판에 앉기 · 나는 '+sideName(f.kind,-f.side as Side)+(f.kind==='janggi'?' (친구 상차림 '+sets[f.set]+')':''),()=>acts.join(f),'join-'+f.host,'oc-go plum')
   button(left,'내 판을 펴고 친구 기다리기',acts.host,'host',open.length?'oc-go plain':'oc-go')
   const other=v.offers.find(f=>f.kind!==c.kind);if(other)left.append(make('p','oc-note',worldNames[other.host]+' 친구가 '+kindNames[other.kind]+' 판을 펴 두었어요.'))
  }else button(left,'시작하기',acts.start,'start','oc-go')
  right.append(make('h3','','규칙'),lessonList(c.kind));two.append(left,right);main.replaceChildren(tiles,two)
  main.scrollTop=scroll;if(focus)main.querySelector<HTMLElement>('[data-st="'+focus+'"]')?.focus({preventScroll:true})
 }
 return {render}
}
