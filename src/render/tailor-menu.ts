import {visitShop} from './shop-crew.ts'
import {applyAvatar} from './player-avatar.ts'
import * as T from 'three'
import type {Profile} from './profile.ts'
import {islandStorage,seatNames,seatRole} from './island-storage.ts'
import {clothes,wardrobe,changeClothes,chooseHat,rubiesOf,type Wardrobe} from '../world/player-clothes.ts'
import {gradeNames,seasonOf,seasons,type SeasonOutfit} from '../world/season-clothes.ts'
import {islandCalendar} from '../world/life-calendar.js'
import {produceName,type Settlement} from '../world/settlement.ts'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {dressPlayer,outfitSample} from './player-clothes.ts'
import {tailored} from './tailoring.ts'
import {coin,logs} from './tool-menu.ts'
import {daylight,contactShade} from './daylight.ts'
import {previewStage} from './preview-stage.ts'

export function tailorBook(profile:Profile|null,home:Settlement,save:()=>void){
 const key=(i:number)=>'kkuik.wardrobe.v1.'+i
 const local=new Map<number,Wardrobe>()
 const empty=wardrobe()
 function read(owner:number,refresh=false){
  if(profile)return profile.state.role===owner?profile.state.wardrobe??empty:empty
  let rack=local.get(owner)
  if(!rack||refresh){
   try{rack=wardrobe(JSON.parse(islandStorage.getItem(key(owner))??'null'))}
   catch{rack??=wardrobe()}
   local.set(owner,rack)
  }
  return rack
 }
 function apply(owner:number,index:number,hatOnly=false){
  if(profile&&(profile.state.role!==owner||profile.locked()))return 'locked'
  const next=wardrobe(read(owner,true))
  if(index===(hatOnly?next.hat??next.wearing:next.wearing))return 'same'
  const stock={...home,stock:[...home.stock]}
  if(!(hatOnly?chooseHat(next,index):changeClothes(stock,next,index)))return 'short'
  if(profile)profile.state.wardrobe=next
  else{
   try{islandStorage.setItem(key(owner),JSON.stringify(next))}
   catch{return 'storage'}
   local.set(owner,next)
  }
  home.miles=stock.miles
  home.wood=stock.wood
  if(stock.mine)home.mine=stock.mine
  home.stock=stock.stock
  save()
  return 'saved'
 }
 return {read,apply}
}

// The fitting mirror has its own model and camera. It never dresses the live
// player during a preview and draws only when the selection or angle changes.
function mirror(host:HTMLElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.47,1.47,1.47,-1.47,.05,16)
 daylight(scene,256)
 camera.position.set(0,2.05,6)
 camera.lookAt(0,1.17,0)
 const models=new Map<number,ReturnType<typeof friend>>()
 let player:ReturnType<typeof friend>,running=0
 const stage=previewStage(520,520,{get:()=>player.root.rotation.y,set:turn})
 function turn(yaw:number){
  player.root.rotation.y=yaw
  stage.render(scene,camera)
 }
 function show(owner:number,index:number,avatar?:string,hat?:number){
  stage.mount(host)
  const role=seatRole(owner)
  if(player)player.root.visible=false
  let next=models.get(role)
  if(!next){
   next=friend(scene,owner===1)
   if(role===2||role===3)guestStyle(next.root,role)
   contactShade(next.root,1.43)()
   models.set(role,next)
  }
  player=next
  player.root.visible=true
  applyAvatar(player.root,avatar)
  dressPlayer(player.root,index,hat)
  player.animate(.45,0,false)
  turn(-.14)
  // A dress that moves by itself keeps the mirror running while it is shown.
  cancelAnimationFrame(running)
  const live=()=>{if(!host.checkVisibility())return;stage.render(scene,camera);running=requestAnimationFrame(live)}
  if(clothes[index]?.ruby)running=requestAnimationFrame(live)
 }
 return {show,rotate:()=>turn(player.root.rotation.y+Math.PI/2)}
}

// Six everyday sets, then the older seasonal sets beside the new collections.
export function rackOf(i:number){
 if(i<6)return 0
 if(i<18)return 1+Math.floor((i-6)/3)
 return 1+(clothes[i] as SeasonOutfit).season
}
export const gradeOf=(i:number)=>i<18?(i<6?0:1):(clothes[i] as SeasonOutfit).grade
export const rackNames=['기본',...seasons,'루비'] as const
const racks=rackNames.map((_,r)=>clothes.map((_,i)=>i).filter(i=>rackOf(i)===r).sort((a,b)=>gradeOf(a)-gradeOf(b)||a-b))
export const rackItems=(rack:number)=>racks[rack]!

// Small pictures of the real garments, sewn one or two a frame as they are needed.
function samples(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.34,1.34,1.42,-1.26,.05,16),form=new T.Group()
 daylight(scene,256)
 camera.position.set(0,2.3,6);camera.lookAt(0,1.2,0)
 scene.add(form);form.rotation.y=-.38
 tailored(form,'cheeks',0xf4e3c8,0,1.39,0,.97,.97,.97)
 const crown=tailored(form,'cap',0xf4e3c8,0,1.93,-.04,1.6,.5,1.44)
 const stage=previewStage(192,192),done=new Map<number,HTMLCanvasElement>()
 let queue:[number,HTMLElement][]=[],frame=0
 function sew(){
  frame=0
  const from=performance.now()
  while(queue.length&&performance.now()-from<9){
   const [i,host]=queue.shift()!
   let picture=done.get(i)
   if(!picture){
    const sample=outfitSample(i),band=(clothes[i] as SeasonOutfit).hat?.startsWith('tiara')
    crown.scale.set(band?1.3:1.6,.5,band?1.18:1.44)
    form.add(...sample.pieces);stage.render(scene,camera);form.remove(...sample.pieces);sample.dispose()
    done.set(i,picture=stage.snapshot(144))
   }
   host.replaceChildren(picture)
  }
  if(queue.length)frame=requestAnimationFrame(sew)
 }
 return (list:[number,HTMLElement][])=>{queue=list.filter(([,host])=>!host.firstChild);if(!frame&&queue.length)frame=requestAnimationFrame(sew)}
}

const style=`
#tailorMenu#tailorMenu{width:min(94vw,860px);max-width:94vw;height:min(92dvh,640px);max-height:92dvh;box-sizing:border-box;padding:16px 18px 16px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#tailorMenu[open]{display:flex;flex-direction:column;gap:11px}
#tailorMenu::backdrop{background:#51323466}
#tailorMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#tailorMenu button:focus-visible{outline:3px solid #23786b;outline-offset:1px}
#tailorMenu .front{display:flex;align-items:center;gap:8px;flex:none}
#tailorMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#1c6a58;font-size:19px;letter-spacing:-.05em}
#tailorMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#tailorMenu .purse::before,#tailorMenu .price [data-kind]::before{content:"";width:22px;height:22px;background:center/contain no-repeat}
#tailorMenu .purse::before,#tailorMenu .price [data-kind=miles]::before{background-image:${coin}}
#tailorMenu .price [data-kind=wood]::before{background-image:${logs}}
#tailorMenu .front button,#tailorMenu .turn,#tailorMenu .order button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px}
#tailorMenu .boutique{flex:1;min-height:0;display:grid;grid-template-columns:minmax(210px,38%) 1fr;gap:16px}
#tailorMenu .fitting{display:flex;flex-direction:column;min-height:0;gap:8px}
#tailorMenu .mirror{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;border-radius:18px;background:radial-gradient(ellipse 60% 16% at 50% 90%,#e6c793 0,#e6c79300 100%),linear-gradient(#fdf0cd,#f7dcae);box-shadow:inset 0 0 0 2px #efd9a8;overflow:hidden}
#tailorMenu .glass{height:100%;max-width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center}
#tailorMenu .glass canvas{display:block;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:grab}
#tailorMenu .turn{position:absolute;right:9px;bottom:9px;min-height:36px;font-size:13px}
#tailorMenu .grade{position:absolute;left:10px;top:10px;padding:4px 10px;border-radius:10px;background:#fffdf4e8;color:#a06a1d;font-size:12px;font-weight:800}
#tailorMenu .about{margin:0;min-height:38px;font-size:14px;line-height:1.38;text-align:center}
#tailorMenu .about b{display:block;font-size:16px;letter-spacing:-.04em}
#tailorMenu .price{display:flex;gap:5px;justify-content:center;flex-wrap:wrap}
#tailorMenu .price span{display:flex;align-items:center;gap:3px;height:28px;font-size:12.5px;font-weight:700;background:#fbeecb;padding:0 9px;border-radius:10px}
#tailorMenu .price span[data-kind]{padding-left:4px}
#tailorMenu .price .short{background:#ffe1d6;color:#a2301f}
#tailorMenu .order{display:flex;gap:7px}
#tailorMenu .order button{min-height:46px}
#tailorMenu #tailorWear{flex:1;background:#1f7d69;color:#fffbe8;box-shadow:0 3px 0 #125445;font-size:15px}
#tailorMenu #tailorWear:disabled{background:#cdbd9b;color:#5f4c37;box-shadow:0 2px 0 #b6a27b;cursor:default}
#tailorMenu .stock{display:flex;flex-direction:column;min-height:0;min-width:0;gap:8px}
#tailorMenu nav{display:flex;gap:6px;flex:none}
#tailorMenu nav button{flex:1;min-height:40px;padding:6px 2px;border-radius:13px;background:#f3ead0;color:#7a5f49;box-shadow:0 2px 0 #dfcda3;font-size:14px;white-space:nowrap}
#tailorMenu nav button[aria-pressed=true]{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#tailorMenu .rail{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;align-content:start;padding:3px 5px 8px 3px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#tailorMenu [data-look]{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;padding:20px 4px 9px;border-radius:14px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e1bd,0 3px 0 #dfcba0;font-size:13.5px;line-height:1.25;letter-spacing:-.045em}
#tailorMenu [data-look][hidden]{display:none}
#tailorMenu [data-look] i{display:block;width:min(100%,92px);aspect-ratio:1;border-radius:11px;background:var(--dye,#f6e7c4)}
#tailorMenu [data-look] i:has(canvas){background:none}
#tailorMenu [data-look] canvas{display:block;width:100%;height:100%}
#tailorMenu [data-look] small{font-size:12px;font-weight:700;color:#8a6f55}
#tailorMenu [data-look] em{position:absolute;right:7px;top:6px;font-style:normal;font-size:10px;letter-spacing:-.08em;color:#dfa02f}
#tailorMenu [data-look]:is(:hover,:focus-visible){background:#fff4d6}
/* What is already in the wardrobe steps back, so new clothes stand out. */
#tailorMenu [data-look][data-own]:not([aria-pressed=true]){background:#e9e7e0}
#tailorMenu [data-look][data-own]:not([aria-pressed=true])>*{filter:grayscale(.75);opacity:.72}
#tailorMenu [data-look][aria-pressed=true]{background:#ffecc0;box-shadow:inset 0 0 0 3px #1f7d69,0 3px 0 #125445}
#tailorMenu .empty{grid-column:1/-1;padding:34px 10px;text-align:center;font-weight:700;color:#8a6f55}
#tailorMenu .shopkeeper{margin:0;font-size:13px;font-weight:700;color:#267767}
#tailorMenu .shopkeeper:empty{display:none}
@media(max-width:620px){
 #tailorMenu#tailorMenu{height:94dvh;max-height:94dvh;padding:12px 11px;gap:8px}
 #tailorMenu .boutique{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:9px}
 #tailorMenu .mirror{flex:none;height:min(27dvh,230px)}
 #tailorMenu .fitting{gap:6px}
 #tailorMenu .about{min-height:0;font-size:13px}
 #tailorMenu .rail{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #tailorMenu [data-look]{font-size:12.5px}
 #tailorMenu [data-look] i{width:min(100%,78px)}
 #tailorMenu nav button{font-size:13.5px}
 #tailorMenu .shopkeeper{font-size:12px;margin-top:-4px}
}
@media(max-height:460px) and (min-width:621px){
 #tailorMenu#tailorMenu{padding:9px 13px;gap:6px}
 #tailorMenu .about b{display:inline;font-size:13px}
 #tailorMenu .about{min-height:0;font-size:12px}
 #tailorMenu .order button{min-height:40px}
 #tailorMenu .shopkeeper{display:none}
}
`

export function tailorMenu(profile:Profile|null,active:()=>number,home:Settlement,save:()=>void,notice:(s:string)=>void,avatar?:(owner:number)=>string|undefined){
 const book=tailorBook(profile,home,save)
 const panel=document.createElement('dialog')
 panel.id='tailorMenu'
 panel.setAttribute('aria-labelledby','tailorTitle')
 const stars=(i:number)=>i<18?'':'★'.repeat(gradeOf(i)+1)
 panel.innerHTML=`<style>${style}</style>
 <div class="front"><h2 id="tailorTitle">바늘꽃 옷집</h2><span class="purse"></span><button data-close aria-label="닫기">닫기</button></div>
 <p class="shopkeeper"></p>
 <div class="boutique"><div class="fitting">
 <div class="mirror"><div class="glass"></div><span class="grade"></span><button class="turn" aria-label="캐릭터 90도 돌리기">↻ 돌리기</button></div>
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
 let owner=0,index=0,rack=0,confirm=false,closet=false,hats=false
 function listed(){const {owned}=book.read(owner);return rackItems(rack).filter(i=>!closet||owned.includes(i))}
 function paint(message=''){
  const closetState=book.read(owner),item=clothes[index]!,owned=closetState.owned.includes(index)
  const worn=hats?closetState.hat??closetState.wearing:closetState.wearing,current=worn===index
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
   tab.hidden=closet&&!rackItems(Number(tab.dataset.rack)).some(i=>closetState.owned.includes(i))
   tab.setAttribute('aria-pressed',String(Number(tab.dataset.rack)===rack))
  }
  const list=new Set(listed())
  for(const [i,card] of cards){
   const look=clothes[i]!
   card.hidden=!list.has(i)
   card.setAttribute('aria-pressed',String(i===index))
   card.toggleAttribute('data-own',!closet&&closetState.owned.includes(i))
   card.querySelector('small')!.textContent=worn===i?(hats?'착용 중':'입는 중'):hats?(i?'장식':'벗기'):closetState.owned.includes(i)?'내 옷':
    look.ruby?'루비 '+look.ruby+'개':look.miles?look.miles.toLocaleString('ko-KR')+' 마일'+(look.wood?'+재료':''):'재료로 만들기'
  }
  get('.empty').hidden=list.size>0
  const both=!!item.miles&&!!item.wood,verb=item.ruby||item.miles&&!both?'구매':'제작'
  get('.grade').textContent=index<18?rackNames[rackOf(index)]!:gradeNames[gradeOf(index)]+' '+stars(index)
  const words=message||(hats?(index?'모자나 머리 장식만 바꿔 볼까?':'모자와 머리 장식을 벗어.'):confirm?verb+'할까?':item.note),name=document.createElement('b')
  name.textContent=item.name;about.replaceChildren(name,words)
  get('.price').innerHTML=owned?'<span>'+seatNames()[owner]+'의 옷장에 있어</span>':
   needs.map(([label,have,need,kind])=>`<span ${kind?'data-kind="'+kind+'"':''} class="${have<need?'short':''}">${label} ${have.toLocaleString('ko-KR')} / ${need.toLocaleString('ko-KR')}</span>`).join('')
  const locked=!!profile?.locked()
  wear.textContent=current?(hats?'착용 중':'지금 입은 옷'):hats?(index?'장식 바꾸기':'장식 벗기'):locked?'저장 상태를 확인해 줘':short.length?(short[0]![0]==='루비'?'루비가 부족해':short.length===1&&short[0]![0]==='마일'?'마일이 부족해':'재료가 부족해'):owned?'갈아입기':confirm?verb+' 확정':verb+'하기'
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
  confirm=false
  paint()
  try{
   model??=mirror(get('.glass'))
   const closetState=book.read(owner)
   model.show(owner,hats?closetState.wearing:index,avatar?.(owner),hats?index:closetState.wearing===index?closetState.hat:undefined)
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
 get('[data-close]').onclick=()=>panel.close()
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()
 }
 cancel.onclick=()=>{confirm=false;paint();wear.focus()}
 accessory.onclick=()=>{
  if(!closet)return
  hats=!hats
  const closetState=book.read(owner),next=hats?closetState.hat??closetState.wearing:closetState.wearing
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
   closet=ownedOnly;hats=false
   get('.shopkeeper').textContent=ownedOnly?'':visitShop('tailor')
   owner=active()
   panel.showModal()
   const worn=book.read(owner,true).wearing,season=seasonOf(islandCalendar(Date.now())?.month??1)
   // Without a particular set in mind the shop opens on this season's rail.
   rack=look!==undefined||ownedOnly?rackOf(look??worn):1+season
   select(look??(ownedOnly?worn:rackItems(rack)[0]!))
   show()
   const card=cards.get(index)!
   card.focus();card.scrollIntoView({block:'nearest'})
  },
  open:()=>panel.open,
  hat:(i:number)=>book.read(i).hat,
  wearing:(i:number)=>book.read(i).wearing
 }
}
