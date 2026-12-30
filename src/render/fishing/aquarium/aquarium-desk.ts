import {aquariumName,aquariumPlans,canExpand} from '../../../world/fishing/aquarium/aquarium-project.ts'
import type {Settlement} from '../../../world/land/settlement.ts'
import {actionPage} from '../../draw/bounded-actions.ts'
import type {CatchRow} from '../../../world/wardrobe/bag.ts'

const style=`
#fishBook .aquaDesk{padding:14px;margin-bottom:10px;border-radius:19px;background:linear-gradient(134deg,#e2f7eb,#c2eee8);color:#135160;font-size:14px;line-height:1.5}
#fishBook .aquaDesk .aquaTitle,#fishBook .aquaDesk .project{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#fishBook .aquaDesk .aquaTitle{font-size:17px;font-weight:850}
#fishBook .aquaDesk small{font-size:12px;font-weight:650}
#fishBook .aquaDesk .offer{margin:10px auto;padding:0 14px 12px;border-radius:22px;background:#fffdf4}
#fishBook .aquaDesk h4{margin:0;padding:10px 0 6px;font-size:14px;font-weight:800;color:#175b62}
#fishBook .aquaDesk nav[hidden]{display:none}
#fishBook .aquaDesk nav{display:flex;justify-content:space-between;align-items:center;padding-top:8px;gap:4px}
#fishBook .aquaDesk .choices{display:grid;gap:7px;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));padding-bottom:10px}
#fishBook .aquaDesk button{padding:9px 12px;background:#116878;color:#fffceb;font-size:13px;line-height:1.35;min-height:44px}
#fishBook .aquaDesk .choices button{background:#f4e5bc;color:#664630}
#fishBook .aquaDesk button:disabled{background:#c1d7cc;color:#496764;box-shadow:none}
#fishBook .aquaDesk .project div{flex:1 1 230px}
#fishBook .aquaDesk .project strong{display:block}
#fishBook .aquaDesk .bill{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:5px;font-size:13px}
#fishBook .aquaDesk .bill .short{color:#9d4126;font-weight:800}
`
export function aquariumDesk(s:Settlement,offer:CatchRow[],exhibits:number,near:boolean,donate:(name:string)=>void,build:(level:number)=>void,ownExhibits=exhibits){
 const desk=document.createElement('div')
 desk.className='aquaDesk'
 const level=s.aquarium??0,plan=aquariumPlans[level]
 desk.innerHTML='<style>'+style+'</style><div class="aquaTitle">'+aquariumName(level)+'<small>내 수조 '+ownExhibits+'종 · 공동 기록 '+exhibits+'종</small></div>'+
  '<section class="offer"><h4>물고기 넣기 · '+offer.length+'종 기증 가능</h4><div class="choices"></div><nav aria-label="기증 목록 페이지"></nav></section>'
 const options=desk.querySelector<HTMLElement>('.choices')!
 const nav=desk.querySelector<HTMLElement>('nav')!
 function paint(index:number){
  const {page,pages,start,end}=actionPage(offer.length,index);options.replaceChildren();nav.replaceChildren();nav.hidden=pages===1
  if(!offer.length)options.textContent='가방에 기증할 수 있는 물고기가 없어요.'
  for(const {f,entry} of offer.slice(start,end)){
   const button=document.createElement('button');button.type='button';button.innerHTML='<b>'+f.name+'</b> · '+entry!.count+'<br>1마리 기증';button.onclick=()=>donate(f.name);options.append(button)
  }
  if(pages>1){
   const go=(label:string,next:number,disabled:boolean)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=()=>{paint(next);nav.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()};return b}
   const count=document.createElement('output');count.setAttribute('aria-live','polite');count.textContent=(page+1)+' / '+pages
   nav.append(go('이전',page-1,page===0),count,go('다음',page+1,page===pages-1))
  }
 }
 paint(0)
 if(plan){
  const bill=(label:string,have:number,need:number)=>'<span class="'+(have<need?'short':'')+'">'+label+' '+have.toLocaleString('ko')+'/'+need.toLocaleString('ko')+'</span>'
  desk.insertAdjacentHTML('beforeend','<div class="project"><div><strong>다음 증축 · '+plan.name+'</strong><small>'+plan.feature+'</small>'+
   '<div class="bill">'+bill('기증 종수',exhibits,plan.species)+bill('목재',s.wood,plan.wood)+bill('마일',s.miles,plan.miles)+'</div></div></div>')
  const project=desk.querySelector<HTMLElement>('.project')!
  if(near){
   const button=document.createElement('button')
   button.id='expandTank'
   button.textContent=plan.miles.toLocaleString('ko')+'마일 · 목재 '+plan.wood+'개로 증축'
   button.disabled=!canExpand(s,level,exhibits)
   button.onclick=()=>build(level)
   project.append(button)
  }else project.insertAdjacentHTML('beforeend','<small>수족관 입구에서 증축할 수 있어요.</small>')
 }else desk.insertAdjacentHTML('beforeend','<b>증축 끝! 옥상 고래상어랑 바다 터널 물고기 떼 보러 가요.</b>')
 return desk
}
