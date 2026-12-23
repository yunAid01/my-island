import {applyAvatar} from './player-avatar.ts'
import * as T from 'three'
import type {Profile} from './profile.ts'
import {islandStorage,seatNames,seatRole} from './island-storage.ts'
import {clothes,wardrobe,changeClothes,chooseHat,type Wardrobe} from '../world/player-clothes.ts'
import {produceName,type Settlement} from '../world/settlement.ts'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {dressPlayer} from './player-clothes.ts'
import {daylight,contactShade} from './daylight.ts'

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
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(520,520,false)
 const canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true')
 host.append(canvas)
 const models=new Map<number,ReturnType<typeof friend>>()
 let player:ReturnType<typeof friend>,drag=-1,start=0,angle=0
 function turn(yaw:number){
  player.root.rotation.y=yaw
  renderer.render(scene,camera)
 }
 function show(owner:number,index:number,avatar?:string,hat?:number){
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
 }
 canvas.onpointerdown=e=>{
  if(drag!==-1)return
  start=e.clientX;angle=player.root.rotation.y;drag=e.pointerId
  canvas.setPointerCapture(drag)
 }
 canvas.onpointermove=e=>{
  if(drag===e.pointerId)turn(angle+(e.clientX-start)*Math.PI*2/canvas.clientWidth)
 }
 canvas.onlostpointercapture=()=>{drag=-1}
 return {show,rotate:()=>turn(player.root.rotation.y+Math.PI/2)}
}

export function swatch(index:number){
 const item=clothes[index]!
 const dye=(v:number)=>'#'+v.toString(16).padStart(6,'0')
 const details=[
  '<path d="M8 10L29 32" stroke="#ae6737" stroke-width="4"/><path d="M19 22L33 19 36 31 22 34Z" fill="#fbba59"/>',
  '<path fill="#fff3de" d="M12 8L17 6 22 11 27 6 32 8 22 24Z"/><path fill="#f95d44" d="M21 19L16 17 17 24 22 21 28 24 28 17Z"/>',
  '<path d="M14 10C7 -2 37 -2 30 10L22 14Z"/><path d="M12 13L22 17 32 13M18 16V21M26 16V21" fill="none" stroke="#ffeac2"/><path d="M17 26Q22 20 27 26L23 32H21Z"/>',
  '<path fill="#fffbde" d="M13 6L17 7 18 14H26L27 7 31 6 29 16 33 34H11L15 16Z"/><path d="M22 29Q12 26 17 20Q21 20 22 24Q24 19 29 21Q28 26 22 26Z" fill="#5ba675"/>',
  '<path d="M12 10Q22 19 32 10L40 31Q21 39 4 31Z"/><path d="M22 17V31M15 21L29 28M29 21L15 28" stroke="#fff6dc"/>',
  '<path d="M22 10L25 19 35 19 27 24 30 33 22 27 14 33 17 24 9 19 19 19Z" fill="#ffe482"/>',
  '<path d="M14 20H30L37 34Q32 39 27 35Q21 39 16 35Q10 39 7 34Z"/><path fill="#db3355" d="M22 13Q14 7 15 16Q15 22 22 18Q29 22 29 16Q30 7 22 13Z"/>',
  '<path d="M12 14H32V19H12ZM11 25H33V30H11Z"/><path d="M15 6L19 16M29 6L25 16" stroke-width="3"/>',
  '<path fill="#75c96f" d="M10 11Q9 4 15 3T21 9H23Q23 2 29 3T34 11L29 14 15 14Z"/><path d="M16 8H17M27 8H28M22 16V34M12 23H19V29H12ZM25 23H32V29H25Z"/>',
  '<path fill="none" stroke="#acf8eb" stroke-width="3" d="M12 20Q17 24 22 20T32 20M12 27Q17 31 22 27T32 27"/>',
  '<path d="M15 7L18 20M29 7L26 20" stroke-width="3"/><path d="M13 20H31Q30 31 22 31Q14 31 13 20Z"/><path fill="#ffcac5" d="M16 20H28Q22 34 16 20Z"/>',
  '<path d="M13 7L28 21M31 7L16 21" stroke="#ffe0b5" stroke-width="3"/><path d="M11 19H33V27H11Z"/><circle cx="27" cy="23" r="4" fill="#dc3758"/>',
  '<path d="M13 7L22 18 31 7L29 25 22 34 15 25Z"/><path d="M22 18V33M12 27L16 24M28 24L32 27"/><circle cx="20" cy="21" r="1"/>',
  '<path d="M10 32L13 17H31L36 33Z" fill="#472457"/><path d="M14 22Q14 16 22 19Q30 16 30 22Q30 31 22 28Q14 31 14 22ZM22 19L24 15"/><path d="M18 22H19M25 22H26"/>',
  '<path fill="none" stroke-width="1.5" d="M16 10V34M28 10V34M11 16H33M11 29H33"/><path d="M11 20H33V25H11Z"/><path fill="#ffbf52" d="M18 19H26V26H18Z"/>',
  '<path d="M12 13H32V20H12Z"/><path fill="none" d="M11 26H33M22 9V34M15 26L12 30M29 26L32 30"/>',
  '<path d="M19 9H25V34H19ZM11 29H33V34H11Z"/><path fill="#53261f" d="M12 19H32V24H12Z"/><path fill="#ffc443" d="M18 18H26V25H18Z"/>',
  '<path d="M11 9Q22 14 33 9V15Q28 19 18 18L15 27 10 24 13 16Z"/><circle cx="23" cy="19" r="3" fill="#ffca48"/><path d="M19 29L23 25 27 29 23 33Z" fill="#fff3d6"/>'
 ]
 return `<svg viewBox="0 0 44 39" aria-hidden="true" stroke="#613e32" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path fill="${dye(item.color)}" d="M15 5Q22 13 29 5L37 9 42 19 34 23 32 19 33 34Q22 37 11 34L12 19 10 23 2 19 7 9Z"/><g fill="${dye(item.trim)}">${details[index]??''}</g></svg>`
}

const style=`
#tailorMenu{width:min(690px,96vw);max-width:97vw;max-height:95dvh;overflow:auto;padding:0 16px 18px;color:#593b31;background:#fff4da;border:4px solid #fffaf0;border-radius:34px 38px 32px 42px;box-shadow:0 5px #ce855d,0 18px 48px #411d293d;text-align:center;word-break:keep-all}
#tailorMenu::backdrop{background:#51323477}
#tailorMenu button{font-size:14px;line-height:1.3;padding:6px;font-weight:800;color:inherit;background:#fffdf1;box-shadow:0 3px #e5c191}
#tailorMenu button:focus-visible{outline:3px solid #23786b;outline-offset:1px}
#tailorMenu h2{font-size:20px;letter-spacing:-.05em;margin:0;display:flex;align-items:center;gap:6px}
#tailorMenu .front{display:flex;align-items:center;gap:10px;margin:0 -16px 13px;padding:11px 14px 9px;background:repeating-linear-gradient(90deg,#ffdcb7 0 22px,#ffc399 22px 44px);border-bottom:2px dashed #fffcde}
#tailorMenu .front span{margin-left:auto;padding:6px 10px;background:#fff5d7;border-radius:17px;font-size:13px;white-space:nowrap}
#tailorMenu .front button{width:38px;height:38px;font-size:20px}
#tailorMenu .boutique{display:grid;grid-template-columns:41% 1fr;gap:15px}
#tailorMenu .mirror{display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;background:radial-gradient(#fffceb9c 1.5px,transparent 1.7px) 0 0/18px 18px,linear-gradient(#ffeaac,#ffcdab);border:3px solid #ebad72;border-radius:130px 130px 32px 32px;box-shadow:inset 0 0 0 4px #fff6db}
#tailorMenu .glass{width:100%;aspect-ratio:1}
#tailorMenu canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
#tailorMenu .turn{padding:7px 13px;color:#713e2c}
#tailorMenu .racks{display:flex;gap:6px;margin:0 0 10px}
#tailorMenu .racks button{flex:1;min-height:36px;font-size:13px;letter-spacing:-.03em;white-space:nowrap;padding:6px 2px}
#tailorMenu .racks [aria-pressed=true]{color:white;background:#267968;box-shadow:0 3px #205546}
#tailorMenu .rail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-content:start}
#tailorMenu [data-look]{border:2px solid transparent;border-radius:18px 15px 21px 16px;padding:6px 1px;font-size:13px;letter-spacing:-.03em;white-space:nowrap}
#tailorMenu [data-look][aria-pressed=true]{border-color:#237266;background:#dbf1de;box-shadow:0 3px #237266}
#tailorMenu [data-look] svg{display:block;margin:0 auto 3px;width:44px;transform:rotate(-5deg)}
#tailorMenu [data-look] small{display:block;color:#954e35;font-size:11px;margin-top:3px}
#tailorMenu .about{font-size:14px;min-height:38px;margin:13px 0 0;line-height:1.4}
#tailorMenu .price{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:5px 0 10px}
#tailorMenu .price span{font-size:12px;background:#f8e2ba;padding:4px 8px;border-radius:16px}
#tailorMenu .price .short{background:#ffe3da;color:#982621}
#tailorMenu .order{display:flex;justify-content:center;gap:6px}
#tailorMenu .order button{min-height:43px;padding:6px 12px}
#tailorMenu #tailorWear{background:#227267;color:#fffbe8;box-shadow:0 4px #195047;flex:1}
#tailorMenu #tailorWear:disabled{background:#967154;color:white;box-shadow:0 3px #75472e;cursor:default}
@media(max-width:590px){
 #tailorMenu{padding:0 11px 15px}
 #tailorMenu .front{margin:0 -11px 9px;padding:8px 10px;gap:5px}
 #tailorMenu h2{font-size:17px}
 #tailorMenu .boutique{grid-template-columns:1fr;gap:9px}
 #tailorMenu .mirror{border-radius:45px 45px 23px 25px}
 #tailorMenu .glass{width:min(66vw,28dvh,215px)}
 #tailorMenu .turn{position:absolute;bottom:10px;right:8px;font-size:12px;padding:8px 9px}
 #tailorMenu [data-look]{font-size:clamp(11px,3.3vw,14px)}
 #tailorMenu [data-look] svg{width:clamp(25px,5dvh,40px)}
 #tailorMenu .rail{gap:7px}
 #tailorMenu .about{font-size:13px;min-height:20px}
}
@media(max-height:445px) and (min-width:591px){
 #tailorMenu .front{padding:2px 12px;margin-bottom:5px}
 #tailorMenu .glass{width:57dvh}
 #tailorMenu [data-look] svg{display:inline-block;vertical-align:middle;width:25px}
 #tailorMenu [data-look]{padding:2px 0;font-size:12px}
 #tailorMenu .about{min-height:18px;font-size:12px;margin-top:7px}
}
`

export function tailorMenu(profile:Profile|null,active:()=>number,home:Settlement,save:()=>void,notice:(s:string)=>void,avatar?:(owner:number)=>string|undefined){
 const book=tailorBook(profile,home,save)
 const panel=document.createElement('dialog')
 panel.id='tailorMenu'
 panel.setAttribute('aria-labelledby','tailorTitle')
 panel.innerHTML=`<style>${style}</style>
 <div class="front"><h2 id="tailorTitle"><svg width="28" height="30" viewBox="0 0 30 31" aria-hidden="true" stroke="#81442e" stroke-width="2"><path fill="#e8615b" d="M15 6Q20 -3 25 4Q29 9 22 12Q33 16 26 23Q20 28 16 20Q12 32 5 25Q2 19 7 16Q-3 14 3 7Q8 1 15 6Z"/><circle cx="14" cy="14" r="5" fill="#ffe698"/></svg>바늘꽃 옷집</h2><span></span><button aria-label="닫기">×</button></div>
 <div class="boutique">
 <div class="mirror"><div class="glass"></div><button class="turn" aria-label="캐릭터 90도 돌리기">↻ 돌리기</button></div>
 <div><nav class="racks" aria-label="옷걸이"><button data-rack="0">기본 옷장</button><button data-rack="1">봄 · 여름</button><button data-rack="2">가을 · 겨울</button></nav>
 <div class="rail">${clothes.map((item,i)=>`<button data-look="${i}">${swatch(i)}${item.name}<small></small></button>`).join('')}</div>
 <div class="about" role="status"></div><div class="price"></div>
 <div class="order"><button hidden>취소</button><button hidden id="closetSwitch">모자·장식</button><button id="tailorWear"></button></div></div></div>`
 document.body.append(panel)
 const get=(s:string)=>panel.querySelector<HTMLElement>(s)!
 const wear=panel.querySelector<HTMLButtonElement>('#tailorWear')!
 const cancel=get('.order button'),about=get('.about')
 let model:ReturnType<typeof mirror>|undefined
 const accessory=get('#closetSwitch')
 let owner=0,index=0,confirm=false,closet=false,hats=false
 function paint(message=''){
  const rack=book.read(owner),item=clothes[index]!,owned=rack.owned.includes(index)
  const worn=hats?rack.hat??rack.wearing:rack.wearing,current=worn===index
  accessory.hidden=!closet
  accessory.textContent=hats?'옷 고르기':'모자·장식'
  get('#tailorTitle').lastChild!.textContent=closet?(hats?'모자와 장식':'내 옷장'):'바늘꽃 옷집'
  const needs:[string,number,number][]=[]
  if(!owned){
   if(item.miles)needs.push(['마일',home.miles,item.miles])
   if(item.wood)needs.push(['목재',home.wood,item.wood])
   item.stock.forEach((n,i)=>{if(n)needs.push([produceName(i),home.stock[i]??0,n])})
  }
  const short=needs.some(([,have,need])=>have<need)
  get('.front span').textContent=home.miles.toLocaleString('ko-KR')+' 마일'
  const rackIndex=Math.floor(index/6)
  for(const tab of panel.querySelectorAll<HTMLButtonElement>('[data-rack]')){
   tab.hidden=closet&&!rack.owned.some(i=>Math.floor(i/6)===Number(tab.dataset.rack))
   tab.setAttribute('aria-pressed',String(Number(tab.dataset.rack)===rackIndex))
  }
  clothes.forEach((look,i)=>{
   const btn=get('[data-look="'+i+'"]')
   btn.hidden=Math.floor(i/6)!==rackIndex||closet&&!rack.owned.includes(i)
   btn.setAttribute('aria-pressed',String(i===index))
   btn.querySelector('small')!.textContent=worn===i?(hats?'착용 중':'입는 중'):hats?(i?'장식':'벗기'):rack.owned.includes(i)?'내 옷':look.miles?look.miles+' 마일':'직접 만들기'
  })
  const verb=item.miles?'구매':'제작'
  about.textContent=message||(hats?(index?item.name+' 세트의 모자나 머리 장식만 바꿔 봐.':'모자와 머리 장식을 벗어.'):confirm?item.name+' · '+verb+'할까?':item.note)
  get('.price').innerHTML=owned?'<span>'+seatNames()[owner]+'의 옷장</span>':
   needs.map(([name,have,need])=>`<span class="${have<need?'short':''}">${name} ${have} / ${need}</span>`).join('')
  const locked=!!profile?.locked()
  wear.textContent=current?(hats?'착용 중':'지금 입은 옷'):hats?(index?'장식 바꾸기':'장식 벗기'):locked?'저장 상태를 확인해 줘':short?item.miles?'마일이 부족해':'재료가 부족해':owned?'갈아입기':confirm?verb+' 확정':verb+'해서 입기'
  wear.disabled=current||short||locked
  cancel.hidden=!confirm
 }
 function select(i:number){
  index=i
  confirm=false
  paint()
  try{
   model??=mirror(get('.glass'))
   const rack=book.read(owner)
   model.show(owner,hats?rack.wearing:index,avatar?.(owner),hats?index:rack.wearing===index?rack.hat:undefined)
  }catch{
   get('.glass').textContent='거울을 켜지 못했어.'
   get('.turn').hidden=true
  }
 }
 for(const tab of panel.querySelectorAll<HTMLButtonElement>('[data-rack]')){
  tab.onclick=()=>{
   const page=Number(tab.dataset.rack)
   if(Math.floor(index/6)===page)return
   const rack=book.read(owner),current=hats?rack.hat??rack.wearing:rack.wearing
   const first=closet?rack.owned.find(i=>Math.floor(i/6)===page):page*6
   if(first!==undefined)select(Math.floor(current/6)===page?current:first)
  }
 }
 clothes.forEach((_,i)=>get('[data-look="'+i+'"]').onclick=()=>select(i))
 get('.turn').onclick=()=>model?.rotate()
 get('.front button').onclick=()=>panel.close()
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()
 }
 cancel.onclick=()=>{confirm=false;paint();wear.focus()}
 accessory.onclick=()=>{
  if(!closet)return
  hats=!hats
  const rack=book.read(owner)
  select(hats?rack.hat??rack.wearing:rack.wearing)
 }
 wear.onclick=()=>{
  if(owner!==active()||!panel.open)return
  if(!book.read(owner).owned.includes(index)&&!confirm){confirm=true;paint();return}
  confirm=false
  const result=book.apply(owner,index,hats)
  const message={saved:hats?(index?'모자와 장식을 바꿨어.':'모자를 벗었어.'):clothes[index]!.name+' 잘 어울려!',storage:'기기에 저장할 공간을 확인해 줘.',
   same:'벌써 입고 있어!',locked:'저장 상태를 확인해 줘.',short:'재료나 마일이 부족해.'}[result]
  paint(message)
  if(result==='saved')notice(message)
  get('[data-look="'+index+'"]').focus()
 }
 return {
  show(ownedOnly=false){
   if(panel.open)return
   closet=ownedOnly;hats=false
   owner=active()
   panel.showModal()
   select(book.read(owner,true).wearing)
   get('[data-look="'+index+'"]').focus()
  },
  open:()=>panel.open,
  hat:(i:number)=>book.read(i).hat,
  wearing:(i:number)=>book.read(i).wearing
 }
}
