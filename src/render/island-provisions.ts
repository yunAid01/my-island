import {rods,buyRod,equipRod,ownsRod} from '../world/fishing-rods.ts'
import {tackle,equippedTackle,ownsTackle,changeTackle,type TackleSlot} from '../world/fishing-kit.js'
import {fruits,type FruitKind} from '../world/snack.ts'
import {visitShop} from './shop-crew.ts'
import {baitPrice,buyWorms,changeFruit,fruitTrees} from '../world/provisions.ts'
import {baitKinds,baitCount,buyBait,selectBait,selectedBait} from '../world/bait.ts'
import type {Settlement} from '../world/settlement.ts'

type Shop={
 home:()=>Settlement,locked:()=>boolean,save:()=>void,reset:()=>void,
 canEat:()=>boolean,eat:(fruit:FruitKind|'tea')=>void
}
const worm='<path d="M8 15Q5 29 16 27T28 13Q32 5 38 11" fill="none" stroke-width="11"/><path d="M8 15Q5 29 16 27T28 13Q32 5 38 11" fill="none" stroke="#ff957b" stroke-width="8"/><path d="m12 22-3 4m10-4 2 4m4-13 5 2"/><circle cx="36" cy="9" r=".95"/>'
const upgrades=[
 '<circle cx="16" cy="23" r="10" fill="#e9c181"/><circle cx="29" cy="16" r="7" fill="#f5da98"/><path d="M10 23l5 2m13-10 4 1m-11 13 4-2" stroke="#ad7746"/>',
 '<path d="M8 29Q4 12 24 9T32 28L37 33 29 35 26 27Q17 36 8 29Z" fill="#f49a88"/><path d="M21 10l-6 15m13-13-8 17m10-12-5 12"/><circle cx="8" cy="20" r="1.5"/>',
 '<path d="M22 4L27 14 38 22 27 28 22 40 17 28 6 22 17 14Z" fill="#8bc5e9"/><circle cx="22" cy="22" r="8" fill="#fff7d9"/><path d="M2 7h7M5 3v8M34 37h7M38 34v7" stroke="#c78d39"/>'
]
const leaf='<path d="M22 14l3-9m-1 6Q13 13 11 3Q22 1 24 11" fill="#7bae4b"/>'
const rodIcon='<path d="M8 40L34 5" stroke="#98764a" stroke-width="4"/><path d="M13 32l4 2m6-16 4 2m3-10 3 2" stroke="#c88c44"/><circle cx="13" cy="31" r="5" fill="#c7b08b"/><path d="M34 5Q40 13 37 26" stroke="#d4b78a"/><ellipse cx="37" cy="29" rx="3" ry="5" fill="#e76b57"/>'
const floatIcon=(color:number)=>'<path d="M22 3v7m0 24v7"/><path d="M22 10C30 10 33 17 31 23L22 34 13 23C11 17 14 10 22 10Z" fill="#fff8dc"/><path d="M13 22Q12 10 22 10T31 22Z" fill="#'+color.toString(16).padStart(6,'0')+'"/>'
const netIcon=(color:number)=>'<path d="M7 39L24 22" stroke="#997452" stroke-width="4"/><ellipse cx="28" cy="15" rx="12" ry="9" transform="rotate(-35 28 15)" stroke="#'+color.toString(16).padStart(6,'0')+'" stroke-width="4"/><path d="M18 16L24 28 36 22 39 10M20 10l14 13m-10-17 13 12m-20 1 17-9" stroke="#acc6bb"/>'
const reelIcon=(color:number)=>'<circle cx="22" cy="22" r="15" fill="#'+color.toString(16).padStart(6,'0')+'"/><circle cx="22" cy="22" r="10" fill="#e5d3a8"/><circle cx="22" cy="22" r="5" fill="#fff7df"/><path d="M26 22h12v10h-6" stroke-width="3"/>'
const art=[leaf+'<path d="M22 14C7 6 2 26 13 37Q17 41 22 38Q30 43 35 34C43 18 34 8 22 14Z" fill="#ee6055"/><path stroke="#fffbd3" d="M13 19q-3 2-2 7"/>',
 '<ellipse cx="22" cy="25" rx="17" ry="14" fill="#ffac2c"/>'+leaf+'<path stroke="#fff1b9" d="M15 18q-4 1-5 6"/>',
 '<path d="M22 39C-5 30 6 6 21 13C39 4 47 32 22 39Z" fill="#ffa4a1"/><path d="M21 13q8 6 5 16"/>'+leaf,
 '<path d="M29 21Q44 17 39 29L29 33" fill="#ffffdc"/><path d="M6 19H33Q33 39 21 39H18Q6 39 6 19" fill="#79c6b2"/><ellipse fill="#bc722e" cx="19.5" cy="19" rx="13.5" ry="4"/><path d="M16 11q4-3 0-7M23 11q4-3 0-7"/>']
const svg=(art:string)=>'<svg viewBox="0 0 44 44" fill="none" stroke="#784233" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" aria-hidden="true">'+art+'</svg>'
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
 #baitShop [data-select-bait][aria-pressed=true]{background:#ffdc87;color:#704529}
 #baitShop .title{position:sticky;top:0;z-index:2;background:#fff7de;box-shadow:0 5px 7px #fff7de;border-bottom:1px solid #d8bf91;font-size:19px;color:#246550}
 #baitShop button,#fishBook #suppliesBtn{background:#197567;color:white;border-radius:18px;font-weight:800;padding:10px 12px;font-size:13px;min-height:40px;box-shadow:0 2px #144e4255}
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
  const row=(icon:string,name:string,info:string)=>{
   const item=document.createElement('section')
   item.innerHTML=(icon?svg(icon):'')+'<strong>'+name+'<small>'+info+'</small></strong>'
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
  const w=row(worm,'지렁이 × '+home.worms,'한 마리 '+baitPrice+'마일')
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
   const item=row(upgrades[i-1]!,kind.name+' × '+count,'한 마리 '+kind.price+'마일 · 희귀 '+Math.round(kind.rare*100)+'%')
   button(item,'1개 · '+kind.price,'specialBait',String(i),()=>{
    if(ctx.locked()||!buyBait(home,i,1))return paint('잔액과 저장 상태를 확인해 줘.')
    ctx.save();paint(kind.name+'를 샀어. 사용 버튼을 눌러 선택할 수 있어.')
   },locked||home.miles<kind.price)
   equipBait(item,i)
  }
  const explanation=document.createElement('p')
  explanation.textContent='희귀 확률은 물고기를 실제로 낚았을 때 기준이야. 던질 때 선택한 미끼 하나가 소모돼.'
  explanation.style.cssText='font-size:12px;line-height:1.5;color:#83552d'
  menu.append(explanation)
  const heading=(label:string)=>{const h=document.createElement('h3');h.textContent=label;h.style.cssText='margin:15px 0 4px;font-size:15px;color:#246550';menu.append(h)}
  heading('낚싯대 · 입질과 타이밍')
  for(const rod of [...rods].sort((a,b)=>a.cost-b.cost)){
   const owned=ownsRod(home,rod.id),active=(home.rodRack?.equipped??'basic')===rod.id
   const item=row(rodIcon,rod.name,(rod.window?'입질 여유 +'+rod.window.toFixed(2)+'초':'기본 장비')+(owned?' · 보유':' · '+rod.cost+'마일'))
   button(item,active?'사용 중':owned?'장착':'구매 · 장착','rod',rod.id,()=>{
    if(ctx.locked()||!(owned?equipRod(home,rod.id):buyRod(home,rod.id)))return paint('잔액과 저장 상태를 확인해 줘.')
    ctx.save();paint(rod.name+'을 장착했어!')
   },locked||active||(!owned&&home.miles<rod.cost))
  }
  for(const slot of ['float','reel','net'] as const satisfies readonly TackleSlot[]){
   heading(slot==='float'?'찌 · 입질을 놓치지 않기':slot==='reel'?'릴 · 물고기와 겨루는 시간':'뜰채 · 쉬운 채집 그대로')
   for(const gear of tackle[slot]){
    const active=equippedTackle(home,slot).id===gear.id,owned=ownsTackle(home,slot,gear.id)
    const info=slot==='net'?'외형 선택 · 채집 방식 동일':gear.bonus?(slot==='float'?'입질 판정 +'+gear.bonus.toFixed(2)+'초':'제한시간 +'+gear.bonus+'초'):'기본 장비'
    const item=row(slot==='float'?floatIcon(gear.color):slot==='net'?netIcon(gear.color===0xffffff?0x997452:gear.color):reelIcon(gear.color),gear.name,info+(owned?' · 보유':' · '+gear.cost+'마일'))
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
   const item=row(art[i]!,f.name+' × '+stock,'한 개 '+f.sale+'마일')
   button(item,'한 개 사기','buy',fruits[i]!,()=>{
    if(ctx.locked()||!changeFruit(home,i,'buy'))return paint('잔액과 저장 상태를 확인해 줘.')
    ctx.save();paint(f.name+' 한 개를 담았어.')
   },locked||home.miles<f.sale)
   button(item,'먹기','eat',fruits[i]!,()=>{
    if(ctx.locked()||!ctx.canEat()||!changeFruit(home,i,'eat'))return paint()
    ctx.save();panel.close();ctx.eat(fruits[i]!)
   },!eat||stock===0)
  }
  button(row(art[3]!,'따뜻한 차','오늘도 무료'),'한 잔 마시기','eat','tea',()=>{
   if(!ctx.canEat())return paint()
   panel.close();ctx.eat('tea')
  },!eat)
  }
  note.textContent=msg||(specialty?'필요한 장비를 골라 봐. 미끼만 사용할 때 소모돼.':'')||(locked?'저장 상태를 먼저 확인해 줘.':eat?'과수원에서 따서 담은 열매도 여기서 먹을 수 있어.':'섬에서 걸어 다닐 때 간식을 먹을 수 있어.')
 }
 function attach(host:HTMLElement){
  const entry=document.createElement('button')
  entry.id='suppliesBtn'
  entry.innerHTML=svg(worm)+'미끼 · 낚시 장비 · 간식'+svg(art[0]!)
  entry.onclick=()=>{host.closest('dialog')?.close();show()}
  host.prepend(entry)
 }
 return {attach,show:(at?:string)=>show(false,at),showFishing:(at?:string)=>show(true,at),open:()=>panel.open}
}
