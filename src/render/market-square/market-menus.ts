import {marketOffers,marketTrade,type MarketKind} from '../../world/shops/market-trade.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {productGroups} from './product-model.ts'
import {productPhotos,productInspector} from './product-photos.ts'
import {marketStyle} from './market-style.ts'

const names={produce:'농산물 시장',fruit:'과수원 시장',flowers:'송이송이 꽃집'}
const hints={produce:'밭에서 기른 작물과 씨앗을 거래해요.',fruit:'직접 딴 과일을 팔거나, 싱그러운 과일을 골라 보세요.',flowers:'송이: 구입한 꽃은 소지품에 보관돼요. 지금 바로 놓지 않아도 괜찮아요.'}
const palettes={produce:['#5c763f','#40582a','#e9edce','#b8d59b'],fruit:['#a65d3c','#78452b','#ffe4b9','#f4b69b'],flowers:['#497a62','#335c49','#f7e4df','#bfe0ce']} as const
type Host={stock:()=>Settlement,locked:()=>boolean,save:()=>boolean,reset:()=>void}
export function marketMenus(ctx:Host){
 const dialog=document.createElement('dialog');dialog.id='marketMenu';dialog.setAttribute('aria-labelledby','marketTitle')
 document.body.append(dialog)
 const style=document.createElement('style')
 style.textContent=marketStyle
 document.head.append(style)
 const photos=productPhotos(),inspector=productInspector()
 let kind:MarketKind='produce'
 function draw(note=''){
  const stock=ctx.stock()
  photos.reset()
  const [color,shadow,light,dark]=palettes[kind]
  for(const [name,value] of [['--market',color],['--market-shadow',shadow],['--plate-light',light],['--plate-dark',dark]] as const)dialog.style.setProperty(name,value)
  dialog.replaceChildren()
  const head=document.createElement('header')
  head.innerHTML='<button aria-label="시장 닫기">×</button><h2 id="marketTitle">'+names[kind]+'</h2><p>'+hints[kind]+'</p><strong>'+stock.miles.toLocaleString('ko')+'마일</strong><p role="status"></p>'
  head.querySelector('button')!.onclick=()=>dialog.close()
  head.querySelector('[role=status]')!.textContent=note
  dialog.append(head)
  const grid=document.createElement('div');grid.className='marketGrid'
  for(const {key,offers} of productGroups(marketOffers(kind,stock))){
   const offer=offers[0]!,row=document.createElement('article');row.className='marketCard'
   const label=document.createElement('strong');label.textContent=offer.label
   const plate=document.createElement('div');plate.className='marketProduct'
   const picture=document.createElement('img');picture.alt=offer.label+' 3D 모형';picture.width=picture.height=176
   plate.append(picture);photos.attach(picture,key)
   const count=document.createElement('small');count.textContent='보유 '+offer.count+'개'
   const trade=document.createElement('div');trade.className='marketTrade'
   // Two or more of a kind can go in one press.
   const lines=offers.flatMap(item=>item.sell&&item.count>1?[{item,quantity:1,key:item.id},{item,quantity:item.count,key:item.id+'-all'}]:[{item,quantity:1,key:item.id}])
   for(const {item,quantity,key} of lines){
    const button=document.createElement('button');button.dataset.offer=key
    button.textContent=(quantity>1?'모두 팔기 ':item.sell?'팔기 ':'사기 ')+(item.price*quantity).toLocaleString('ko')+'마일'
    button.disabled=ctx.locked()||(item.sell?item.count<1:stock.miles<item.price)
    button.onclick=()=>{
     const scroll=dialog.scrollTop
     if(ctx.locked()||!marketTrade(kind,item.id,ctx.stock(),quantity)){draw('거래할 수 없어요.');return}
     const saved=ctx.save()
     draw(saved?item.label+(item.sell?' '+quantity+'개 판매 완료! +'+(item.price*quantity).toLocaleString('ko')+'마일':' 구입 완료!'):'이번 접속 동안만 보관돼요.')
     dialog.scrollTop=scroll
     const next=dialog.querySelector<HTMLButtonElement>('[data-offer="'+key+'"]')??dialog.querySelector<HTMLButtonElement>('[data-offer="'+item.id+'"]')
     next?.focus({preventScroll:true})
    }
    trade.append(button)
   }
   const inspect=document.createElement('button');inspect.textContent='3D로 살펴보기'
   inspect.setAttribute('aria-label',offer.label+' 3D로 살펴보기')
   inspect.onclick=()=>inspector.show(key,offer.label,color)
   row.append(label,plate,count,trade,inspect);grid.append(row)
  }
  dialog.append(grid)
 }
 dialog.onkeydown=e=>e.stopPropagation();dialog.onclose=()=>{if(!dialog.open){photos.reset();ctx.reset()}}
 return {show(next:MarketKind){ctx.reset();kind=next;draw();if(!dialog.open)dialog.showModal();dialog.scrollTop=0},open:()=>dialog.open}
}
