import {islandNow} from '../../island-time.ts'
import {plotCenters} from '../../world/farming/fields.ts'
import {stage,produceName,type Settlement} from '../../world/land/settlement.ts'
import {commonFarmMotion,farmContact} from '../../world/farming/farm-motion.ts'
import {atWorkReach} from '../../world/forge/work-stance.ts'
import {worldNames} from '../online/island-storage.ts'
import type {Host} from './contracts.ts'
type Op='dig'|'plant'|'water'|'harvest'
type Plots=Settlement['plots']
export function fixedFarmPanel(ctx:Host,home:Settlement,studio:HTMLDialogElement,working:()=>boolean,
 begin:(action:string,crop:number|undefined)=>void,approach:(x:number,z:number,reach:number,arrive:()=>void)=>void,legacy:()=>void){
 const client=ctx.profile?.commonFarm?.fixedEnabled&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('fixedFarm')==='1'?ctx.profile.commonFarm.fixed:undefined
 let panel:HTMLDialogElement|undefined,timer=0,crop=0,busy=false,notice='',previous:Plots|undefined,motion=false
 const active=()=>{if(motion&&!working())motion=false;return !!panel?.open||motion}
 const now=()=>client?.snapshot()?.now??islandNow()
 function button(label:string,run:()=>void,disabled=false){
  const b=document.createElement('button');b.textContent=label;b.onclick=run;b.disabled=disabled;return b
 }
 async function refresh(preflight=false){
  if(!panel?.open||busy||document.hidden)return
  try{await client?.read();if(preflight)await client?.preflight();notice='네 명 공동 풍차밭'}
  catch{notice='공동 밭 또는 기존 밭 상태를 읽지 못했어요. 다시 확인해 주세요.'}
  if(panel?.open)render()
 }
 function display(base:Plots,dt:number):Plots{
  const plots=motion&&working()&&dt<farmContact?previous:client?.snapshot()?.plots
  return active()&&plots?[...plots,...base.slice(4)]:base
 }
 async function apply(op:Op,index:number,seed:number){
  if(!client||busy||working()||!ctx.onHome()||!ctx.freeVisible()||ctx.profile?.locked())return
  const [x,z]=plotCenters[index]!,actor=ctx.player(),before=client.snapshot()?.plots
  if(!before)return
  panel?.close()
  approach(x,z,1.34,()=>{
   if(busy||working()||actor!==ctx.player()||!ctx.onHome()||!atWorkReach(actor.position,{x,z},1.34))return
   busy=true;previous=structuredClone(before)
   void client.apply(op,index,seed).then(changed=>{
    const animation=commonFarmMotion(op,changed,before[index]?.crop)
    if(animation&&actor===ctx.player()&&ctx.onHome()&&atWorkReach(actor.position,{x,z},1.34)){motion=true;begin(animation.action,animation.crop)}
    notice=changed?'공동 작업 완료!':'밭이나 저장 상태가 바뀌었어요. 다시 확인해 주세요.'
   }).catch(()=>{notice='작업 결과를 확인해야 해요. 저장 상태를 확인해 주세요.'})
   .finally(()=>{
    busy=false
    if(ctx.onHome()&&!document.querySelector('dialog[open]'))show(false)
   })
  })
 }
 function render(){
  if(!panel)return
  const heading=document.createElement('h3');heading.textContent='네 명 공동 풍차밭 · 검수'
  const description=document.createElement('p');description.textContent='새 네 칸의 공동 밭입니다. 기존 소유자/손님 작물은 원래 밭에 남아 있으며 복구 메뉴에서 별도로 정산합니다.'
  const status=document.createElement('p');status.textContent=notice
  panel.replaceChildren(heading,description,status,button('닫기',()=>panel?.close(),busy),
   button('기존 풍차밭 물주기·수확하기',()=>{panel?.close();legacy()},busy||working()))
  const preflight=client?.status(),summary=document.createElement('section'),title=document.createElement('h4');title.textContent='기존 두 밭 정산 확인'
  summary.append(title)
  if(preflight){
   const groups=document.createElement('p');groups.textContent='소유자 그룹 남은 작물 '+preflight.remaining[0]+' / 손님 그룹 '+preflight.remaining[1]+' · '+(preflight.draining?'정산 전용':'기존 밭 변경 가능')
   summary.append(groups)
   for(const seat of preflight.seats){
    const p=document.createElement('p');p.textContent=(worldNames[seat.seat]??'좌석 '+seat.seat)+' · '+(!seat.saved?'저장 확인 필요':seat.unseeded?'기존 밭 먼저 동기화':seat.inconsistent?'영수증 확인 필요':seat.pending?'미반영 수확 '+seat.pending+'개':'저장 확인 완료')
    summary.append(p)
   }
   const ready=document.createElement('p');ready.textContent=preflight.drained?'기존 수확 및 영수증 정산 확인 완료':preflight.ready?'기존 작물을 계속 수확해 주세요.':'네 좌석의 기존 저장/영수증 확인이 필요합니다.'
   summary.append(ready)
  }else summary.append(document.createTextNode('기존 밭 상태 확인 중 또는 검수 미연결'))
  summary.append(button('기존 상태 다시 확인',()=>void refresh(true),busy||working()))
  panel.append(summary)
  const row=client?.snapshot()
  if(!row||busy||working()||!ctx.profile?.ready())return
  const choices=document.createElement('nav')
  for(let i=0;i<4;i++)choices.append(button((crop===i?'✓ ':'')+produceName(i)+' 씨앗 '+(home.seeds?.[i]??0),()=>{crop=i;render()}))
  panel.append(choices)
  row.plots.forEach((p,i)=>{
   const line=document.createElement('div'),label=document.createElement('span')
   const phase=stage(p,now());label.textContent=(i+1)+'번 · '+(p.crop<0?p.dug?'갈린 밭':'빈 밭':produceName(p.crop)+(phase===3?' 수확 가능':phase===0?' 물 필요':' 성장 중'))
   line.append(label)
   if(p.crop<0)line.append(button(p.dug?'심기':'갈기',()=>void apply(p.dug?'plant':'dig',i,crop),p.dug&&!home.seeds?.[crop]))
   else if(phase===0)line.append(button('물주기',()=>void apply('water',i,crop),!home.can))
   else if(phase===3)line.append(button('수확',()=>void apply('harvest',i,crop)))
   panel?.append(line)
  })
 }
 function show(preflight=true){
  if(!client||!ctx.onHome()||!ctx.freeVisible()||ctx.profile?.locked())return
  studio.close();panel??=document.createElement('dialog')
  if(!panel.isConnected){panel.id='fixed-farm-pilot';document.body.append(panel)}
  panel.onclose=()=>clearInterval(timer)
  if(!panel.open)panel.showModal()
  render();void refresh(preflight)
  clearInterval(timer);timer=window.setInterval(()=>void refresh(),1800)
 }
 return {active,display,now,entry:()=>client?button('네 명 공동 풍차밭 (검수)',()=>show()):document.createDocumentFragment()}
}
