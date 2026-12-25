import {menuPhoto} from './menu-photo.ts'
import {ids,names} from '../world/terrain.ts'
import {stores} from '../world/port-shops.ts'
import {supplies,type SupplyGroup} from '../world/bag.ts'
import type {Settlement} from '../world/settlement.ts'
import {drawCrest} from './island-crest.ts'

// All artwork uses local constants and validated numeric inventory counts.
export const satchelIcon=menuPhoto('satchel')
const charms=(['magnet','mallet','pouch'] as const).map(menuPhoto),riceIcon=menuPhoto('rice')
export const tile=(i:number)=>'<i class="bagSprite" aria-hidden="true" style="background-position:'+i*20+'% center"></i>'

export function storage(host:HTMLElement,s:Settlement,personal:boolean){
 const sheet=document.createElement('div')
 sheet.className='warehouse'
 sheet.innerHTML='<div class="shelfTitle"><h3>'+(personal?'내 창고':'공동 창고')+'</h3></div>'+
  '<div class="shelfTitle supplyGroups" role="group" aria-label="창고 물건 분류"></div>'+
  '<div class="itemSlots"></div><div class="stockHint" aria-live="polite"></div>'+
  '<div class="animalKit"><h3>펫 장비</h3>'+['자석','망치','복주머니'].map((name,i)=>'<span>'+charms[i]+name+' <b>'+s.gear[i]+'</b></span>').join('')+'</div>'+
  '<section class="harborBook"><h3>항구 배지 <b>'+s.badges.length+' / '+ids.length+'</b></h3><div class="stampPage"></div></section>'
 host.append(sheet)
 const slots=sheet.querySelector<HTMLElement>('.itemSlots')!
 slots.style.gridTemplateColumns='repeat(auto-fit,minmax(min(100%,72px),1fr))'
 const hint=sheet.querySelector<HTMLElement>('.stockHint')!
 const groups=sheet.querySelector<HTMLElement>('.supplyGroups')!
 // One row of shelves to look through, never a switch to turn on and off.
 const shelves:Record<string,[string,boolean,boolean,SupplyGroup]>={
  owned:['가진 것',true,false,'all'],most:['많은 순',true,true,'all'],
  materials:['재료',false,false,'materials'],crops:['농작물',false,false,'crops'],all:['모두 보기',false,false,'all']}
 let selected='',group='owned'
 for(const [key,[label]] of Object.entries(shelves)){
  const button=document.createElement('button')
  button.type='button'
  button.dataset.group=key
  button.textContent=label
  button.onclick=()=>{group=key;draw()}
  groups.append(button)
 }
 function describe(item:ReturnType<typeof supplies>[number]|undefined,empty=false){
  hint.textContent=item?item.hint:empty?'이 분류에 보유한 물건이 없어요.':'물건을 누르면 쓰임새와 판매가를 알 수 있어요.'
  if(item){
   const selectedLabel=document.createElement('b')
   selectedLabel.className='selectedStock'
   selectedLabel.textContent=item.label+' · '+item.count.toLocaleString('ko')+'개'
   hint.prepend(selectedLabel)
  }
  if(item?.detail){
   const detail=document.createElement('strong')
   detail.textContent=item.detail
   detail.style.cssText='display:block;margin-top:4px;color:#126554;overflow-wrap:anywhere'
   hint.append(detail)
  }
 }
 function draw(){
  const [,only,byQuantity,kind]=shelves[group]!,rows=supplies(s,only,byQuantity,kind)
  const current=rows.find(row=>row.id===selected)
  if(!current)selected=''
  for(const button of groups.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.group===group))
  slots.replaceChildren()
  describe(current,!rows.length)
  for(const item of rows){
   const button=document.createElement('button')
   button.dataset.item=item.id
   button.dataset.count=String(item.count)
   button.setAttribute('aria-pressed',String(item.id===selected))
   const icon=item.id==='rice'?'<i class="bagSprite" style="background:none">'+riceIcon+'</i>':tile(item.tile)
   button.innerHTML=icon+'<strong>'+item.label+'</strong><b>'+item.count.toLocaleString('ko')+'</b>'
   button.setAttribute('aria-label',item.label+' '+item.count+'개')
   button.onclick=()=>{
    selected=item.id
    for(const el of slots.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===button))
    describe(item)
   }
   slots.append(button)
  }
 }
 // The pocket opens on what you really carry.
 draw()
 const page=sheet.querySelector<HTMLElement>('.stampPage')!
 ids.forEach((id,i)=>{
   const owned=s.badges.includes(id),entry=stores[id]
   const stamp=document.createElement('div')
   stamp.className=owned?'stamp earned':'stamp'
   stamp.innerHTML='<canvas width="120" height="120" aria-hidden="true"></canvas><strong>'+entry.gift+'</strong><small>'+names[i]+' · '+(owned?'획득':entry.price+'마일')+'</small>'
   const ctx=stamp.querySelector('canvas')!.getContext('2d')
   if(ctx){ctx.scale(.2,.2);drawCrest(ctx,id)}
   page.append(stamp)
  })
}
