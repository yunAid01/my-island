import type {FarmView,SupplyCommand} from '../network/account-farm-preview.ts'
import {seedPrices} from '../../world/farming/meadow.ts'
import {prices} from '../../world/land/settlement.ts'

type Item=SupplyCommand['item']
const label=(button:HTMLButtonElement,value:string)=>{if(button.textContent!==value)button.textContent=value}
export function accountFieldKit(host:HTMLElement,box:HTMLElement,send:(item:Item)=>void,onOpen:()=>void){
 const open=document.createElement('button'),tools=document.createElement('div'),style=document.createElement('style')
 const balance=host.querySelector<HTMLOutputElement>('[aria-label="내 마일"]')
 style.textContent=`
 [data-field-kit],.field-toggle{background:#fff9e8;color:#304d40;box-shadow:0 3px 9px #42351c38}
 [data-field-kit]{position:absolute;top:92px;left:10px;width:212px;max-width:calc(100% - 44px);max-height:calc(100dvh - 120px);
  overflow:auto;padding:11px 13px;border:2px solid #fff4d3;border-radius:16px;z-index:3;font-size:14px}
 [data-field-kit] h3{color:#205441;letter-spacing:.02em}
 [data-field-kit] :is(select,button),.field-toggle{border:none;border-radius:10px;padding:7px 9px;margin:2px;min-height:31px;background:#e6efd4;color:#294c3a;cursor:pointer}
 [data-field-kit] button:disabled{opacity:.65;cursor:default}
 [data-field-kit] button:not(:disabled):hover,.field-toggle:hover{filter:brightness(.96)}
 [data-field-kit] button:not(:disabled):active,.field-toggle:active{transform:translateY(1px)}
 [data-field-kit] >button:last-of-type{background:#237455;color:white}
 [data-field-kit] > div{border-top:1px dashed #b8b789;padding-top:6px;margin-top:6px}
 .field-toggle{position:absolute;top:46px;left:8px;background:#fff6d8;padding:8px 14px;z-index:4}
 @media(max-height:540px){[data-field-kit]{left:auto;right:10px;top:56px;max-height:calc(100dvh - 134px);width:172px;font-size:13px}}
 `
 host.append(style,open)
 open.className='field-toggle';open.type='button'
 box.style.cssText='';box.dataset.fieldKit='';box.hidden=true
 box.querySelectorAll('button').forEach(el=>{el.style.cssText=''})
 const toggle=()=>{open.setAttribute('aria-expanded',String(!box.hidden));label(open,box.hidden?'풍차밭':'밭 접기')}
 open.onclick=()=>{box.hidden=!box.hidden;toggle();if(!box.hidden)onOpen()}
 toggle()
 const button=(item:Item)=>{
  const el=document.createElement('button')
  el.type='button';el.onclick=()=>send(item);tools.append(el);return el
 }
 const shovel=button('shovel'),can=button('can'),seed=button('seed')
 box.append(tools)
 return (v:FarmView|null,crop:number,locked:boolean)=>{
  const price=seedPrices[crop]!
  label(shovel,v?.equipped==='shovel'?'삽 사용 중':'삽 들기')
  label(can,v?.equipped==='can'?'물뿌리개 사용 중':v?.hasCan?'물뿌리개 들기':'물뿌리개 '+prices.can+'마일')
  label(seed,'씨앗 '+price+'마일')
  shovel.disabled=locked||!v||v.equipped==='shovel'
  can.disabled=locked||!v||v.equipped==='can'||!v.hasCan&&v.miles<prices.can
  seed.disabled=locked||!v||v.miles<price
  if(v&&balance){
   const text=v.miles.toLocaleString('ko-KR')+' 마일'
   if(balance.textContent!==text)balance.textContent=text
  }
 }
}
