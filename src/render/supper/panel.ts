import {decideSupper,supperEnding,supperQuest,type Supper} from '../../world/supper/quest.ts'
import {prologue,letters,homeScene} from '../../world/supper/homecoming.ts'
import type {Isle} from '../../world/supper/stories.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Festival,taleStore} from '../quests/tale-store.ts'
import type {landmarkJournal} from '../quests/landmark-journal.ts'
import {supperJournal} from './journal.ts'
import {supperCss} from './style.ts'
import {renderChart} from './chart.ts'

export function supperPanel(panel:HTMLDialogElement,active:()=>number,ctx:Festival,notes:ReturnType<typeof taleStore>,places:ReturnType<typeof landmarkJournal>){
 const journal=supperJournal(active),title=panel.querySelector('h2')!,original=title.textContent
 const root=document.createElement('div')
 const style=document.createElement('style')
 style.textContent=supperCss
 document.head.append(style)
 root.className='supper'
 root.setAttribute('aria-live','polite')
 panel.append(root)
 const state=():Supper=>({heard:notes.read().heard,visited:places.read(),choices:journal.read().choices})
 const ready=()=>supperEnding(state()).ready
 function reset(){
  panel.classList.remove('supper-open')
  title.textContent=original
  root.replaceChildren()
  panel.scrollTop=0
 }
 function add<K extends keyof HTMLElementTagNameMap>(tag:K,text='',parent:HTMLElement=root,css=''){
  const el=document.createElement(tag)
  el.textContent=text;el.className=css;parent.append(el)
  return el
 }
 function button(text:string,run:()=>void,parent:HTMLElement=root,css=''){
  const b=add('button',text,parent,css)
  b.type='button';b.onclick=run
  return b
 }
 function card(label:string,text:string,css='bond'){
  const row=add('section','',root,css)
  add('b',label,row);add('p',text,row)
  return row
 }
 function link(parent:HTMLElement,id:Region,key?:string){
  const q=id==='home'?undefined:supperQuest(id,state()),reply=q?.result?.reply
  if(reply&&reply.speaker.key===key){
   const row=add('article','',parent)
   add('b','그날 이후 · '+reply.speaker.who,row)
   add('p',reply.line,row)
  }
  button((q?'관계도 · '+q.title:'여덟 번째 밥그릇')+'  ›',()=>open(q?.id),parent,'supper-link')
 }
 function open(id?:Region|'chart',atTree=false){
  const saved=journal.read(),s=state(),end=supperEnding(s)
  const go=(page?:Region|'chart')=>open(page,atTree)
  panel.classList.add('supper-open')
  title.textContent=id==='chart'?'제0해역':'여덟 번째 밥그릇'
  root.replaceChildren()
  const trail=add('div','',root,'trail')
  button('‹ 수첩',reset,trail)
  if(id)button('관계도',()=>go(),trail)
  if(id!=='chart')button('제0해역',()=>go('chart'),trail)
  add('b',(id==='chart'?'섬 퀘스트 ':'차린 그릇 ')+end.count+' / 8',trail)
  function choose(zone:Region,options:string[]){
   const section=add('section')
   add('small','한 가지를 고르면 이 기기의 이야기에 남아요.',section)
   options.forEach((action,n)=>button(action,()=>{
    section.replaceChildren()
    add('b',action,section)
    button('이렇게 할게',()=>{
     const next=decideSupper(zone,n,state(),atTree&&ctx.where()==='home')
     if(next&&!ctx.profile?.locked()&&journal.save(saved,next))go(zone)
     else section.textContent='기록이나 위치가 달라졌어. 수첩을 다시 열어 줘.'
    },section,'primary')
    button('다시 고르기',()=>go(zone),section)
    section.scrollIntoView({block:'nearest'})
   },section,'supper-answer'))
  }
  if(id==='chart'){
   renderChart(root,s,go,choices=>{
    if(ctx.profile?.locked()||!journal.save(saved,choices))return false
    go('chart')
    return true
   })
  }else if(!id){
   const dishes=add('div','',root,'dishes')
   for(let i=0;i<8;i++)add('i','',dishes,i<end.count?'filled':'')
   add('p',prologue)
   if(end.scene||atTree&&end.ready)button('광장 나무 · 저녁 식탁 열기',()=>go('home'),root,'primary')
   else if(end.ready)add('small','꾸익섬 광장 나무로 돌아가 마지막 이야기를 읽어 줘.')
   else add('small','섬을 골라 주민 네 명과 명소를 찾아봐. 두 섬의 부탁을 마치면 답장이 와.')
   for(const {from} of letters){
    const left=supperQuest(from,s),row=add('div','',root,'route')
    for(const q of [left,supperQuest(left.partner,s)]){
     if(q!==left)add('b',left.letter?'✉':'↔',row)
     const b=button(q.name+(q.result?' ✓':q.options?' · 선택':''),()=>go(q.id),row,q.result?'done':q.options?'ready':'')
     b.dataset.supper=q.id
     add('span',q.title,b)
     add('span',q.result?(q.letter?'답장 읽기':'소식 읽기'):'주민 '+(4-q.missing.length)+'/4 · 명소 '+(q.evidence?'✓':'○'),b)
    }
   }
  }else if(id==='home'){
   add('h3','나무 그늘에 차린 저녁')
   if(end.scene||atTree&&end.ready){
    for(const line of homeScene)add('p',line)
    if(end.scene){
     card(end.scene.ending.action,end.scene.ending.text,'letter')
     const table=add('details')
     add('summary','식탁에 둘러앉은 여덟 섬의 친구들',table)
     for(const line of end.scene.table)add('p',line,table)
     add('p',end.scene.lastLine)
     button('제0해역으로  ›',()=>go('chart'),root,'primary')
    }else choose(id,end.options)
   }
  }else{
   const q=supperQuest(id,s)
   add('small',q.name+'  ·  '+q.next)
   add('h3',q.title)
   add('p',q.question)
   if(q.result){
    const row=card('✓ '+q.result.action,q.result.change,'letter')
    add('small',q.result.reply.speaker.who+'의 뒷이야기 · 다시 만나서 ‘섬 이야기’ 듣기',row)
   }
   if(q.letter)card('✉ '+q.letter.title,q.letter.text,'letter')
   for(const b of q.bonds){
    const row=card(b.names.join('  ↔  ')+ '  ·  '+b.relation,b.scene??'두 사람의 이야기를 들으면 열려요.')
    if(!b.scene)row.lastElementChild!.className='saved'
   }
   card(q.place,q.evidence??'명소 앞에서 이야기를 읽어 봐.')
   if(q.options)choose(id,q.options)
   if(q.incoming)card(q.source+'에서 온 소식',q.incoming,'letter')
   if(q.result)button(q.result.target+'에 전해진 소식  ›',()=>go(q.destination))
   button(q.partnerName+'의 사정  ›',()=>go(q.partner))
  }
  const failed=saved.temporary||places.temporary()||notes.temporary()
  add('p',failed?'저장에 문제가 있어. 일부 기록은 이번 접속 동안만 남아.':'명소와 선택은 이 기기에만 저장돼요.',root,failed?'saved warning':'saved')
  panel.scrollTop=0
 }
 return {link,open,ready,reset}
}
