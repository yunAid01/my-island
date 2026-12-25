import {freeSpot,findFree,canTill,freeExpansionPlan,type Point} from '../../world/farming/free-farm.ts'
import {stage,produceName,type Settlement} from '../../world/settlement.ts'
import type {FreeFieldCommand} from '../../world/farming/shared-free-field.ts'
import {atWorkReach} from '../../world/work-stance.ts'
import {commonFarmObstacle} from '../../world/farming/common-farm-obstacle.ts'
import {farmContact,commonFarmMotion} from '../../world/farming/farm-motion.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import type {Host} from './contracts.ts'

export function commonFarmPanel(ctx:Host,home:Settlement,studio:HTMLDialogElement,working:()=>boolean,begin:(action:string,crop:number|undefined)=>void){
 const client=ctx.profile?.commonFarm
 let panel:HTMLDialogElement|undefined,timer=0,target:Point|undefined,crop=0,status='',busy=false
 let region=ctx.region(),seed=ctx.variant(),previous:FreePlot[]|undefined,commonMotion=false
 const active=()=>{if(commonMotion&&!working())commonMotion=false;return !!panel?.open||commonMotion}
 const view=()=>client?.snapshot()
 const now=()=>view()?.now??Date.now()
 function button(label:string,run:()=>void,disabled=false){
  const b=document.createElement('button');b.textContent=label;b.onclick=run;b.disabled=disabled;return b
 }
 function permitted(p:Point){return Math.hypot(p.x-ctx.player().position.x,p.z-ctx.player().position.z)<=3.5}
 function obstacle(x:number,z:number){return commonFarmObstacle([home],region,seed)(x,z)||ctx.freeBlocked(x,z)||ctx.people().some(p=>p!==ctx.player().position&&Math.hypot(x-p.x,z-p.z)<.8)}
 async function refresh(){
  if(!panel?.open||busy||document.hidden)return
  try{await client?.read();if(!status)status='공동 밭 연결됨'}
  catch{status='공동 밭을 불러오지 못했어요.'}
  if(panel?.open)render()
 }
 async function act(op:FreeFieldCommand['op']){
  if(!target||!client||busy||working()||!active()||!ctx.freeVisible()||region!==ctx.region()||seed!==ctx.variant()||!permitted(target))return
  const draft={...home,freePlots:view()?.plots??[]}
  if(op==='dig'&&!canTill(draft,region,seed,target,obstacle)||op==='expand'&&!freeExpansionPlan(draft,region,seed,target,'east',obstacle))return
  if(!atWorkReach(ctx.player().position,target,1.34)){status='밭 가까이 이동한 뒤 다시 열어 주세요.';render();return}
  ctx.reset();ctx.player().rotation.y=Math.atan2(target.x-ctx.player().position.x,target.z-ctx.player().position.z)
  previous=structuredClone(view()?.plots??[]);const picked=findFree(draft,region,seed,target)?.crop,actor=ctx.player(),spot=target
  busy=true;render()
  try{
   const changed=await client.apply({op,region,seed,spot,crop,dir:'east'}),motion=commonFarmMotion(op,changed,picked)
   if(motion&&actor===ctx.player()&&region===ctx.region()&&seed===ctx.variant()&&atWorkReach(actor.position,spot,1.34)){
    commonMotion=true;begin(motion.action,motion.crop)
   }
   status=changed?'작업 완료!':'밭 상태 또는 저장이 바뀌었어요. 다시 확인해 주세요.'
  }
  catch{status='작업 결과를 확인해야 해요. 저장 상태를 확인해 주세요.'}
  finally{busy=false;void refresh()}
 }
 function render(){
  if(!panel)return
  const heading=document.createElement('h3');heading.textContent='공동 밭 · 검수 실험'
  const note=document.createElement('p');note.textContent=status+' 기존 개인 밭은 그대로 보존됩니다. 이 창을 닫으면 개인 밭으로 돌아갑니다.'
  const actions=document.createElement('div'),row=view()
  panel.replaceChildren(heading,button('개인 밭으로 돌아가기',()=>panel?.close(),busy),note,actions)
  if(!target||!row||busy||working()||!ctx.profile?.ready()||ctx.profile.locked())return
  const draft={...home,freePlots:row.plots},p=findFree(draft,region,seed,target)
  const label=document.createElement('p');label.textContent='선택한 칸 ('+target.x+', '+target.z+')'
  actions.append(label)
  if(!p){actions.append(button('공동 밭 갈기',()=>void act('dig'),!canTill(draft,region,seed,target,obstacle)));return}
  if(p.crop<0){
   for(let i=0;i<4;i++)actions.append(button((i===crop?'✓ ':'')+produceName(i)+' '+(home.seeds?.[i]??0),()=>{crop=i;render()}))
   actions.append(button('씨앗 심기',()=>void act('plant'),!home.seeds?.[crop]),button('잔디 복원',()=>void act('restore')))
  }else{
   const phase=stage(p,now())
   actions.append(button(produceName(p.crop)+' 물주기',()=>void act('water'),phase!==0||!home.can),
    button('수확',()=>void act('harvest'),phase!==3))
  }
  actions.append(button('동쪽 확장',()=>void act('expand'),!freeExpansionPlan(draft,region,seed,target,'east',obstacle)))
 }
 function open(){
  if(!client||working()||!ctx.freeVisible()||ctx.profile?.locked())return
  const player=ctx.player();region=ctx.region();seed=ctx.variant()
  target=freeSpot(player.position.x+1.5*Math.sin(player.rotation.y),player.position.z+1.5*Math.cos(player.rotation.y))
  if(!permitted(target))return
  studio.close();panel??=document.createElement('dialog')
  if(!panel.isConnected){panel.id='common-farm-pilot';document.body.append(panel)}
  panel.oncancel=e=>{if(busy)e.preventDefault()};panel.onclose=()=>{clearInterval(timer);target=undefined}
  commonMotion=false;previous=undefined;status='공동 밭 불러오는 중…';panel.showModal();render();void refresh()
  clearInterval(timer);timer=window.setInterval(()=>void refresh(),1800)
 }
 return {active,view,plots:(dt:number)=>commonMotion&&working()&&dt<farmContact?previous:view()?.plots,now,entry:()=>client?button('공동 밭 (검수)',open):document.createDocumentFragment()}
}
