import {sheet} from '../icons/sheets.ts'
import {speakLine} from '../talk/talk-text.ts'
import {firstChoice,seedKey,type SeedChoice} from '../../world/farming/seed-choice.ts'
import {cropPhotos,shopPhoto} from './shop-row.ts'

const css=`
#seedTalk#seedTalk#seedTalk p{min-height:0;padding-block:30px 34px!important}#seedTalk#seedTalk#seedTalk p:after{display:none}
#seedTalk .seedRow{display:flex;justify-content:center;gap:9px;padding:0 4px}
#seedTalk .seedRow button{position:relative;flex:0 1 132px;min-width:0;display:grid;justify-items:center;gap:1px;padding:9px 5px 10px;background:#fffaea;color:#5f4636;font-size:17px;line-height:1.3;word-break:keep-all}
#seedTalk .seedRow button:focus{background:#ffd66b;outline:3px solid #f0a23a;outline-offset:1px;transform:translateY(-3px)}
#seedTalk .seedRow :is(.menuPhoto,.shopCropPhoto){width:58px;height:58px;display:block}
#seedTalk .shopCropPhoto{background:${sheet('bag')} var(--crop) center/600% 100% no-repeat}
#seedTalk .seedRow small{font-size:14px;font-weight:750;opacity:.82}
#seedTalk .seedRow kbd{position:absolute;left:8px;top:6px;font:inherit;font-size:12px;opacity:.55}
@media(pointer:coarse){#seedTalk .seedRow kbd{display:none}}
#seedTalk .seedMore{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:11px}
#seedTalk .seedMore button{background:#f3ead0;color:#5f4636;min-height:42px;padding:8px 16px;font-size:14px}
@media(max-width:560px){#seedTalk .seedRow{gap:6px}#seedTalk .seedRow button{font-size:15px}#seedTalk .seedRow :is(.menuPhoto,.shopCropPhoto){width:48px;height:48px}}
`
export type SeedAsk={list:readonly SeedChoice[],last:number,sow:(crop:number)=>void,more:readonly {key:string,text:string,run:()=>void}[]}
// One small talk box over the bed: the seeds at hand, each with its picture and count.
export function seedPicker(reset:()=>void){
 const dialog=document.createElement('dialog')
 dialog.id='seedTalk';dialog.setAttribute('aria-labelledby','seedName')
 dialog.innerHTML='<style>'+css+'</style><div><b id="seedName">텃밭</b></div><p></p><div class="seedRow"></div><div class="seedMore"></div>'
 document.body.append(dialog)
 const row=dialog.querySelector<HTMLElement>('.seedRow')!,more=dialog.querySelector<HTMLElement>('.seedMore')!
 const cards=()=>[...row.querySelectorAll('button')]
 const press=(run?:()=>void)=>()=>{dialog.close();reset();run?.()}
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation()
  // The press that opened the box, still held down, must not choose for the player.
  if(e.repeat){e.preventDefault();return}
  const held=document.activeElement
  // The game keeps Space for itself, so the button in focus is pressed by hand.
  if((e.code==='Space'||e.key==='Enter')&&held instanceof HTMLButtonElement){e.preventDefault();held.click();return}
  const all=cards(),to=seedKey(e.code,all.indexOf(held as HTMLButtonElement),all.length)
  if(!to)return
  e.preventDefault()
  if(to.pick)all[to.at]!.click();else all[to.at]!.focus()
 })
 dialog.addEventListener('cancel',reset)
 return {
  open:()=>dialog.open,
  show({list,last,sow,more:links}:SeedAsk){
   if(dialog.open)return
   reset()
   speakLine(dialog.querySelector('p')!,list.length?'어떤 씨앗을 심을까?':'가진 씨앗이 없어. 마일 상점에서 살 수 있어!')
   row.replaceChildren(...list.map(({crop,name,count,pond},i)=>{
    const b=document.createElement('button')
    b.type='button';b.dataset.seed=String(crop)
    b.innerHTML='<kbd aria-hidden="true">'+(i+1)+'</kbd>'+shopPhoto(cropPhotos[crop]!)+'<span>'+name+'</span><small>'+(pond?'내 연못밭에서':count===undefined?'무료':count+'개')+'</small>'
    b.onclick=press(()=>sow(crop))
    return b
   }))
   more.replaceChildren(...[...links,{key:'leave',text:'그냥 둘래',run:undefined}].map(({key,text,run})=>{
    const b=document.createElement('button')
    b.type='button';b.dataset.seed=key;b.textContent=text;b.onclick=press(run)
    return b
   }))
   dialog.showModal()
   ;(cards()[firstChoice(list,last)]??more.querySelector('button'))?.focus()
  }
 }
}
