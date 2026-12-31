import {gearPhoto} from '../../icons/tool-photo.ts'
import {baitKinds} from '../../../world/fishing/gear/bait.ts'
import {baitFish,isleBaits} from '../../../world/fishing/catalog/bait-fish.js'
import {tackle} from '../../../world/fishing/gear/fishing-kit.js'
import type {BoxItem} from '../../../world/fishing/gear/tackle-box.ts'
import {isleBaitPicture} from '../market/isle-bait-row.ts'
import {tackleWords} from '../market/gear-words.ts'

const css=`
#tackleBox{width:min(600px,94vw);max-height:min(74dvh,560px);overflow:auto;box-sizing:border-box;margin:auto auto max(34px,env(safe-area-inset-bottom));padding:14px 18px 18px;border:0;border-radius:34px;background:#fffaea;color:#5f4636;box-shadow:0 5px 0 #d8c096,0 18px 44px #12302e4d}
#tackleBox::backdrop{background:linear-gradient(transparent 50%,#2a1d1630)}
#tackleBox .boxTop{display:flex;align-items:center;gap:8px}
#tackleBox h3{margin:0 auto 0 0;padding:5px 15px 6px;border-radius:15px;background:#1f7d69;color:#fffbe8;font-size:16px}
#tackleBox h3.next{display:inline-block;margin:13px 0 0}
#tackleBox button{border:0;border-radius:14px;box-shadow:0 3px 0 #2a1d162e;font-weight:800;color:#5f4636;background:#f3ead0;min-height:44px;padding:8px 14px;font-size:14px}
#tackleBox .boxRow{display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:9px;margin-top:9px}
#tackleBox .boxRow button{position:relative;display:grid;justify-items:center;align-content:start;gap:1px;padding:9px 5px 10px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e2bf,0 3px 0 #2a1d1622;font-size:15px;line-height:1.3;word-break:keep-all}
#tackleBox .boxRow button[aria-pressed=true]{background:#ffd66b;box-shadow:inset 0 0 0 3px #f0a23a,0 3px 0 #2a1d1622}
#tackleBox button:focus-visible{outline:3px solid #1f7d69;outline-offset:2px}
#tackleBox .boxRow :is(svg,.gearSprite){width:50px;height:50px}
#tackleBox small{font-size:13px;font-weight:750;opacity:.85}
#tackleBox kbd{position:absolute;left:9px;top:6px;font:inherit;font-size:12px;opacity:.6}
@media(pointer:coarse){#tackleBox kbd{display:none}}
@media(max-width:560px){#tackleBox{padding:12px 12px 15px}#tackleBox .boxRow{grid-template-columns:repeat(3,1fr);gap:7px}#tackleBox .boxRow button{font-size:14px}#tackleBox small{font-size:12px}}
`
const picture=({kind,index}:BoxItem)=>{
 if(kind!=='isle')return gearPhoto(kind,index)
 const host=document.createElement('template');host.innerHTML=isleBaitPicture(isleBaits[index]!)
 return host.content.firstElementChild!
}
const words=({kind,id,index,count}:BoxItem)=>kind==='float'?tackleWords('float',tackle.float[index]!.bonus):
 count+'개 · '+(kind==='isle'?'전용 '+baitFish.filter(f=>f.bait===id).length+'종':'희귀 '+Math.round(baitKinds[index]!.rare*100)+'%')
export type BoxAsk={baits:readonly BoxItem[],floats:readonly BoxItem[],take:(item:BoxItem)=>void,shop:()=>void}
// One box over the water: every bait and float in the bag with its picture. A
// tap puts it on the line and closes the box, so the next press casts again.
export function tackleBox(reset:()=>void){
 const dialog=document.createElement('dialog')
 dialog.id='tackleBox';dialog.setAttribute('aria-label','미끼와 찌 바꾸기')
 dialog.dataset.keys='방향키 고르기|1~9 바로 고르기|Space 누르기|L 닫기'
 dialog.innerHTML='<style>'+css+'</style><div class="boxTop"><h3>미끼</h3><button type="button" class="boxShop">매점에서 사기</button><button type="button" aria-label="닫기">×</button></div><div class="boxRow" role="group" aria-label="미끼"></div><h3 class="next">찌</h3><div class="boxRow" role="group" aria-label="찌"></div>'
 document.body.append(dialog)
 const [baitRow,floatRow]=dialog.querySelectorAll<HTMLElement>('.boxRow'),[shopButton,shut]=dialog.querySelectorAll<HTMLElement>('.boxTop button')
 const press=(run?:()=>void)=>()=>{dialog.close();reset();run?.()}
 shut!.onclick=press()
 dialog.addEventListener('cancel',reset)
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)press()()}})
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  const n=Number(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1]??0),card=n?dialog.querySelectorAll<HTMLElement>('.boxRow button')[n-1]:undefined
  if(card||e.code==='KeyL'){e.preventDefault();(card??shut!).click()}
 })
 return {
  open:()=>dialog.open,
  show({baits,floats,take,shop}:BoxAsk){
   if(dialog.open)return
   reset();shopButton!.onclick=press(shop)
   const card=(item:BoxItem,i:number)=>{
    const b=document.createElement('button'),key=document.createElement('kbd'),name=document.createElement('span'),info=document.createElement('small')
    b.type='button';b.dataset[item.kind]=item.id;b.setAttribute('aria-pressed',String(item.on))
    key.textContent=i<9?String(i+1):'';key.setAttribute('aria-hidden','true');name.textContent=item.name;info.textContent=words(item)
    b.append(key,picture(item),name,info);b.onclick=press(()=>take(item))
    return b
   }
   baitRow!.replaceChildren(...baits.map(card));floatRow!.replaceChildren(...floats.map((f,i)=>card(f,baits.length+i)))
   dialog.showModal();dialog.scrollTop=0
   dialog.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({preventScroll:true})
  }
 }
}
