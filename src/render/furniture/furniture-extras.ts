import type {Group} from 'three'
import {produceName,type Settlement} from '../../world/land/settlement.ts'
import {fruitTrees} from '../../world/shops/provisions.ts'
import {fruits,type SnackKind} from '../../world/plaza/snack.ts'
import {transfer,prepare,maxPrepareQuantity,eat,serveFruit} from '../../world/homes/kitchen.js'
import {animateAppliance} from '../homes/appliances.ts'

type Service={
 stock:()=>Settlement,save:()=>boolean,locked:()=>boolean,
 dress:()=>void,notice:(s:string)=>void,taste:(kind:SnackKind)=>void
}
const actions=[
 ['식탁 차리기','식탁 정리하기'],['서랍 열기','서랍 닫기'],['옷장 열기','옷장 닫기'],
 ['러그 뒤집기','러그 되돌리기'],['커튼 열기','커튼 닫기'],['냉장고 열기','냉장고 닫기'],
 ['요리하기','조리대 정리하기'],['물 틀기','물 잠그기'],['TV 켜기','TV 끄기'],
 ['눈 내리기','스노볼 내려놓기'],['오르골 감기','오르골 멈추기']
] as const
const dishes=['당근 쿠키','토마토 허브차','단호박 쿠키','구운 쌀차']
const flavors=['cookie','tea','cookie','tea'] as const
export function furnitureExtras(ctx:Service){
 const panel=document.createElement('dialog')
 panel.id='pantry'
 panel.innerHTML=`<style>
 #pantry{color:#563827;background:#fff6dc;border:4px solid #fffdf1;border-radius:24px;box-shadow:0 5px #b78657;padding:15px;width:min(390px,92vw);max-height:64dvh;margin:auto auto max(4vh,14px);font-size:15px;word-break:keep-all;overflow:auto}
 #pantry::backdrop{background:#1a162626}
 #pantry .shelf{display:flex;gap:7px;justify-content:space-between;align-items:center}
 #pantry .shelf+.shelf{border-top:1px dashed #ddb792;padding-top:7px;margin-top:7px}
 #pantry b{font-size:18px}
 #pantry span{flex:1;white-space:pre-line;line-height:1.45}
 #pantry button{position:static;color:#fff;box-shadow:none;border-radius:12px;font-size:14px;padding:11px 12px;background:#276d5a}
 #pantry .cook-quantity{min-width:52px;border:1px solid #c4a27a;background:#fffdf1;color:#563827;border-radius:12px;padding:9px 4px;font:inherit}
 #pantry .cook-quantity:disabled{opacity:.65}
 #pantry .cook-action{min-width:86px}
 #pantry button:disabled{color:#846956;background:#eddfc7;opacity:1}
 #pantry p{margin:10px 0 12px;color:#854622;line-height:1.45}
 </style><div class="shelf"><b></b><button type="button">닫기</button></div><p aria-live="polite"></p><div class="contents"></div>`
 document.body.append(panel)
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 panel.querySelector('button')!.onclick=()=>panel.close()
 const status=panel.querySelector('p')!,title=panel.querySelector('b')!,contents=panel.querySelector('.contents')!
 function draw(index:number,message=''){
  const s=ctx.stock()
  const store=index===11,cold=index===15,cook=index===16
  title.textContent=store?'자작나무 서랍장':cold?'민트 냉장고':cook?'체리 조리대':'브런치 식탁'
  status.textContent=message||(store?'수확한 작물을 한 개씩 맡기거나 찾아가.':cold?'과수원과 가게에서 모은 과일을 한 입!':cook?'작물 1개로 간식 1개를 만들 수 있어. 한 번에 10개까지만 골라.':'조리대에서 만든 간식을 골라 봐.')
  contents.replaceChildren()
  for(let i=0;i<(cold?fruitTrees.length:4);i++){
   const row=document.createElement('div'),info=document.createElement('span')
   const crop=produceName(i),stock=s.stock[i]??0,kept=s.cupboard?.[i]??0,ready=s.dishes?.[i]??0
   const fruit=s.fruit?.[i]??0
   row.className='shelf'
   row.append(info);contents.append(row)
   function action(label:string,count:number,change:(s:Settlement)=>boolean,detail:string|(()=>string),kind?:SnackKind){
    const button=document.createElement('button')
    button.type='button';button.textContent=label
    button.disabled=count<1||ctx.locked()
    button.onclick=()=>{
     if(!panel.open||!button.isConnected||ctx.locked())return
     if(!change(ctx.stock())){draw(index,'남은 수량을 확인해 줘.');return}
     const msg=ctx.save()?(typeof detail==='function'?detail():detail):'저장을 확인해 줘. 지금은 이번 접속에만 반영돼.'
     if(kind){
      panel.close()
      ctx.taste(kind)
      ctx.notice(msg)
     }else draw(index,msg)
    }
    row.append(button)
    return button
   }
   if(store){
    info.textContent=crop+'\n가방 '+stock+' · 서랍 '+kept
    action('맡기기',stock,h=>transfer(h,i,true),crop+' 한 개를 넣었어.')
    action('꺼내기',kept,h=>transfer(h,i,false),crop+' 한 개를 꺼냈어.')
   }else if(cold){
    const name=fruitTrees[i]!.name
    info.textContent=name+'  × '+fruit
    action('꺼내 먹기',fruit,h=>serveFruit(h,i),name+' 한 개를 먹었어!',fruits[i]!)
   }else if(cook){
    info.textContent=crop+'  × '+stock+'\n'+dishes[i]+'  ·  완성 '+ready
    const max=maxPrepareQuantity(s,i),select=document.createElement('select')
    select.className='cook-quantity';select.setAttribute('aria-label',dishes[i]+' 요리 수량')
    select.disabled=max<1||ctx.locked()
    for(let q=1;q<=Math.max(1,max);q++){
     const option=document.createElement('option');option.value=String(q);option.textContent=q+'개';select.append(option)
    }
    row.append(select)
    const quantity=()=>Number(select.value)
    const button=action('1개 만들기',max,h=>prepare(h,i,quantity()),()=>dishes[i]+' '+quantity()+'개 완성! 식탁에 차렸어.')
    button.classList.add('cook-action')
    select.onchange=()=>{button.textContent=quantity()+'개 만들기';button.title=crop+' '+quantity()+'개 사용'}
    button.title=crop+' 1개 사용'
   }else{
    info.textContent=dishes[i]+'  × '+ready
    action(i%2?'마시기':'한입 먹기',ready,h=>eat(h,i),dishes[i]+' 맛있다!',flavors[i]!)
   }
  }
 }
 return {
  open:()=>panel.open,
  extraLabel(index:number,on:boolean){return actions[index-10]?.[Number(on)]??'사용하기'},
  extraPlay(model:Group,index:number,on:boolean,t:number,dt:number){
   if(index>=8)animateAppliance(model,index,on,t,dt)
  },
  useExtra(index:number,on:boolean){
   if(!on)return
   if(index===12){ctx.dress();return}
   if(index===10||index===11||index===15||index===16){
    if(ctx.locked()){ctx.notice('저장 상태를 먼저 확인해 줘.');return}
    draw(index)
    if(!panel.open)panel.showModal()
   }
  }
 }
}
