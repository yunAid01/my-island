import {barrelNames,goodName,goodsFor} from '../../world/gifts/gift-bag.ts'
import {barrelLimit,readBarrel,stackLimit,type BarrelKind,type Parcel} from '../../world/gifts/gift-store.js'
import type {GiftHost,GiftPost} from '../../app/gift-post.ts'
import {barrelPhoto} from './barrel-photo.ts'
import {goodPhoto} from './good-photo.ts'
import {giftStyle} from './gift-menu-style.ts'

const offline='선물 보관함에 연결하지 못했어. 잠시 뒤에 다시 시도해 줘.'
// One opened barrel: what waits inside on one side, the player's bag on the other.
export function giftMenu(host:GiftHost,post:GiftPost,names:readonly string[],reset:()=>void,changed:()=>void){
 const style=document.createElement('style');style.textContent=giftStyle;document.head.append(style)
 const panel=document.createElement('dialog');panel.id='giftMenu';panel.setAttribute('aria-labelledby','giftTitle')
 panel.innerHTML=`<div class="top"><i></i><div><h2 id="giftTitle"></h2><p></p></div><button data-close>닫기</button></div>
 <section data-side="in"><h3></h3><div class="shelf"></div></section><section data-side="bag"><h3>내 가방에서 넣기</h3><div class="shelf"></div></section>
 <div class="bar"><output aria-live="polite"></output><button data-less aria-label="하나 빼기">−</button><b></b><button data-more aria-label="하나 더">+</button><button data-all>전부</button><button data-put>넣기</button></div>`
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!
 let barrel='',kind:BarrelKind='fishtub',pick='',count=1,busy=false,message=''
 const inside=():Parcel[]=>(post.last()?.waiting??[]).filter(p=>p.barrel===barrel).sort((a,b)=>a.time-b.time)
 const goods=()=>goodsFor({home:host.home(),book:host.book()},kind)
 const button=(text:string,run:()=>void)=>{const b=document.createElement('button');b.textContent=text;b.onclick=run;return b}
 const picture=(host:HTMLElement,id:string)=>{host.insertAdjacentHTML('afterbegin',goodPhoto(id))}
 const line=(tag:'span'|'small',text:string)=>{const e=document.createElement(tag);e.textContent=text;return e}
 async function run(task:()=>Promise<string>,done:string){
  if(busy)return
  busy=true;message='옮기는 중이야…';paint()
  try{message=await task()||done}catch{message=offline}
  busy=false;paint();changed()
 }
 function paint(){
  const list=inside(),bag=goods(),chosen=bag.find(g=>g.id===pick),most=Math.min(chosen?.held??0,stackLimit)
  if(!chosen)pick=''
  count=Math.max(1,Math.min(count,most))
  const holds=barrelNames[kind].holds
  get('[data-side=in] h3').textContent='안에 든 선물 '+list.length+' / '+barrelLimit
  const shelf=get('[data-side=in] .shelf'),mine=get('[data-side=bag] .shelf'),at=[shelf.scrollTop,mine.scrollTop] as const
  shelf.replaceChildren(...list.map(p=>{
   const card=document.createElement('div'),own=p.from===host.seat()
   const out=button(own?'도로 꺼내기':'선물 받기',()=>void run(()=>post.take(p.from,p.seq),goodName(p.good)+' '+p.n+'개를 가방에 넣었어!'));out.disabled=busy
   card.append(line('span',goodName(p.good)+' × '+p.n),line('small',own?'내가 넣었어':(names[p.from]??'친구')+'의 선물'),out);picture(card,p.good)
   return card
  }))
  if(!list.length){const p=document.createElement('p');p.textContent='아직 비어 있어. '+holds+josa(holds)+' 넣어 두면 누구든 꺼내 갈 수 있어.';shelf.append(p)}
  mine.replaceChildren(...bag.map(g=>{
   const b=button('',()=>{pick=g.id;count=1;message='';paint()});b.dataset.good=g.id;b.disabled=busy;b.setAttribute('aria-pressed',String(g.id===pick))
   b.append(line('span',g.name),line('small',g.held+'개 있어'));picture(b,g.id)
   return b
  }))
  if(!bag.length){const p=document.createElement('p');p.textContent='지금 가방에는 '+holds+(josa(holds)==='을'?'이':'가')+' 없어.';mine.append(p)}
  shelf.scrollTop=at[0];mine.scrollTop=at[1]
  get('output').textContent=message||(chosen?chosen.name+josa(chosen.name)+' 몇 개 넣을까?':bag.length?'넣을 것을 골라 줘.':holds+josa(holds)+' 모아서 다시 와 줘.')
  get('.bar b').textContent=chosen?String(count):''
  const off=(s:string,v:boolean)=>{get<HTMLButtonElement>(s).disabled=v}
  off('[data-less]',busy||!chosen||count<=1);off('[data-more]',busy||!chosen||count>=most);off('[data-all]',busy||!chosen||count>=most);off('[data-put]',busy||!chosen)
 }
 get('[data-less]').onclick=()=>{count--;message='';paint()}
 get('[data-more]').onclick=()=>{count++;message='';paint()}
 get('[data-all]').onclick=()=>{count=stackLimit;message='';paint()}
 get('[data-put]').onclick=()=>{const id=pick,n=count;void run(()=>post.put(barrel,kind,id,n),goodName(id)+' '+n+'개를 선물로 넣었어!')}
 get('[data-close]').onclick=()=>panel.close()
 panel.onclose=()=>reset()
 return {
  open:()=>panel.open,refresh:()=>{if(panel.open&&!busy)paint()},
  show(id:string){
   const found=readBarrel(id);if(!found||panel.open)return
   reset();barrel=id;kind=found.kind;pick='';count=1;message=''
   get('.top i').outerHTML='<i>'+barrelPhoto(kind)+'</i>'
   get('h2').textContent=barrelNames[kind].name
   get('.top p').textContent=(found.owner===host.seat()?'내':(names[found.owner]??'친구')+'의')+' 보관함 · 누구나 넣고 꺼낼 수 있어'
   paint();panel.showModal()
   void post.look().then(()=>{if(!busy)paint();changed()},()=>{if(!busy){message=offline;paint()}})
  }
 }
}
function josa(word:string){const code=word.charCodeAt(word.length-1)-0xac00;return code>=0&&code<11172&&code%28?'을':'를'}
