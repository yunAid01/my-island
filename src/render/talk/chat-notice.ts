// Keep the count until the log is opened. A preview waits for a clear screen,
// so a message arriving in the bag isn't spent behind a modal.
export function chatNotice(button:()=>HTMLButtonElement|null,open:()=>void){
 const card=document.createElement('button')
 const author=document.createElement('strong'),line=document.createElement('span')
 card.id='chatNotice'
 card.hidden=true
 card.setAttribute('aria-live','polite')
 card.setAttribute('aria-atomic','true')
 card.setAttribute('aria-haspopup','dialog')
 card.append(author,line)
 card.onclick=open
 document.body.append(card)
 let timer=0,hovered=false,focused=false
 function arm(){
  if(card.hidden)return
  window.clearTimeout(timer)
  if(!hovered&&!focused)timer=window.setTimeout(clear,7000)
 }
 card.addEventListener('pointerenter',()=>{hovered=true;arm()})
 card.addEventListener('pointerleave',()=>{hovered=false;arm()})
 card.addEventListener('focus',()=>{focused=true;arm()})
 card.addEventListener('blur',()=>{focused=false;arm()})
 function clear(){
  window.clearTimeout(timer)
  card.hidden=true
  hovered=focused=false
  author.textContent=line.textContent=''
 }
 function place(){
  const b=button(),r=b?.getBoundingClientRect()
  if(!r||!r.width||!b||b.disabled||document.hidden||getComputedStyle(b).visibility!=='visible'||document.querySelector('dialog[open]')){
   card.hidden=true
   hovered=focused=false
   timer=window.setTimeout(place,400)
   return
  }
  const map=document.querySelector('#pocketMap [data-open]')?.getBoundingClientRect()
  const right=map?.width&&r.top<map.bottom?map.left:innerWidth
  const beside=b.id==='chatToggle'&&right-r.right>=168
  const w=Math.min(265,beside?right-r.right-24:innerWidth-24)
  card.style.width=w+'px'
  card.style.left=(beside?r.right+12:Math.max(12,Math.min(r.left,innerWidth-w-12)))+'px'
  card.style.top=Math.min(innerHeight-76,beside?r.top:r.bottom+10)+'px'
  card.hidden=false
  arm()
 }
 function show(name:string,text:string){
  clear()
  author.textContent=name
  line.textContent=text
  place()
 }
 function reflow(){
  if(card.hidden)return
  window.clearTimeout(timer)
  place()
 }
 window.addEventListener('resize',reflow)
 document.addEventListener('visibilitychange',reflow)
 document.addEventListener('toggle',e=>{if(e.target instanceof HTMLDialogElement)reflow()},true)
 return {show,clear}
}

export function chatLabel(b:HTMLButtonElement,count:number){
 b.textContent=count?'대화 ':b.id==='chatToggle'?'대화':'대화 · C'
 b.setAttribute('aria-label',count?'대화, 안 읽은 메시지 '+count+'개':b.textContent)
 if(!count)return
 const mark=document.createElement('span')
 mark.className='unreadCount'
 mark.textContent=String(count)
 b.append(mark)
}
