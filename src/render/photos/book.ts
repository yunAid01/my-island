import {emptyDecor,hungLimit,photoLimit,type PhotoCard,type PhotoChange,type Refusal} from '../../world/photos/album.js'
import type {PhotoShelf} from '../../app/photos/store.ts'
import {finished} from './compose.ts'
import {photoDesk} from './desk.ts'
import {button,el,photoLook,sureButton} from './look.ts'

// The album. It opens anywhere; decorating is done at the studio's desks.
export const refusals:Record<Exclude<Refusal,''>,string>={full:'사진첩이 가득 찼어. 사진을 한 장 지우고 다시 해 줘.',wall:'사진관 벽에는 한 사람이 '+hungLimit+'장까지 걸 수 있어.',missing:'이 사진은 이미 지워졌어.',invalid:'이 사진은 저장할 수 없어.'}
const day=(t:number)=>new Date(t).toLocaleDateString('ko-KR',{month:'long',day:'numeric'})
const lost='사진첩을 열지 못했어. 잠시 뒤에 다시 열어 줘.'
export function photoBook({shelf,names,places,changed}:{shelf:PhotoShelf,names:readonly string[],places:(id:string)=>string,changed:()=>void}){
 photoLook()
 const dialog=el('dialog',{id:'photoBook'}),page=el('div',{className:'pbPage'}),note=el('p',{className:'pbNote'});dialog.append(page);document.body.append(dialog)
 let photos:PhotoCard[]=[],studio=false,back:(()=>void)|undefined,turn=0
 const say=(text:string)=>{note.textContent=text}
 const title=(text:string,small:string,...more:Node[])=>el('div',{className:'pbHead'},el('h2',{},text,el('small',{},small)),...more)
 const close=()=>button('닫기',()=>dialog.close())
 async function act(change:PhotoChange){
  try{const no=await shelf.change(change);if(no){say(refusals[no]);return false}photos=await shelf.list();changed();return true}
  catch{say('저장하지 못했어. 잠시 뒤에 다시 해 줘.');return false}
 }
 function grid(text=''){
  back=undefined;turn++
  const list=el('div',{className:'pbGrid'},...photos.map(p=>{
   const b=button(day(p.taken)+' · '+places(p.place),()=>void look(p.id));b.prepend(el('img',{src:'data:image/jpeg;base64,'+p.thumb,alt:day(p.taken)+'에 '+places(p.place)+'에서 찍은 사진'}))
   if(p.hung||p.home)b.append(el('span',{className:'pbTag'},p.hung?'사진관':'우리 집'));return b
  }))
  if(!photos.length)list.append(el('p',{className:'pbEmpty'},'아직 사진이 없어.',el('br'),'놀이 메뉴에서 카메라를 꺼내 섬에 세우고 한 장 찍어 봐!'))
  say(text||(shelf.onAccount()?'':'지금은 사진이 이 기기에만 보관돼.'))
  page.replaceChildren(title('내 사진첩',photos.length+' / '+photoLimit,close()),note,list)
 }
 async function look(id:string,text=''){
  const p=photos.find(x=>x.id===id);if(!p)return grid()
  const mine=++turn,stage=el('div',{className:'pbStage'}),acts=el('div',{className:'pbActs'});back=()=>grid();say(text||'사진을 가져오는 중이야…')
  page.replaceChildren(title(day(p.taken),places(p.place),button('사진첩',()=>grid()),close()),note,stage,acts)
  try{
   const image=await shelf.image(id),picture=await finished(image,p.decor);if(mine!==turn)return
   say(text);stage.append(picture)
   const flip=(op:'hang'|'home',on:boolean,done:string)=>async()=>{if(await act({op,id,on}))void look(id,done)}
   if(studio)acts.append(button('꾸미기',()=>void decorate(id,image,p),'main'))
   acts.append(button(p.hung?'사진관에서 내리기':'사진관에 걸기',flip('hang',!p.hung,p.hung?'사진관 벽에서 내렸어.':shelf.onAccount()?'사진관 벽에 걸었어! 같은 월드 친구들도 볼 수 있어.':'사진관 벽에 걸었어!')),
    button(p.home?'우리 집에서 내리기':'우리 집에 걸기',flip('home',!p.home,p.home?'집 벽에서 내렸어.':'집 벽 액자에 넣었어!')),
    button('기기에 저장',()=>picture.toBlob(b=>{if(!b)return;const url=URL.createObjectURL(b);el('a',{href:url,download:'꾸익섬-'+new Date(p.taken).toISOString().slice(0,10)+'.jpg'}).click();setTimeout(()=>URL.revokeObjectURL(url),30000)},'image/jpeg',.92)),
    sureButton('지우기','정말 지울까?',()=>void act({op:'remove',id}).then(ok=>{if(ok)grid('사진을 지웠어.')})))
   if(!studio)acts.append(el('p',{className:'pbHint'},'액자, 스티커, 글씨는 문화의 거리 사진관에서 꾸밀 수 있어.'))
  }catch{if(mine===turn)say('사진을 가져오지 못했어. 잠시 뒤에 다시 열어 줘.')}
 }
 async function decorate(id:string,image:string,p:PhotoCard){
  const mine=++turn;back=()=>{}
  const desk=await photoDesk(page,image,p.decor??emptyDecor(),async result=>{
   if(!result){void look(id);return ''}
   const no=await shelf.change({op:'edit',id,...result});if(no)return refusals[no]
   photos=await shelf.list();changed();void look(id,'사진을 완성했어!');return ''
  })
  if(mine===turn)back=desk.leave
 }
 // Everything the people of this world have hung up, side by side.
 async function wall(){
  open();const mine=++turn,stage=el('div',{className:'pbStage many'});say('사진을 가져오는 중이야…');back=()=>dialog.close()
  page.replaceChildren(title('사진관 벽','',close()),note,stage)
  try{
   const hung=await shelf.wall();if(mine!==turn)return
   for(const h of hung){
    const picture=await shelf.image(h.id).then(i=>finished(i,h.decor)).catch(()=>undefined);if(mine!==turn)return
    if(picture)stage.append(el('figure',{},picture,el('figcaption',{},(names[h.seat]??'친구')+' · '+day(h.taken))))
   }
   say(hung.length?'':'아직 걸린 사진이 없어. 사진첩에서 마음에 드는 사진을 걸어 봐!')
  }catch{if(mine===turn)say(lost)}
 }
 function open(){if(!dialog.open)dialog.showModal()}
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(back)back();else dialog.close()})
 dialog.addEventListener('close',()=>{turn++;back=undefined;page.replaceChildren()})
 return {
  wall,opened:()=>dialog.open,
  async show(atStudio:boolean,hello=''){
   studio=atStudio;open();say('사진첩을 여는 중이야…');page.replaceChildren(title('내 사진첩','',close()),note);const mine=++turn
   try{photos=await shelf.list();if(mine!==turn)return;grid(hello&&'찰칵이: '+hello)}
   catch{if(mine===turn)say(lost)}
  }
 }
}
