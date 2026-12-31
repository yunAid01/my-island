import type {Settlement} from '../../world/land/settlement.ts'
import type {Hall} from '../../world/halls/own-rooms.ts'
import {plants,plantsOf} from '../../world/halls/plants.ts'
import {goods} from '../../world/halls/goods.ts'
import {bugsFrom,goodsFrom,isBugKind,plantKinds} from '../../world/halls/save.js'
import {arrival,buyGood,buySeed,daysUntil,halls,held} from '../../world/halls/market.ts'
import {donateBug,insects} from '../../world/nature/insects.ts'
import {badge,card,cell,friendRow,growing,islandOf,miles} from './cards.ts'
import {dressBook} from './style.ts'
export type Tab='bag'|'shop'|'guide'|'friends'
export type BookLink={state:()=>Settlement,save:()=>unknown,locked:()=>boolean,now:()=>number,inside:()=>boolean,at:(hall:Hall)=>boolean,toHall:(hall:Hall)=>void,take:(hall:Hall,kind:number)=>void,friends:(hall:Hall)=>readonly {role:number,name:string,beds:number}[],visit:(hall:Hall,role:number|undefined)=>void,visiting:()=>number|undefined}
const words={garden:{title:'정원 수첩',mine:'내 온실로 가기',room:'온실',other:'곤충원',tabs:{bag:'놓을 것',shop:'씨앗과 장식품',guide:'식물 도감',friends:'친구 온실'}},
 bugs:{title:'곤충관 수첩',mine:'내 곤충관으로 가기',room:'곤충관',other:'식물원',tabs:{bag:'놓을 것',shop:'장식품',guide:'곤충 기증',friends:'친구 곤충관'}}} as const
const pageOrder=['bag','shop','guide','friends'] as const
const press=(row:HTMLElement,run:()=>void)=>{const b=row.querySelector('button');if(b)b.onclick=run;return row}
/** One seed on a shop shelf, on any island. */
export function seedRow(s:Settlement,kind:number,now:number,locked:boolean,buy:()=>void){
 const p=plants[kind]!,late=daysUntil(p,now)>0,n=held(s,kind)
 return press(card(kind,p.name+' '+badge(p),p.note+'<br>'+growing(p)+(n?' · 가방에 '+n+'개':''),late?arrival(p,now):miles(p.price),late||locked||s.miles<p.price),buy)
}
export function hallBook(link:BookLink){
 dressBook()
 const panel=document.createElement('dialog');panel.id='gardenBook';panel.setAttribute('aria-labelledby','gardenBookTitle')
 panel.innerHTML=`<div class="front"><h2 id="gardenBookTitle"></h2><span class="purse"></span><button type="button" data-wing></button><button type="button" data-close>닫기</button></div><nav>${pageOrder.map(id=>`<button type="button" data-tab="${id}"></button>`).join('')}</nav><div class="shelf"></div><p class="keeper" role="status"></p>`
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!,shelf=get('.shelf')
 let tab:Tab='bag',hall:Hall='garden'
 const head=(text:string)=>{const h=document.createElement('h3');h.textContent=text;return h},line=(text:string)=>{const p=document.createElement('p');p.textContent=text;return p}
 const deal=(run:()=>boolean,text:string)=>()=>{if(link.locked()){paint('저장 상태를 확인해 줘.');return}const ok=run();if(ok)link.save();paint(ok?text:'지금은 할 수 없어.')}
 // From outside there is no way in but the door, so a stall only says what is in the bag.
 const place=(kind:number)=>()=>{panel.close();link.take(hall,kind)}
 const pages:Record<Tab,()=>HTMLElement[]>={
  bag(){
   const s=link.state(),bugs=hall==='bugs'?insects.map((_,i)=>bugsFrom+i):[],kinds=[...bugs,...goods.map(g=>g.kind),...plants.map(p=>p.kind)].filter(k=>held(s,k))
   if(!kinds.length)return [line(hall==='garden'?'아직 놓을 것이 없어. 꾸익섬 씨앗과 장식품은 식물원 앞 매대에서, 다른 섬 씨앗은 그 섬 항구 가게에서 살 수 있어.':'아직 놓을 것이 없어. 잡은 곤충을 기증하면 여기에 둘 수 있고, 장식품은 곤충원 앞 매대에서 팔아.')]
   return [...link.inside()?[]:[line(words[hall].other==='곤충원'?'식물원 안쪽 문으로 들어가면 나의 온실에 놓을 수 있어.':'곤충원 안쪽 문으로 들어가면 나의 곤충관에 놓을 수 있어.')],...kinds.map(k=>{
    const p=plants[k],text=isBugKind(k)?insects[k-bugsFrom]!.name:p?p.name+' '+badge(p):goods[k-goodsFrom]!.name
    return press(card(k,text,isBugKind(k)?'기증한 곤충이야':held(s,k)+'개 있어'+(p?'<br>'+growing(p):''),link.inside()?p?'심으러 가기':'놓으러 가기':undefined),place(k))})]
  },
  shop(){
   const s=link.state(),now=link.now(),away=plants.filter(p=>p.region!=='home'&&p.rarity!=='common'&&!daysUntil(p,now))
   const seeds=hall==='garden'?[head('꾸익섬 씨앗'),...plantsOf('home').map(p=>seedRow(s,p.kind,now,link.locked(),deal(()=>buySeed(link.state(),p.kind,'home',link.now()),p.name+' 씨앗이야. 예쁘게 키워 줘!'))),
    head('오늘 다른 섬에 들어온 귀한 씨앗'),line(away.map(p=>islandOf(p)+' '+p.name).join(', ')+'. 그 섬 항구 가게에서만 팔아.')]:[]
   return [head('장식품'),...goods.filter(g=>g.stall===hall).map(g=>{const n=held(s,g.kind);return press(card(g.kind,g.name,g.note+(n?'<br>가방에 '+n+'개':''),miles(g.price),link.locked()||s.miles<g.price),deal(()=>buyGood(link.state(),g.kind),g.name+', 잘 골랐어! 온실에도 곤충관에도 놓을 수 있어.'))}),
    line(words[hall].other+' 앞 매대에는 '+goods.filter(g=>g.stall!==hall).map(g=>g.name).join(', ')+'도 있어.'),...seeds]
  },
  guide(){
   const s=link.state(),now=link.now()
   if(hall==='garden'){
    const seen=halls(s).seen
    return [line('활짝 피우면 도감에 남아. 처음 피운 식물은 마일도 받아! 지금 '+seen.length+' / '+plantKinds+'종'),...plants.map(p=>{const got=seen.includes(p.kind);return cell(p.kind,got,p.name,badge(p)+'<small>'+islandOf(p)+(got?'':p.rarity==='common'?' · 늘 있어':'<br>'+arrival(p,now))+'</small>')})]
   }
   const bag=s.insects,given=bag?.donated??[]
   return [line('기증한 곤충은 꾸익 곤충원에서 살고, 나의 곤충관에도 원하는 자리에 둘 수 있어. 지금 '+given.length+' / '+insects.length+'종'),...insects.map((bug,i)=>{
    const got=given.includes(i),kind=bugsFrom+i,n=bag?.counts[i]??0,free=held(s,kind)>0
    const box=cell(kind,got||!!bag?.total[i],bug.name,'<small>'+(got?free?'놓을 수 있어':'곤충관에 놓았어':n?'가방에 '+n+'마리':bug.place)+'</small>',got?free&&link.inside()?'놓기':undefined:n?'기증하기':undefined)
    return press(box,got?place(kind):deal(()=>donateBug(link.state(),i),bug.name+' 기증했어! 이제 나의 곤충관에 놓을 수 있어.'))})]
  },
  friends(){
   const out:HTMLElement[]=[],name=words[hall].room,walk=(role:number|undefined)=>()=>{panel.close();link.visit(hall,role)}
   if(!link.inside())return [line('친구 '+name+'은 '+(hall==='garden'?'식물원':'곤충원')+' 안에 들어가면 구경할 수 있어.')]
   if(link.visiting()!==undefined)out.push(friendRow('나의 '+name,'내가 꾸민 곳으로 돌아가기','돌아가기',walk(undefined)))
   for(const f of link.friends(hall))if(f.role!==link.visiting())out.push(friendRow(f.name+'의 '+name,'놓은 것 '+f.beds+'개','구경 가기',walk(f.role)))
   return out.length?out:[line('아직 구경할 곳이 없어. 친구와 함께 접속하면 친구가 꾸민 '+name+'이 여기에 나타나.')]
  }
 }
 function paint(message?:string){
  const at=shelf.scrollTop,same=shelf.dataset.tab===tab,text=words[hall],wing=get('[data-wing]')
  get('h2').textContent=text.title;panel.dataset.hall=hall;wing.textContent=text.mine;wing.hidden=!link.inside()||link.at(hall)
  get('.purse').textContent=link.state().miles.toLocaleString('ko-KR')
  for(const b of panel.querySelectorAll<HTMLElement>('nav [data-tab]')){const id=b.dataset.tab as Tab;b.textContent=text.tabs[id];b.setAttribute('aria-pressed',String(id===tab))}
  shelf.dataset.tab=tab;shelf.replaceChildren(...pages[tab]());shelf.scrollTop=same?at:0
  if(message!==undefined)get('.keeper').textContent=message
 }
 for(const b of panel.querySelectorAll<HTMLElement>('nav [data-tab]'))b.onclick=()=>{tab=b.dataset.tab as Tab;paint('')}
 get('[data-close]').onclick=()=>panel.close();get('[data-wing]').onclick=()=>{panel.close();link.toHall(hall)}
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 return {open:()=>panel.open,show(where:Hall,which:Tab,message=''){if(panel.open)return;hall=where;tab=which;panel.showModal();paint(message);get<HTMLElement>('nav [data-tab="'+tab+'"]').focus({preventScroll:true})}}
}
