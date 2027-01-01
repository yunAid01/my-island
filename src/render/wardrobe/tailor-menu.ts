import {islandNow} from '../../island-time.ts'
import {visitShop} from '../people/shop-crew.ts'
import type {Profile} from '../online/profile.ts'
import {seatNames} from '../online/island-storage.ts'
import {designerOf,hatless,soloHat} from '../../world/wardrobe/designer-clothes.ts'
import {keptHat,clothes,rubiesOf} from '../../world/wardrobe/player-clothes.ts'
import {gradeNames,clothingSeason} from '../../world/wardrobe/season-clothes.ts'
import {produceName,type Settlement} from '../../world/land/settlement.ts'

import {tailorBook,mirror,rackOf,gradeOf,rackNames,rackItems,racks,samples} from './tailor-parts.ts'
import {style} from './tailor-style.ts'
export {tailorBook,rackOf,gradeOf,rackItems,rackNames} from './tailor-parts.ts'
// Sets from the far islands hang here once they are owned.
const far=7
export function tailorMenu(profile:Profile|null,active:()=>number,home:Settlement,save:()=>void,notice:(s:string)=>void,avatar?:(owner:number)=>string|undefined){
 const book=tailorBook(profile,home,save)
 const panel=document.createElement('dialog')
 panel.id='tailorMenu'
 panel.setAttribute('aria-labelledby','tailorTitle')
 const stars=(i:number)=>i<18||designerOf(clothes[i])?'':'★'.repeat(gradeOf(i)+1)
 panel.innerHTML=`<style>${style}</style>
 <div class="front"><h2 id="tailorTitle">바늘꽃 옷집</h2><span class="purse"></span><button data-close aria-label="닫기">닫기</button></div>
 <p class="shopkeeper"></p>
 <div class="boutique"><div class="fitting">
 <div class="mirror"><div class="glass"></div><span class="grade"></span><button class="turn" aria-label="캐릭터 90도 돌리기">↻ 돌리기</button><button class="runningGear" hidden aria-pressed="false">러닝화·안경 미리보기</button></div>
 <p class="about" role="status"></p><div class="price"></div>
 <div class="order"><button data-cancel hidden>취소</button><button hidden id="closetSwitch">모자·장식</button><button id="tailorWear"></button></div></div>
 <div class="stock"><nav class="racks" aria-label="계절">${rackNames.map((name,i)=>`<button data-rack="${i}">${name}</button>`).join('')}</nav>
 <div class="rail">${racks.flat().map(i=>`<button data-look="${i}" style="--dye:#${clothes[i]!.color.toString(16).padStart(6,'0')}"><i></i>${stars(i)?`<em aria-label="${gradeNames[gradeOf(i)]}">${stars(i)}</em>`:''}${clothes[i]!.name}<small></small></button>`).join('')}<p class="empty" hidden>여기엔 아직 옷이 없어.</p></div></div></div>`
 document.body.append(panel)
 const get=(s:string)=>panel.querySelector<HTMLElement>(s)!
 const wear=panel.querySelector<HTMLButtonElement>('#tailorWear')!
 const cancel=get('[data-cancel]'),about=get('.about'),rail=get('.rail'),accessory=get('#closetSwitch')
 const cards=new Map(clothes.map((_,i)=>[i,get('[data-look="'+i+'"]')] as const))
 let model:ReturnType<typeof mirror>|undefined,picture:ReturnType<typeof samples>|undefined
 let owner=0,index=0,rack=0,confirm=false,closet=false,hats=false,gear=false
 function listed(){const {owned}=book.read(owner);return rackItems(rack).filter(i=>(!closet&&rack!==far||owned.includes(i))&&(!hats||!hatless(clothes[i])))}
 function paint(message=''){
  const closetState=book.read(owner),item=clothes[index]!,owned=closetState.owned.includes(index)
  const accessoryIndex=closetState.hat??closetState.wearing,worn=hats?hatless(clothes[accessoryIndex])?0:accessoryIndex:closetState.wearing,solo=soloHat(item),current=solo?closetState.hat===index:worn===index
  accessory.hidden=!closet
  accessory.textContent=hats?'옷 고르기':'모자·장식'
  get('#tailorTitle').textContent=closet?(hats?'모자와 장식':'내 옷장'):'바늘꽃 옷집'
  const needs:[string,number,number,string][]=[]
  if(!owned){
   if(item.ruby)needs.push(['루비',rubiesOf(home),item.ruby,''])
   if(item.miles)needs.push(['마일',home.miles,item.miles,'miles'])
   if(item.wood)needs.push(['목재',home.wood,item.wood,'wood'])
   item.stock.forEach((n,i)=>{if(n)needs.push([produceName(i),home.stock[i]??0,n,''])})
  }
  const short=needs.filter(([,have,need])=>have<need)
  get('.purse').textContent=home.miles.toLocaleString('ko-KR')
  for(const tab of panel.querySelectorAll<HTMLButtonElement>('[data-rack]')){
   tab.hidden=(closet||Number(tab.dataset.rack)===far)&&!rackItems(Number(tab.dataset.rack)).some(i=>closetState.owned.includes(i)&&(!hats||!hatless(clothes[i])))
   tab.setAttribute('aria-pressed',String(Number(tab.dataset.rack)===rack))
  }
  const list=new Set(listed())
  for(const [i,card] of cards){
   const look=clothes[i]!
   card.hidden=!list.has(i)
   card.setAttribute('aria-pressed',String(i===index))
   card.toggleAttribute('data-own',!closet&&closetState.owned.includes(i))
   card.querySelector('small')!.textContent=worn===i||soloHat(look)&&closetState.hat===i?(hats||soloHat(look)?'착용 중':'입는 중'):hats?(i?'장식':'벗기'):closetState.owned.includes(i)?'내 옷':
    look.ruby?'루비 '+look.ruby+'개':look.miles?look.miles.toLocaleString('ko-KR')+' 마일'+(look.wood?'+재료':''):'재료로 만들기'
  }
  get('.empty').hidden=list.size>0
  const both=!!item.miles&&!!item.wood,verb=item.ruby||item.miles&&!both?'구매':'제작'
  get('.grade').textContent=index<18||designerOf(clothes[index])?rackNames[rackOf(index)]!:gradeNames[gradeOf(index)]+' '+stars(index)
  const words=message||(hats?(index?'모자나 머리 장식만 바꿔 볼까?':'모자와 머리 장식을 벗어.'):confirm?verb+'할까?':item.note),name=document.createElement('b')
  name.textContent=item.name;about.replaceChildren(name,words)
  get('.price').innerHTML=owned?'<span>'+seatNames()[owner]+'의 옷장에 있어</span>':
   needs.map(([label,have,need,kind])=>`<span ${kind?'data-kind="'+kind+'"':''} class="${have<need?'short':''}">${label} ${have.toLocaleString('ko-KR')} / ${need.toLocaleString('ko-KR')}</span>`).join('')
  const locked=!!profile?.locked()
  wear.textContent=current?(hats||solo?'착용 중':'지금 입은 옷'):hats?(index?'장식 바꾸기':'장식 벗기'):locked?'저장 상태를 확인해 줘':short.length?(short[0]![0]==='루비'?'루비가 부족해':short.length===1&&short[0]![0]==='마일'?'마일이 부족해':'재료가 부족해'):owned?solo?'모자 쓰기':'갈아입기':confirm?verb+' 확정':verb+'하기'
  wear.disabled=current||short.length>0||locked
  cancel.hidden=!confirm
 }
 function show(){
  rail.scrollTop=0
  try{picture??=samples();picture(listed().map(i=>[i,cards.get(i)!.querySelector('i')!]))}
  catch{/* The dyed card stays when this device cannot draw the picture. */}
 }
 function select(i:number){
  index=i
  if(designerOf(clothes[i])?.designer!=='runner'||hats)gear=false
  const gearButton=get('.runningGear');gearButton.hidden=hats||designerOf(clothes[i])?.designer!=='runner';gearButton.setAttribute('aria-pressed',String(gear))
  confirm=false
  paint()
  try{
   model??=mirror(get('.glass'))
   const closetState=book.read(owner)
   model.show(owner,hats||soloHat(clothes[i])?closetState.wearing:index,avatar?.(owner),hats||soloHat(clothes[i])?index:keptHat(closetState,index),gear)
  }catch{
   get('.glass').textContent='거울을 켜지 못했어.'
   get('.turn').hidden=true
  }
 }
 function browse(){
  const list=listed()
  if(list.length&&!list.includes(index))select(list[0]!);else paint()
  show()
 }
 for(const tab of panel.querySelectorAll<HTMLButtonElement>('[data-rack]'))tab.onclick=()=>{rack=Number(tab.dataset.rack);browse()}
 for(const [i,card] of cards)card.onclick=()=>select(i)
 get('.turn').onclick=()=>model?.rotate()
 get('.runningGear').onclick=()=>{gear=!gear;select(index)}
 get('[data-close]').onclick=()=>panel.close()
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()
 }
 cancel.onclick=()=>{confirm=false;paint();wear.focus()}
 accessory.onclick=()=>{
  if(!closet)return
  hats=!hats
  const closetState=book.read(owner),chosen=closetState.hat??closetState.wearing,next=hats?hatless(clothes[chosen])?0:chosen:closetState.wearing
  rack=rackOf(next)
  select(next);show()
 }
 wear.onclick=()=>{
  if(owner!==active()||!panel.open)return
  if(!book.read(owner).owned.includes(index)&&!confirm){confirm=true;paint();return}
  confirm=false
  const result=book.apply(owner,index,hats)
  const message={saved:hats?(index?'모자와 장식을 바꿨어.':'모자를 벗었어.'):'잘 어울려!',storage:'기기에 저장할 공간을 확인해 줘.',
   same:'벌써 입고 있어!',locked:'저장 상태를 확인해 줘.',short:'재료나 마일이 부족해.'}[result]
  paint(message)
  if(result==='saved')notice(hats?message:clothes[index]!.name+', '+message)
  cards.get(index)!.focus()
 }
 return {
  show(ownedOnly=false,look?:number){
   if(panel.open)return
   closet=ownedOnly;hats=false;gear=false
   get('.shopkeeper').textContent=ownedOnly?'':visitShop('tailor')
   owner=active()
   panel.showModal()
   const worn=book.read(owner,true).wearing,season=clothingSeason(islandNow())
   // Without a particular set in mind the shop opens on this season's rail.
   rack=look!==undefined||ownedOnly?rackOf(look??worn):1+season
   select(look??(ownedOnly?worn:rackItems(rack)[0]!))
   show()
   const card=cards.get(index)!
   card.focus();card.scrollIntoView({block:'nearest'})
  },
  open:()=>panel.open,read:book.read,apply:book.apply,
  hat:(i:number)=>book.read(i).hat,
  wearing:(i:number)=>book.read(i).wearing
 }
}
