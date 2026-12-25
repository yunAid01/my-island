import {chart,change,headlines,listings,minute,mostAffordable,portfolio,price,quote,trade} from '../world/stock-market.ts'
import {shareLimit} from '../world/new-town-save.js'
import type {Settlement} from '../world/settlement.ts'
import {style} from './exchange-style.ts'

const hour=60*minute
const spans=[['하루',24*hour],['일주일',7*24*hour],['한 달',30*24*hour]] as const
const sorts=['전체','오른 순','내린 순','내 주식'] as const
const num=(n:number)=>n.toLocaleString('ko-KR')
const signed=(n:number)=>(n>0?'▲ ':n<0?'▼ ':'')+num(Math.abs(n))
const rate=(d:number)=>(d>.0005?'▲ ':d<-.0005?'▼ ':'')+(Math.abs(d)>.0005?Math.abs(d*100).toFixed(1)+'%':'그대로')
const tone=(d:number)=>d>.0005?'up':d<-.0005?'down':'flat'
const clock=(t:number,long:boolean)=>{const d=new Date(t+9*hour),h=d.getUTCHours();return (long?(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 ':'')+(h<12?'오전 ':'오후 ')+(h%12||12)+'시'+(long?'':' '+String(d.getUTCMinutes()).padStart(2,'0')+'분')}
const ago=(ms:number)=>ms<hour?Math.max(1,Math.floor(ms/minute))+'분 전':Math.floor(ms/hour)+'시간 전'

type Context={state:()=>Settlement,save:()=>unknown,locked:()=>boolean,notice:(s:string)=>void,now:()=>number}
export function exchangeMenu(ctx:Context){
 const panel=document.createElement('dialog')
 panel.id='exchangeMenu';panel.setAttribute('aria-labelledby','exchangeTitle')
 panel.innerHTML=`<style>${style}</style>
 <div class="front"><h2 id="exchangeTitle">꾸익 거래소</h2><span class="purse"></span><button data-close>닫기</button></div>
 <div class="floor"><div class="market"><div class="row" role="group" aria-label="보는 순서">${sorts.map((name,i)=>`<button data-sort="${i}">${name}</button>`).join('')}</div><div class="board" role="group" aria-label="종목">${listings.map((s,i)=>`<button data-stock="${i}" style="--dye:${s.color}"><i></i><span>${s.name}</span><b></b><small></small><small></small></button>`).join('')}<p class="none" hidden>아직 가진 주식이 없어.<br>마음에 드는 회사를 골라 봐!</p></div></div>
 <div class="desk"><div class="head"><strong></strong><b></b><span></span><p></p></div>
 <div class="graph"><canvas role="img"></canvas><output hidden></output></div>
 <div class="row" role="group" aria-label="기간">${spans.map(([name],i)=>`<button data-span="${i}">${name}</button>`).join('')}</div>
 <ul class="news" aria-label="섬 소식"></ul>
 <div class="order"><p class="held"></p><div class="count"><button data-step="-1" aria-label="한 주 줄이기">−</button><b></b><button data-step="1" aria-label="한 주 늘리기">＋</button><button data-most>최대</button></div>
 <p role="status"></p><div class="deal"><button data-buy></button><button data-sell></button></div></div></div></div>`
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!
 const canvas=get<HTMLCanvasElement>('canvas'),tip=get('.graph output'),status=get('[role=status]'),news=get('.news')
 const buy=get<HTMLButtonElement>('[data-buy]'),sell=get<HTMLButtonElement>('[data-sell]')
 let sort=0,stock=0,span=0,count=1,timer=0,hover=-1,line:ReturnType<typeof chart>=[],stamp='',laid=''
 const rows=[...panel.querySelectorAll<HTMLButtonElement>('[data-stock]')]
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,devicePixelRatio||1)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  const g=canvas.getContext('2d')!,values=line.map(p=>p.price),lo=Math.min(...values),hi=Math.max(...values),pad=Math.max(1,(hi-lo)*.14)
  g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h)
  const left=12,right=50,top=16,bottom=22,x=(i:number)=>left+(w-left-right)*i/(line.length-1),y=(v:number)=>h-bottom-(h-top-bottom)*(v-lo+pad)/(hi-lo+pad*2)
  g.font='700 11.5px sans-serif';g.fillStyle='#8a6f55';g.strokeStyle='#efe2c2';g.lineWidth=1;g.textBaseline='middle'
  for(const v of hi>lo?[hi,Math.round((hi+lo)/2),lo]:[hi]){g.beginPath();g.moveTo(left,y(v));g.lineTo(w-right,y(v));g.stroke();g.fillText(num(v),w-right+8,y(v))}
  g.textBaseline='alphabetic';g.fillText(clock(line[0]!.time,span>0),left,h-7);g.textAlign='right';g.fillText('지금',w-right,h-7);g.textAlign='left'
  g.beginPath();line.forEach((p,i)=>i?g.lineTo(x(i),y(p.price)):g.moveTo(x(i),y(p.price)))
  g.strokeStyle='#1f7d69';g.lineWidth=2;g.lineJoin='round';g.stroke()
  g.lineTo(x(line.length-1),h-bottom);g.lineTo(x(0),h-bottom);g.closePath();g.fillStyle='#1f7d6916';g.fill()
  const at=hover<0?line.length-1:hover,p=line[at]!
  if(hover>=0){g.strokeStyle='#b79d73';g.lineWidth=1;g.beginPath();g.moveTo(x(at),top-6);g.lineTo(x(at),h-bottom);g.stroke()}
  g.beginPath();g.arc(x(at),y(p.price),5,0,7);g.fillStyle='#1f7d69';g.fill();g.lineWidth=2;g.strokeStyle='#fffdf6';g.stroke()
  tip.hidden=hover<0
  if(hover>=0){tip.textContent=clock(p.time,span>0)+' · '+num(p.price)+'마일';tip.style.transform='translate('+Math.max(6,Math.min(w-tip.offsetWidth-6,x(at)-tip.offsetWidth/2))+'px,6px)'}
 }
 function paint(message?:string){
  const now=ctx.now(),s=ctx.state(),each=price(stock,now),d=change(stock,now),held=s.shares?.held[stock]??0,spent=s.shares?.spent[stock]??0,info=listings[stock]!
  const next=stock+'/'+span+'/'+Math.floor(now/minute)
  if(next!==stamp){
   stamp=next;line=chart(stock,now,spans[span]![1])
   news.replaceChildren(...headlines(now,3).map(n=>{const li=document.createElement('li'),when=document.createElement('small');when.textContent=ago(now-n.time);li.append(when,n.text);return li}))
  }
  get('.purse').textContent=num(s.miles)
  for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-stock]')){
   const i=Number(b.dataset.stock),move=change(i,now),[mine,rise]=b.querySelectorAll('small'),n=s.shares?.held[i]??0
   b.setAttribute('aria-pressed',String(i===stock));b.querySelector('b')!.textContent=num(price(i,now))
   mine!.textContent=n?n+'주 보유':'없음';rise!.textContent=rate(move);rise!.className=tone(move)
  }
  for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-span]'))b.setAttribute('aria-pressed',String(Number(b.dataset.span)===span))
  const list=get('.board'),moves=listings.map((_,i)=>change(i,now)),ids=listings.map((_,i)=>i)
  if(sort===1||sort===2)ids.sort((a,b)=>(sort===1?-1:1)*(moves[a]!-moves[b]!)||a-b)
  const order=ids.join()+sort
  if(order!==laid){laid=order;const none=get('.none');for(const i of ids)list.insertBefore(rows[i]!,none)}
  let any=false;for(const i of ids){const hide=sort===3&&!(s.shares?.held[i]);rows[i]!.hidden=hide;any||=!hide}
  get('.none').hidden=any
  for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-sort]'))b.setAttribute('aria-pressed',String(Number(b.dataset.sort)===sort))
  const head=get('.head');head.querySelector('strong')!.textContent=info.name;head.querySelector('b')!.textContent=num(each)+'마일'
  const move=head.querySelector('span')!;move.textContent='오늘 '+rate(d);move.className=tone(d);head.querySelector('p')!.textContent=info.line
  canvas.setAttribute('aria-label',info.name+' '+spans[span]![0]+' 시세, 가장 낮을 때 '+num(Math.min(...line.map(p=>p.price)))+', 가장 높을 때 '+num(Math.max(...line.map(p=>p.price)))+', 지금 '+num(each)+'마일')
  const most=mostAffordable(s,stock,now),q=quote(s,stock,count,now),all=portfolio(s,now),mine=each*held-spent,box=get('.held')
  const own=document.createElement('span');own.className=tone(held?mine:0);own.textContent=held?' '+signed(mine):''
  const sum=document.createElement('span');sum.className=tone(all.gain);sum.textContent=all.worth?' '+signed(all.gain):''
  own.style.whiteSpace=sum.style.whiteSpace='nowrap'
  box.replaceChildren(held?held+'주 · 평균 '+num(Math.round(spent/held)):'아직 가진 주식이 없어.',own,document.createElement('br'),'전부 '+num(all.worth)+'마일',sum)
  get('.count b').textContent=num(count)
  buy.textContent='사기 · '+num(q.cost);sell.textContent='팔기 · '+num(q.back)
  const locked=ctx.locked()
  buy.disabled=locked||count>most;sell.disabled=locked||count>held
  status.textContent=message??(locked?'저장 상태를 확인해 줘.':count>most&&count>held?(held>=shareLimit?'한 종목은 '+shareLimit+'주까지 가질 수 있어.':'마일이 조금 부족해.'):'게임 속 마일 전용 · 실제 현금 거래 없음. 수수료 1%.')
  draw()
 }
 const deal=(n:number)=>{
  if(ctx.locked()||!panel.open)return
  const now=ctx.now(),result=trade(ctx.state(),stock,n,now)
  if(result)return paint({limit:'한 종목은 '+shareLimit+'주까지 가질 수 있어.',miles:'마일이 부족해.',shares:'가진 주식보다 많아.',bad:'지금은 거래할 수 없어.'}[result])
  ctx.save();paint(listings[stock]!.name+' '+Math.abs(n)+'주를 '+(n>0?'샀어!':'팔았어!'))
 }
 for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-stock]'))b.onclick=()=>{stock=Number(b.dataset.stock);count=1;hover=-1;paint()}
 for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-sort]'))b.onclick=()=>{sort=Number(b.dataset.sort);paint();get('.board').scrollTop=0}
 for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-span]'))b.onclick=()=>{span=Number(b.dataset.span);hover=-1;paint()}
 for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-step]'))b.onclick=()=>{count=Math.max(1,Math.min(shareLimit,count+Number(b.dataset.step)));paint()}
 get<HTMLButtonElement>('[data-most]').onclick=()=>{const s=ctx.state();count=Math.max(1,mostAffordable(s,stock,ctx.now())||(s.shares?.held[stock]??1));paint()}
 buy.onclick=()=>deal(count);sell.onclick=()=>deal(-count)
 get<HTMLButtonElement>('[data-close]').onclick=()=>panel.close()
 const point=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect();hover=Math.max(0,Math.min(line.length-1,Math.round((e.clientX-r.left-12)/(r.width-62)*(line.length-1))));draw()}
 canvas.onpointermove=point;canvas.onpointerdown=point;canvas.onpointerleave=()=>{hover=-1;draw()}
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()}
 panel.onclose=()=>clearInterval(timer)
 return {
  show(message?:string){
   if(panel.open)return
   panel.showModal();count=1;hover=-1;stamp='';paint(message)
   let last=Math.floor(ctx.now()/minute)
   timer=window.setInterval(()=>{const at=Math.floor(ctx.now()/minute);if(at!==last){last=at;paint()}},1000)
   get<HTMLButtonElement>('[data-stock="'+stock+'"]').focus()
  },
  open:()=>panel.open
 }
}
