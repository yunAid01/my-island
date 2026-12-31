import {menuPhoto} from '../icons/menu-photo.ts'
import {fruitPhoto} from '../trees/fruit-photo.ts'
import {gearPhoto} from '../icons/tool-photo.ts'
import {rods,buyRod,equipRod,ownsRod,rodLandmarkTier} from '../../world/fishing/gear/fishing-rods.ts'
import {catchRarity} from '../../world/fishing/catalog/fishing.ts'
import {tackle,equippedTackle,ownsTackle,changeTackle,type TackleSlot} from '../../world/fishing/gear/fishing-kit.js'
import {fruits,type FruitKind} from '../../world/plaza/snack.ts'
import {visitShop} from '../people/shop-crew.ts'
import {baitPrice,buyWorms,changeFruit,fruitTrees} from '../../world/shops/provisions.ts'
import {isleBaitShelf} from '../fishing/market/isle-bait-row.ts';import {baitKinds,baitCount,buyBait,selectBait,selectedBait} from '../../world/fishing/gear/bait.ts'
import type {Settlement} from '../../world/land/settlement.ts'
type Shop={
 localLava?:()=>boolean,home:()=>Settlement,locked:()=>boolean,save:()=>void,reset:()=>void,
 canEat:()=>boolean,eat:(fruit:FruitKind|'tea')=>void
}
export function provisions(ctx:Shop){
 const panel=document.createElement('dialog')
 panel.id='baitShop'
 panel.setAttribute('aria-label','섬 매점')
 panel.innerHTML=`<style>
 #baitShop{color:#573928;background:#fff7de;border:4px solid #fffefa;border-radius:30px;padding:16px;width:min(400px,94vw);max-height:93dvh;box-shadow:0 5px #dbac77;overflow:auto}
 #baitShop::backdrop{background:#1d242966}
 #baitShop section{display:flex;align-items:center;gap:6px;padding:8px 1px;border-bottom:1px dashed #dcc49d}
 #baitShop strong{font-size:15px;flex:1}#baitShop small{display:block;margin-top:3px;font-weight:600}
 #baitShop section{flex-wrap:wrap}#baitShop strong{min-width:100px}
 #baitShop :is([data-select-bait],[data-isle-bait])[aria-pressed=true]{background:#ffdc87;color:#704529}
 #baitShop .title{position:sticky;top:0;z-index:2;background:#fff7de;box-shadow:0 5px 7px #fff7de;border-bottom:1px solid #d8bf91;font-size:19px;color:#246550}
 #baitShop button,#fishBook #suppliesBtn{background:#197567;color:white;border-radius:13px;font-weight:800;padding:10px 12px;font-size:13px;min-height:40px;box-shadow:0 2px #144e4255}
 #baitShop [data-eat],#baitShop [data-close]{color:#704529;background:#ffdc87}
 #baitShop button:disabled{background:#eadeca;color:#896c57;box-shadow:none}
 #baitShop svg,#fishBook #suppliesBtn svg{width:37px;vertical-align:middle}
 #baitShop output{display:block;color:#83552d;min-height:19px;font-weight:700;font-size:13px;margin-top:11px;word-break:keep-all}
 #fishBook #suppliesBtn{display:flex;align-items:center;gap:8px;background:#ffefc3;color:#744224;margin:8px 0;width:100%;justify-content:center;padding:5px}
 @media(max-width:370px){#baitShop{padding:11px}#baitShop button{padding:8px;font-size:12px}#baitShop svg{width:29px}}
 </style><div></div><output aria-live="polite"></output>`
 document.body.append(panel)
 const menu=panel.querySelector('div')!,note=panel.querySelector('output')!
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat)e.preventDefault()}
 panel.onclose=ctx.reset
 let welcome='',specialty=false
 // `at` scrolls to the goods you were standing in front of.
 function show(fishingOnly=false,at=''){
  if(panel.open)return
  ctx.reset();specialty=fishingOnly;welcome=specialty?'갈매기 점원 모래 · 어서 와! 오늘은 어떤 낚시를 떠날까?':visitShop('supplies')
  paint()
  panel.showModal();panel.scrollTop=0
  const row={worm:'[data-bait]',bait:'[data-special-bait]',tea:'[data-eat=tea]',rod:'[data-rod]',float:'[data-tackle^=float]',reel:'[data-tackle^=reel]',net:'[data-tackle^=net]'}[at]??(at&&at!=='keeper'?'[data-buy='+at+']':'')
  if(row)panel.querySelector(row)?.closest('section')?.scrollIntoView({block:'center'})
 }
 function paint(msg=''){
  const home=ctx.home(),locked=ctx.locked(),eat=ctx.canEat()&&!locked
  const row=(icon:string|HTMLElement,name:string,info:string)=>{
   const item=document.createElement('section')
   item.innerHTML=(typeof icon==='string'?icon:'')+'<strong>'+name+'<small>'+info+'</small></strong>'
   if(typeof icon!=='string')item.prepend(icon)
   menu.append(item)
   return item
  }
  function button(root:HTMLElement,text:string,key:string,value:string,run:()=>void,disabled=false){
   const b=document.createElement('button')
   b.textContent=text
   b.disabled=disabled
   b.dataset[key]=value
   b.onclick=()=>{if(!b.disabled&&panel.open&&menu.contains(b))run()}
   root.append(b)
  }
  menu.replaceChildren()
  const top=row('',specialty?'파도 낚시용품점':'섬 매점',home.miles.toLocaleString('ko')+'마일')
  top.className='title'
  const greeting=document.createElement('p');greeting.textContent=welcome;greeting.style.cssText='font-size:13px;color:#267767;font-weight:700';menu.append(greeting)
  button(top,'닫기','close','',()=>panel.close())
  const chapters=document.createElement('nav')
  chapters.setAttribute('aria-label','매점 진열대');menu.append(chapters)
  const heading=(label:string)=>{const h=document.createElement('h3'),jump=document.createElement('button');jump.type='button';jump.textContent=label.split(' · ')[0]!
   jump.onclick=()=>h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
   chapters.append(jump);h.textContent=label;menu.append(h)}
  heading('미끼 · 희귀한 물고기 부르기')
  const w=row(gearPhoto('bait',0),'지렁이 × '+home.worms,'한 마리 '+baitPrice+'마일')
  for(const n of [1,5])button(w,n+'마리 · '+baitPrice*n,'bait',String(n),()=>{
   if(ctx.locked()||!buyWorms(home,n))return paint('잔액과 저장 상태를 확인해 줘.')
   ctx.save();paint('지렁이 '+n+'마리를 담았어. 지금 '+home.worms+'마리야!')
  },locked||home.miles<n*baitPrice)
  function equipBait(row:HTMLElement,i:number){
   const active=selectedBait(home)===i
   button(row,active?'선택됨':'사용','selectBait',String(i),()=>{
    if(ctx.locked()||!selectBait(home,i))return paint('미끼를 먼저 준비해 줘.')
    ctx.save();paint(baitKinds[i]!.name+'를 선택했어!')
   },locked||active||i!==0&&!baitCount(home,i))
   const b=row.querySelector('[data-select-bait]')!
   b.setAttribute('aria-pressed',String(active))
  }
  w.querySelector('small')!.append(' · 희귀 8%')
  equipBait(w,0)
  for(let i=1;i<baitKinds.length;i++){
   const kind=baitKinds[i]!,count=baitCount(home,i)
   const item=row(gearPhoto('bait',i),kind.name+' × '+count,'한 마리 '+kind.price+'마일 · 희귀 '+Math.round(kind.rare*100)+'%')
   button(item,'1개 · '+kind.price,'specialBait',String(i),()=>{
    if(ctx.locked()||!buyBait(home,i,1))return paint('잔액과 저장 상태를 확인해 줘.')
    ctx.save();paint(kind.name+'를 샀어. 사용 버튼을 눌러 선택할 수 있어.')
   },locked||home.miles<kind.price)
   equipBait(item,i)
  }
  isleBaitShelf(home,row,button,locked,said=>{ctx.save();paint(said)});const explanation=document.createElement('p')
  explanation.textContent='희귀 확률은 물고기를 실제로 낚았을 때 기준이야. 던질 때 선택한 미끼 하나가 소모돼.'
  explanation.style.cssText='font-size:12px;line-height:1.5;color:#83552d'
  menu.append(explanation)
  heading('낚싯대 · 입질과 타이밍')
  for(const rod of [...rods].sort((a,b)=>a.cost-b.cost)){
   if(rod.id==='lava'&&(!ctx.localLava?.()||!ownsRod(home,'lava')))continue
   const owned=ownsRod(home,rod.id),active=(home.rodRack?.equipped??'basic')===rod.id
   const item=row(gearPhoto('rod',rods.indexOf(rod)),rod.name,(rod.window?'입질 +'+rod.window.toFixed(2)+'초 · 희귀 +'+Math.round(rod.rare*1000)/10+'%p · 정밀 판정 최대 +'+Math.round(rod.precision*1000)/10+'%p':'기본 장비')+' · 현재 미끼 '+(Math.round(catchRarity(selectedBait(home),rod.id)*1000)/10)+'% · '+rodLandmarkTier(rod.id)+(owned?' · 보유':' · '+rod.cost+'마일'))
   button(item,active?'사용 중':owned?'장착':'구매 · 장착','rod',rod.id,()=>{
    if(ctx.locked()||!(owned?equipRod(home,rod.id):buyRod(home,rod.id)))return paint('잔액과 저장 상태를 확인해 줘.')
    ctx.save();paint(rod.name+'을 장착했어!')
   },locked||active||(!owned&&home.miles<rod.cost))
  }
  for(const slot of ['float','reel','line','net'] as const satisfies readonly TackleSlot[]){
   heading(slot==='float'?'찌 · 입질을 놓치지 않기':slot==='reel'?'릴 · 물고기와 겨루는 시간':slot==='line'?'낚싯줄 · 달아나는 물고기 붙잡기':'뜰채 · 쉬운 채집 그대로')
   for(const gear of tackle[slot]){
    const active=equippedTackle(home,slot).id===gear.id,owned=ownsTackle(home,slot,gear.id)
    const info=slot==='net'?'외형 선택 · 채집 방식 동일':gear.bonus?(slot==='float'?'입질 판정 +'+gear.bonus.toFixed(2)+'초':slot==='line'?'물고기 속도 -'+Math.round(gear.bonus*100)+'%':'제한시간 +'+gear.bonus+'초'):'기본 장비'
    const item=row(gearPhoto(slot,tackle[slot].indexOf(gear)),gear.name,info+(owned?' · 보유':' · '+gear.cost+'마일'))
    button(item,active?'사용 중':owned?'장착':'구매 · 장착','tackle',slot+'-'+gear.id,()=>{
     if(ctx.locked()||!changeTackle(home,slot,gear.id,!owned))return paint('잔액과 저장 상태를 확인해 줘.')
     ctx.save();paint(gear.name+'을 장착했어!')
    },locked||active||!owned&&home.miles<gear.cost)
   }
  }
  if(!specialty){
  heading('과일과 차')
  for(const [i,f] of fruitTrees.entries()){
   const stock=home.fruit?.[i]??0
   const item=row(fruitPhoto(i),f.name+' × '+stock,'한 개 '+f.sale+'마일')
   button(item,'한 개 사기','buy',fruits[i]!,()=>{
    if(ctx.locked()||!changeFruit(home,i,'buy'))return paint('잔액과 저장 상태를 확인해 줘.')
    ctx.save();paint(f.name+' 한 개를 담았어.')
   },locked||home.miles<f.sale)
   button(item,'먹기','eat',fruits[i]!,()=>{
    if(ctx.locked()||!ctx.canEat()||!changeFruit(home,i,'eat'))return paint()
    ctx.save();panel.close();ctx.eat(fruits[i]!)
   },!eat||stock===0)
  }
  button(row(menuPhoto('coffee'),'따뜻한 차','오늘도 무료'),'한 잔 마시기','eat','tea',()=>{
   if(!ctx.canEat())return paint()
   panel.close();ctx.eat('tea')
  },!eat)
  }
  note.textContent=msg||(specialty?'필요한 장비를 골라 봐. 미끼만 사용할 때 소모돼.':'')||(locked?'저장 상태를 먼저 확인해 줘.':eat?'과수원에서 따서 담은 열매도 여기서 먹을 수 있어.':'섬에서 걸어 다닐 때 간식을 먹을 수 있어.')
 }
 function attach(host:HTMLElement){
  const entry=document.createElement('button')
  entry.id='suppliesBtn'
  entry.innerHTML=menuPhoto('worm')+'준비물 가게';entry.setAttribute('aria-label','준비물 가게 · 미끼, 낚시 장비, 간식')
  entry.onclick=()=>{host.closest('dialog')?.close();show()}
  host.prepend(entry)
 }
 return {attach,show:(at?:string)=>show(false,at),showFishing:(at?:string)=>show(true,at),open:()=>panel.open}
}
