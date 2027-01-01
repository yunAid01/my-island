import {emptyDecor,photoLimits,type HungPhoto,type PhotoCard,type PhotoChange,type Refusal} from '../../world/photos/album.js'
import type {PhotoShelf} from '../../app/photos/store.ts'
import {turned} from '../../world/photos/leaf.ts'
import {finished} from './compose.ts'
import {photoDesk} from './desk.ts'
import {groupGrid} from './group.ts'
import {leaf,leafKeys} from './leaves.ts'
import {button,el,photoLook,sureButton} from './look.ts'

// The album. It opens anywhere; decorating is done at the studio's desks.
export const refusals:Record<Exclude<Refusal,''>,string>={full:'사진첩이 가득 찼어. 사진을 한 장 지우고 다시 해 줘.',wall:'사진관 벽에 내 자리가 꽉 찼어. 걸어 둔 사진을 한 장 내리고 다시 해 줘.',missing:'이 사진은 이미 지워졌어.',invalid:'이 사진은 저장할 수 없어.'}
const day=(t:number)=>new Date(t).toLocaleDateString('ko-KR',{month:'long',day:'numeric'})
const lost='사진첩을 열지 못했어. 잠시 뒤에 다시 열어 줘.'
export function photoBook({shelf,names,places,changed}:{shelf:PhotoShelf,names:readonly string[],places:(id:string)=>string,changed:()=>void}){
 photoLook()
 const dialog=el('dialog',{id:'photoBook'}),page=el('div',{className:'pbPage'}),note=el('p',{className:'pbNote'});dialog.append(page);document.body.append(dialog)
 let photos:PhotoCard[]=[],hung:HungPhoto[]=[],person:number|undefined,flip:((step:number)=>void)|undefined,studio=false,back:(()=>void)|undefined,turn=0
 const nameOf=(seat:number)=>names[seat]??'친구'
 const say=(text:string)=>{note.textContent=text}
 const title=(text:string,small:string,...more:Node[])=>el('div',{className:'pbHead'},el('h2',{},text,el('small',{},small)),...more)
 const close=()=>button('닫기',()=>dialog.close())
 async function act(change:PhotoChange){
  try{const no=await shelf.change(change);if(no){say(refusals[no]);return false}photos=await shelf.list();changed();return true}
  catch{say('저장하지 못했어. 잠시 뒤에 다시 해 줘.');return false}
 }
 /** Back among many photos the arrow keys walk the buttons again, as in any other window. */
 const settle=()=>{delete dialog.dataset.arrows;delete dialog.dataset.keys;flip=undefined;return ++turn}
 const tabs=(mine:boolean)=>el('nav',{},...([['우리 단체',!mine,()=>void group()],['내 사진첩',mine,()=>void own()]] as const).map(([text,on,go])=>{const b=button(text,go);b.ariaCurrent=String(on);return b}))
 const mark=(id:string)=>{const b=[...page.querySelectorAll<HTMLElement>('[data-photo]')].find(b=>b.dataset.photo===id);b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest'})}
 function grid(text='',seen=''){
  settle();back=undefined
  const list=el('div',{className:'pbGrid'},...photos.map(p=>{
   const b=button(day(p.taken)+' · '+places(p.place),()=>void look(p.id));b.prepend(el('img',{src:'data:image/jpeg;base64,'+p.thumb,alt:day(p.taken)+'에 '+places(p.place)+'에서 찍은 사진'}));b.dataset.photo=p.id
   if(p.hung||p.home)b.append(el('span',{className:'pbTag'},p.hung?'사진관':'우리 집'));return b
  }))
  if(!photos.length)list.append(el('p',{className:'pbEmpty'},'아직 사진이 없어.',el('br'),'놀이 메뉴에서 카메라를 꺼내 섬에 세우고 한 장 찍어 봐!'))
  say(text||(shelf.onAccount()?'':'지금은 사진이 이 기기에만 보관돼.'))
  page.replaceChildren(title('사진첩',photos.length+' / '+photoLimits(names.length).album,close()),tabs(true),note,list);mark(seen)
 }
 function together(text='',seen=''){
  const mine=settle();back=undefined
  say(text||(hung.length?'사진관에 걸어 둔 사진이야. 한 사람이 '+photoLimits(names.length).wall+'장까지 걸 수 있어.':''))
  page.replaceChildren(title('사진첩',(person===undefined?'우리 단체 '+hung.length:nameOf(person)+' '+hung.filter(h=>h.seat===person).length+' / '+photoLimits(names.length).wall)+'장',close()),tabs(false),note,...groupGrid({shelf,wall:hung,seat:person,name:nameOf,day,current:()=>mine===turn,look:id=>void look(id,'',0,true),pick:seat=>{person=seat;together();page.querySelector<HTMLElement>('.pbPeople [aria-pressed=true]')?.focus()}}));mark(seen)
 }
 /** Fetches a list while the window already stands open. */
 async function fetched(get:()=>Promise<void>,then:()=>void){
  const mine=settle();back=undefined;say('사진첩을 여는 중이야…');page.replaceChildren(title('사진첩','',close()),note)
  try{await get();if(mine===turn)then()}catch{if(mine===turn)say(lost)}
 }
 const own=(text='')=>fetched(async()=>{photos=await shelf.list()},()=>grid(text))
 const group=(then=()=>together())=>fetched(async()=>{hung=await shelf.wall();person=undefined},then)
 // One photo, large. Friends' photos are only looked at; one's own can be put to use.
 async function look(id:string,text='',came=0,ofGroup=false){
  const list:readonly (PhotoCard|HungPhoto)[]=ofGroup?hung.filter(h=>person===undefined||h.seat===person):photos,at=list.findIndex(x=>x.id===id),p=list[at]
  if(!p)return ofGroup?together():grid()
  const mine=settle(),many=list.length>1,go=(step:number)=>void look(list[turned(at,step,list.length)]!.id,'',step,ofGroup),{stage,show}=leaf(many,came,go),acts=el('div',{className:'pbActs'}),leave=()=>ofGroup?together('',id):grid('',id)
  flip=many?go:undefined;back=leave;say(text);dialog.dataset.arrows='own';dialog.dataset.keys=(many?'← → 사진 넘기기|↑ ↓ 버튼 고르기':'방향키 버튼 고르기')+'|Esc 사진첩으로'
  page.replaceChildren(title('seat' in p?nameOf(p.seat):day(p.taken),('seat' in p?day(p.taken):places(p.place))+(many?' · '+(at+1)+' / '+list.length:''),button('사진첩',leave),close()),note,stage,...('seat' in p?[]:[acts]));stage.focus({preventScroll:true})
  try{
   const image=await shelf.image(id),picture=await finished(image,p.decor);if(mine!==turn)return
   show(picture);if(many)for(const step of [1,-1])void shelf.image(list[turned(at,step,list.length)]!.id).catch(()=>{})
   if('seat' in p)return
   const set=(op:'hang'|'home',on:boolean,done:string)=>async()=>{if(await act({op,id,on}))void look(id,done)}
   if(studio)acts.append(button('꾸미기',()=>void decorate(id,image,p),'main'))
   acts.append(button(p.hung?'사진관에서 내리기':'사진관에 걸기',set('hang',!p.hung,p.hung?'사진관 벽에서 내렸어.':shelf.onAccount()?'사진관 벽에 걸었어! 같은 월드 친구들도 볼 수 있어.':'사진관 벽에 걸었어!')),
    button(p.home?'우리 집에서 내리기':'우리 집에 걸기',set('home',!p.home,p.home?'집 벽에서 내렸어.':'집 벽 액자에 넣었어!')),
    button('기기에 저장',()=>picture.toBlob(b=>{if(!b)return;const url=URL.createObjectURL(b);el('a',{href:url,download:'꾸익섬-'+new Date(p.taken).toISOString().slice(0,10)+'.jpg'}).click();setTimeout(()=>URL.revokeObjectURL(url),30000)},'image/jpeg',.92)),
    sureButton('지우기','정말 지울까?',()=>void act({op:'remove',id}).then(ok=>{if(ok)grid('사진을 지웠어.')})))
   if(!studio)acts.append(el('p',{className:'pbHint'},'액자, 스티커, 글씨는 문화의 거리 사진관에서 꾸밀 수 있어.'))
  }catch{if(mine===turn){stage.querySelector('.pbWait')?.remove();say('사진을 가져오지 못했어. 잠시 뒤에 다시 열어 줘.')}}
 }
 async function decorate(id:string,image:string,p:PhotoCard){
  const mine=settle();back=()=>{}
  const desk=await photoDesk(page,image,p.decor??emptyDecor(),async result=>{
   if(!result){void look(id);return ''}
   const no=await shelf.change({op:'edit',id,...result});if(no)return refusals[no]
   photos=await shelf.list();changed();void look(id,'사진을 완성했어!');return ''
  })
  if(mine===turn)back=desk.leave
 }
 function open(){if(!dialog.open)dialog.showModal()}
 leafKeys(dialog,()=>flip)
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(back)back();else dialog.close()})
 dialog.addEventListener('close',()=>{settle();back=undefined;page.replaceChildren()})
 return {
  opened:()=>dialog.open,
  /** The studio's wall, photo by photo; one person's part of it or all. */
  wall(seat?:number){studio=true;open();void group(()=>{person=seat;const first=hung.find(h=>seat===undefined||h.seat===seat);if(first)void look(first.id,'',0,true);else together()})},
  show(atStudio:boolean){studio=atStudio;open();return own()},
  /** At the counter: everybody's photos, or one's own while nobody has hung any. */
  counter(hello:string){
   studio=true;open()
   return fetched(async()=>{hung=await shelf.wall();person=undefined;if(!hung.length)photos=await shelf.list()},()=>{const text='찰칵이: '+hello;if(hung.length)together(text);else grid(text)})
  }
 }
}
