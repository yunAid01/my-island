import {finds,logBook,buildKeepsake,sellFind} from '../../world/nature/forage.ts'
import {fishPrice,quoteFish} from '../../world/fishing/market/fish-sale.ts'
import type {CatchRow} from '../../world/wardrobe/bag.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {recipes} from '../../world/homes/yard.ts'
import {ids,names} from '../../world/land/terrain.ts'
import {menuPhoto} from './menu-photo.ts'
import {propPhoto} from './prop-photo.ts'

export const marketStyle=`
#fishBook .wildBasket{margin:14px 0;background:#edf4db;padding:12px;border-radius:17px 13px 20px 14px;border:1px solid #c5daac;font-size:13px}
#fishBook .wildBasket h3{margin:0 0 3px}
#fishBook .wildBasket .pouchLine,#fishBook .sellBar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
#fishBook .wildBasket .pouchLine{margin-top:7px;border-top:1px dashed #bbd2a2;padding-top:7px}
#fishBook .wildBasket svg{width:34px;flex-shrink:0}
#fishBook .wildBasket strong{flex:1;min-width:72px;overflow-wrap:anywhere}
#fishBook .wildBasket small{display:block;color:#466750;font-size:12px;font-weight:500}
#fishBook .wildBasket .craftPlans h4{margin:12px 0 0;font-size:14px;padding:5px 0}
#fishBook .wildBasket button,#fishBook .sellBar button,#fishBook .fishCount button{padding:7px 11px;min-height:44px;min-width:0;font-size:13px;font-weight:700;background:#fff9e5;border-radius:12px;box-shadow:0 2px #d7c193;color:#694326}
#fishBook .wildBasket button.buy,#fishBook .sellBar button.buy{background:#147565;color:#fffbee;box-shadow:0 2px #105546}
#fishBook .wildBasket button:disabled,#fishBook .sellBar button:disabled,#fishBook .fishCount button:disabled{opacity:.5;box-shadow:none}
#fishBook .sellBar{padding:9px 12px 11px;background:#f4e8c6;justify-content:center}
#fishBook .fishCount{display:flex;width:100%;justify-content:center;align-items:center;gap:4px}
#fishBook .fishCount button{padding:2px 6px;min-width:44px}
#fishBook .fishCount output{overflow-wrap:anywhere;min-width:14px;font-size:13px;color:#185e4e;font-weight:800}
#fishBook article.inCart{box-shadow:inset 0 0 0 2px #1e8675;background:#d9f2de}
#fishBook .tradeThanks{background:#d4efd6;color:#1c5841;text-align:center;font-size:13px;font-weight:750;padding:7px}
@media(max-width:415px){#fishBook .sellBar{padding:7px 5px 9px;gap:4px}#fishBook .sellBar button,#fishBook .wildBasket button{font-size:12px;padding:6px}}
`
type Find=keyof typeof finds
type PouchActions={
 find:(kind:Find)=>void
 locked:()=>boolean
 commit:(kind:'sale'|'craft',count:number,note:string)=>void
}
export function wildBasket(host:HTMLElement,s:Settlement,ctx:PouchActions){
 const basket=document.createElement('section')
 basket.className='wildBasket'
 basket.innerHTML='<h3>채집 바구니</h3>꾸익 섬에서 주운 들꽃과 버섯은 15분 뒤 다시 자라요.'
 const status=document.createElement('div')
 status.setAttribute('role','status')
 function button(parent:HTMLElement,label:string,run:()=>void,primary=false){
  const b=document.createElement('button')
  b.type='button';b.textContent=label
  if(primary)b.className='buy'
  b.onclick=run
  parent.append(b)
  return b
 }
 for(const kind of ['flower','mushroom'] as const){
  const {name,price}=finds[kind],count=s.forage?.[kind]??0
  const row=document.createElement('div')
  row.className='pouchLine'
  row.dataset.find=kind
  row.innerHTML=menuPhoto(kind)+
   '<strong>'+name+' × '+count+'<small>개당 '+price+'마일</small></strong>'
  button(row,'찾기',()=>ctx.find(kind)).setAttribute('aria-label',name+' 찾기')
  const sell=(n:number)=>{
   if(ctx.locked()){status.textContent='저장 상태를 확인해 주세요.';return}
   const paid=sellFind(s,kind,n)
   if(paid)ctx.commit('sale',n,name+' '+n+'개 판매 · +'+paid+'마일')
   else status.textContent='수량을 다시 확인해 주세요.'
  }
  button(row,'1개 판매',()=>sell(1),true).disabled=!count
  if(count>1)button(row,'모두 +'+price*count,()=>sell(count))
  basket.append(row)
 }
 const plans=document.createElement('section');plans.className='craftPlans'
 const stock=s.forage?.timber??[]
 plans.innerHTML='<h4>섬 원목 × '+stock.reduce((n,m)=>n+m,0)+' · 소품 만들기</h4>'+
  '<small>원정섬에서 벤 원목 1개와 들꽃 1개로 소품 하나를 만들어요. 완성한 소품은 꾸익 섬 가방의 마을 꾸미기에서 꺼내세요.</small>'
 for(const [i,log] of logBook.entries()){
  const row=document.createElement('div')
  row.className='pouchLine'
  const item=recipes.find(r=>r.kind===log.kind)!.name
  row.innerHTML=propPhoto(log.kind)+'<strong>'+log.name+' × '+(stock[i]??0)+'<small>'+names[ids.indexOf(log.id)]+' · '+item+'</small></strong>'
  const make=button(row,'만들기',()=>{
   if(ctx.locked()){status.textContent='저장 상태를 확인해 주세요.';return}
   const message=buildKeepsake(s,i)
   if(message){status.textContent=message;return}
   ctx.commit('craft',1,item+' 완성! 꾸익 섬 마을 꾸미기에서 꺼내 보세요.')
  },true)
  make.disabled=!stock[i]||!s.forage?.flower
  make.setAttribute('aria-label',item+' 만들기')
  plans.append(row)
 }
 basket.append(plans,status)
 host.append(basket)
}

// A checkout always applies to visible rows. Changing a filter clears the
// selection so a hidden rare catch can never be sold by accident.
export function fishCounter(host:HTMLElement,sell:(cart:Map<string,number>)=>void){
 const bar=document.createElement('div')
 bar.className='sellBar'
 bar.innerHTML='<button>전체 선택</button><button>초기화</button><button class="buy" id="sellFish" aria-live="polite"></button>'
 const all=bar.querySelector<HTMLButtonElement>('button')!
 const reset=bar.querySelectorAll('button')[1]!
 const pay=bar.querySelector<HTMLButtonElement>('#sellFish')!
 const cart=new Map<string,number>()
 const controls:((mode:'all'|'clear'|'update')=>void)[]=[]
 function refresh(mode:'all'|'clear'|'update'='update'){
  for(const update of controls)update(mode)
  const price=quoteFish(cart),n=[...cart.values()].reduce((a,b)=>a+b,0)
  pay.textContent=price?n+'마리 판매 · +'+price.toLocaleString('ko')+'마일':'물고기 판매'
  pay.disabled=!price
  reset.disabled=!cart.size
  all.disabled=!host.querySelector('article:not([hidden])')
 }
 all.onclick=()=>refresh('all')
 reset.onclick=()=>refresh('clear')
 pay.onclick=()=>{if(!pay.disabled)sell(new Map(cart))}
 host.before(bar)
 function attach(card:HTMLElement,{f,entry}:CatchRow){
  if(!entry)return
  const label=document.createElement('small')
  label.textContent='한 마리 '+fishPrice(f)+'마일'
  const line=document.createElement('div')
  line.className='fishCount'
  line.innerHTML='<button>−</button><output>0</output><button>＋</button><button>모두</button>'
  const [minus,plus,max]=line.querySelectorAll('button')
  const out=line.querySelector('output')!
  const quantity=()=>cart.get(f.name)??0
  function set(n:number){
   if(n>0&&n<=entry!.count)cart.set(f.name,n)
   else cart.delete(f.name)
  }
  minus!.setAttribute('aria-label',f.name+' 한 마리 빼기')
  plus!.setAttribute('aria-label',f.name+' 한 마리 추가')
  max!.setAttribute('aria-label',f.name+' 모두 선택')
  minus!.onclick=()=>{set(quantity()-1);refresh()}
  plus!.onclick=()=>{set(quantity()+1);refresh()}
  max!.onclick=()=>{set(entry.count);refresh()}
  controls.push(mode=>{
   if(mode!=='update')set(mode==='all'&&!card.hidden?entry.count:0)
   const n=quantity()
   out.value=String(n)
   minus!.disabled=!n
   max!.disabled=plus!.disabled=n>=entry.count
   card.classList.toggle('inCart',n>0)
  })
  card.append(label,line)
 }
 return {attach,reset:()=>refresh('clear')}
}
