import {chartPage,playChart} from '../../world/supper/chart.ts'
import type {Choices,Supper} from '../../world/supper/quest.ts'
import type {Region} from '../../world/land/terrain.ts'

export function renderChart(root:HTMLElement,s:Supper,visit:(id?:Region)=>void,save:(c:Choices)=>boolean){
 const page=chartPage(s),{scene,ending}=page
 function add<K extends keyof HTMLElementTagNameMap>(tag:K,text:string,css='',parent:HTMLElement=root){
  const el=document.createElement(tag)
  el.textContent=text;el.className=css;parent.append(el)
  return el
 }
 const banner=add('section','','sea-chart'+(page.boss&&scene?' king':''))
 add('strong',scene||ending?page.label:'항해 목표', '',banner)
 add('h3',page.title??'내일의 항해사','',banner)
 const ticks=add('div','','ticks',banner)
 for(let i=1;i<=8;i++)add('i','',page.step>i?'lit':'',ticks)
 if(page.previous)add('p',page.previous,'last-sea')
 if(ending){
  add('p',ending.memory)
  add('p',ending.dawn)
  add('b','수첩 칭호 획득 · '+ending.rank,'honour')
  add('p',ending.stinger,'last-sea')
 }else if(!scene){
  add('b',page.label,'honour')
  add('p',page.mission)
  if(page.task)add('small',page.task)
  const b=add('button',page.local?'섬 퀘스트 · '+page.local+'  ›':'여덟 번째 밥그릇 · 관계도  ›','primary')
  b.onclick=()=>visit(page.island==='home'?undefined:page.island)
 }else{
  add('p',scene.setting)
  const voice=add('section','','letter')
  add('b',scene.who,'',voice)
  add('p','“'+scene.line+'”','',voice)
  if(page.hint){
   const clue=add('details','')
   add('summary','명소에서 찾은 단서 보기','',clue)
   add('p',page.hint,'',clue)
  }
  const feedback=add('small','','warning')
  feedback.setAttribute('role','status')
  scene.actions.forEach((label,n)=>{
   const action=add('button',label,'chart-action')
   action.onclick=()=>{
    const result=playChart(s,page.step,n)
    if(result?.choices&&save(result.choices))return
    feedback.textContent=result?.miss??'기록이 바뀌었어. 수첩을 다시 열어 줘.'
    feedback.scrollIntoView({block:'nearest'})
   }
  })
 }
 if(page.history.length){
  const archive=add('details','')
  add('summary','지난 항해 다시 읽기 · '+page.history.length,'',archive)
  for(const beat of page.history){
   const cut=add('section','','bond',archive)
   add('b',beat.title,'',cut)
   add('p',beat.setting,'',cut)
   add('p',beat.who+'  “'+beat.line+'”','',cut)
   add('small','✓ '+beat.actions[beat.answer],'',cut)
   add('p',beat.after,'',cut)
  }
 }
}
