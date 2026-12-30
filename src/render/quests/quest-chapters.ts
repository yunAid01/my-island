type Chapter={key:string,label:string,count?:number}
export function questChapters(ready:number,active:number,done:number,evaluation:boolean):Chapter[]{
 const chapters:Chapter[]=[{key:'ready',label:'보상',count:ready},{key:'active',label:'진행 중',count:active},{key:'done',label:'완료',count:done},...(evaluation?[{key:'life-evaluation',label:'섬과 이웃들'},{key:'life-journey',label:'생활기록'}]:[])]
 return chapters.filter(chapter=>chapter.count!==0)
}
export function chapterIndex(nav:HTMLElement,sheets:HTMLElement){
 let selected=''
 function select(at:string,focus=false){
  const rows=Array.from(sheets.children) as HTMLElement[]
  const target=rows.find(child=>child.classList.contains(at))
  if(!target)return
  selected=at
  for(const row of rows)row.hidden=row!==target
  for(const button of Array.from(nav.children) as HTMLElement[])button.setAttribute?.('aria-current',String(button.dataset.part===at))
  sheets.scrollTop=0
  if(!focus)return
  if(target instanceof HTMLDetailsElement)target.open=true
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 }
 nav.onclick=e=>{
  const at=(e.target as HTMLElement).closest('button')?.dataset.part
  if(at)select(at,true)
 }
 return (chapters:readonly Chapter[])=>{
  const key=JSON.stringify(chapters)
  if(nav.dataset.key!==key){
   nav.dataset.key=key;nav.hidden=!chapters.length;nav.replaceChildren()
   for(const {key,label,count} of chapters){const button=document.createElement('button');button.type='button';button.dataset.part=key;button.textContent=label+(count?' · '+count:'');nav.append(button)}
  }
  select(chapters.find(c=>c.key===selected)?.key??chapters[0]?.key??'')
 }
}
export const chapterStyle=`#questPages .questIndex{display:flex;justify-content:space-evenly;gap:4px;flex-wrap:wrap;padding:2px 6px;border-bottom:2px dotted #e7daba;flex:none}
#questPages .questIndex[hidden]{display:none}
#questPages#questPages .questIndex button{flex:auto;min-height:44px;padding:4px 6px;background:none;color:#715740;box-shadow:none;white-space:nowrap}
#questPages#questPages .questIndex button[aria-current=true]{background:var(--inkLine);color:#125e52}
#questPages .sheets>[hidden]{display:none}
`
