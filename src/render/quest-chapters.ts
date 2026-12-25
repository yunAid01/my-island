type Chapter={key:string,label:string,count?:number}
export function questChapters(ready:number,active:number,done:number,evaluation:boolean):Chapter[]{
 const chapters:Chapter[]=[{key:'ready',label:'보상',count:ready},{key:'active',label:'진행 중',count:active},{key:'done',label:'완료',count:done},...(evaluation?[{key:'life-evaluation',label:'섬과 이웃들'},{key:'life-journey',label:'생활기록'}]:[])]
 return chapters.filter(chapter=>chapter.count!==0)
}
export function chapterIndex(nav:HTMLElement,sheets:HTMLElement){
 nav.onclick=e=>{
  const at=(e.target as HTMLElement).closest('button')?.dataset.part
  if(!at)return
  const target=Array.from(sheets.children).find(child=>child.classList.contains(at)) as HTMLElement|undefined
  if(!target)return
  if(target instanceof HTMLDetailsElement)target.open=true
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 }
 return (chapters:readonly Chapter[])=>{
  const key=JSON.stringify(chapters);if(nav.dataset.key===key)return
  nav.dataset.key=key;nav.hidden=!chapters.length;nav.replaceChildren()
  for(const {key,label,count} of chapters){const button=document.createElement('button');button.type='button';button.dataset.part=key;button.textContent=label+(count?' · '+count:'');nav.append(button)}
 }
}
export const chapterStyle=`#questPages .questIndex{display:flex;gap:7px;padding:6px 18px 4px;overflow-x:auto;scrollbar-width:thin;flex:none}
#questPages .questIndex[hidden]{display:none}
#questPages#questPages .questIndex button{min-height:44px;padding:6px 14px;border-radius:13px;background:#f3ead0;color:#6d5138;box-shadow:0 2px 0 #dcc69a;white-space:nowrap}
#questPages#questPages :is(.cover button,.nextStop button){min-height:44px}
#questPages .sheets>section>h3{scroll-margin-top:8px}
#questPages .sheets>.life-evaluation>h3{display:block;transform:none;clip-path:none;color:#5d4532;background:#f3ead0;border-radius:26px;padding:12px 16px}
#questPages .first svg{width:64px}
`
