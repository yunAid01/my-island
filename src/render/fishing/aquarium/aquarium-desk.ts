import {aquariumName,aquariumPlans,canExpand} from '../../../world/fishing/aquarium/aquarium-project.ts'
import type {Settlement} from '../../../world/settlement.ts'
import type {CatchRow} from '../../../world/bag.ts'

const style=`
#fishBook .aquaDesk{padding:14px;margin-bottom:10px;border-radius:19px;background:linear-gradient(134deg,#e2f7eb,#c2eee8);color:#135160;font-size:14px;line-height:1.5}
#fishBook .aquaDesk .aquaTitle,#fishBook .aquaDesk .project{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#fishBook .aquaDesk .aquaTitle{font-size:17px;font-weight:850}
#fishBook .aquaDesk small{font-size:12px;font-weight:650}
#fishBook .aquaDesk details{margin:10px auto;padding:0 12px;border-radius:13px;background:#fffdf1}
#fishBook .aquaDesk summary{padding:10px 0;cursor:pointer;font-weight:800;color:#175b62}
#fishBook .aquaDesk .choices{display:grid;gap:7px;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));padding-bottom:10px}
#fishBook .aquaDesk button{padding:9px 12px;background:#116878;color:#fffceb;font-size:13px;line-height:1.35;min-height:40px}
#fishBook .aquaDesk .choices button{background:#f4e5bc;color:#664630}
#fishBook .aquaDesk button:disabled{background:#c1d7cc;color:#496764;box-shadow:none}
#fishBook .aquaDesk .project div{flex:1 1 230px}
#fishBook .aquaDesk .project strong{display:block}
#fishBook .aquaDesk .bill{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:5px;font-size:13px}
#fishBook .aquaDesk .bill .short{color:#9d4126;font-weight:800}
`
export function aquariumDesk(s:Settlement,offer:CatchRow[],exhibits:number,near:boolean,donate:(name:string)=>void,build:(level:number)=>void){
 const desk=document.createElement('div')
 desk.className='aquaDesk'
 const level=s.aquarium??0,plan=aquariumPlans[level]
 desk.innerHTML='<style>'+style+'</style><div class="aquaTitle">'+aquariumName(level)+'<small>물고기 '+exhibits+'종 기증</small></div>'+
  '<details><summary>물고기 넣기 · '+offer.length+'종 기증 가능</summary><div class="choices"></div></details>'
 const options=desk.querySelector<HTMLElement>('.choices')!
 desk.querySelector('details')!.open=near
 if(!offer.length)options.textContent='가방에 아직 기증하지 않은 물고기가 없어요. 다른 종류를 잡아 봐요!'
 for(const {f,entry} of offer){
  const button=document.createElement('button')
  button.innerHTML='<b>'+f.name+'</b> × '+entry!.count+'<br>1마리 기증'
  button.onclick=()=>donate(f.name)
  options.append(button)
 }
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
