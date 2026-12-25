import {chart,change,headlines,listings,minute,mostAffordable,portfolio,price,quote,trade} from '../world/stock-market.ts'
import {shareLimit} from '../world/new-town-save.js'
import type {Settlement} from '../world/settlement.ts'
import {coin} from './tool-menu.ts'

const hour=60*minute
const spans=[['하루',24*hour],['일주일',7*24*hour],['한 달',30*24*hour]] as const
const sorts=['전체','오른 순','내린 순','내 주식'] as const
const num=(n:number)=>n.toLocaleString('ko-KR')
const signed=(n:number)=>(n>0?'▲ ':n<0?'▼ ':'')+num(Math.abs(n))
const rate=(d:number)=>(d>.0005?'▲ ':d<-.0005?'▼ ':'')+(Math.abs(d)>.0005?Math.abs(d*100).toFixed(1)+'%':'그대로')
const tone=(d:number)=>d>.0005?'up':d<-.0005?'down':'flat'
const clock=(t:number,long:boolean)=>{const d=new Date(t+9*hour),h=d.getUTCHours();return (long?(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 ':'')+(h<12?'오전 ':'오후 ')+(h%12||12)+'시'+(long?'':' '+String(d.getUTCMinutes()).padStart(2,'0')+'분')}
const ago=(ms:number)=>ms<hour?Math.max(1,Math.floor(ms/minute))+'분 전':Math.floor(ms/hour)+'시간 전'

const style=`
#exchangeMenu#exchangeMenu{width:min(94vw,880px);max-width:94vw;height:min(92dvh,630px);max-height:92dvh;box-sizing:border-box;padding:16px 18px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#exchangeMenu[open]{display:flex;flex-direction:column;gap:11px}
#exchangeMenu::backdrop{background:#24403a66}
#exchangeMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#exchangeMenu button:focus-visible{outline:3px solid #23786b;outline-offset:1px}
#exchangeMenu .front{display:flex;align-items:center;gap:8px;flex:none}
#exchangeMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#1c6a58;font-size:19px;letter-spacing:-.05em;white-space:nowrap}
#exchangeMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#exchangeMenu .purse::before{content:"";width:22px;height:22px;background:${coin} center/contain no-repeat}
#exchangeMenu .front button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px}
#exchangeMenu .floor{flex:1;min-height:0;display:grid;grid-template-columns:minmax(238px,36%) 1fr;gap:15px}
#exchangeMenu .market{display:flex;flex-direction:column;min-height:0;gap:8px}
#exchangeMenu .market .row button{min-height:34px;font-size:12.5px;padding:3px 2px}
#exchangeMenu .none{margin:0;padding:26px 6px;text-align:center;font-size:13.5px;font-weight:700;color:#8a6f55}
#exchangeMenu .board{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:6px;padding:2px 5px 5px 2px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#exchangeMenu .board button{display:grid;grid-template-columns:auto 1fr auto;align-items:center;column-gap:9px;flex:none;min-height:48px;padding:5px 11px;border-radius:14px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e1bd,0 2px 0 #dfcba0;text-align:left;font-size:14.5px;letter-spacing:-.04em}
#exchangeMenu .board i{width:13px;height:13px;border-radius:50%;background:var(--dye);grid-row:span 2}
#exchangeMenu .board b{font-variant-numeric:tabular-nums;font-size:15px;text-align:right}
#exchangeMenu .board small{font-size:12px;font-weight:700;color:#8a6f55}
#exchangeMenu .board small:last-child{text-align:right}
#exchangeMenu .board button>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#exchangeMenu .board button[hidden]{display:none}
#exchangeMenu .board button:hover{background:#fff4d6}
#exchangeMenu .board button[aria-pressed=true]{background:#ffecc0;box-shadow:inset 0 0 0 3px #1f7d69,0 2px 0 #125445}
#exchangeMenu#exchangeMenu .up{color:#b93a2a}#exchangeMenu#exchangeMenu .down{color:#2c65ad}#exchangeMenu#exchangeMenu .flat{color:#8a6f55}
#exchangeMenu .desk{display:flex;flex-direction:column;min-height:0;min-width:0;gap:8px;overflow-y:auto;scrollbar-width:thin}
#exchangeMenu .head{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;flex:none}
#exchangeMenu .head strong{font-size:18px;letter-spacing:-.05em}
#exchangeMenu .head b{font-size:21px;font-variant-numeric:tabular-nums}
#exchangeMenu .head span{font-size:13.5px;font-weight:800}
#exchangeMenu .head p{flex-basis:100%;margin:0;font-size:12.5px;font-weight:700;color:#8a6f55}
#exchangeMenu .graph{position:relative;flex:1;min-height:104px;border-radius:16px;background:#fffdf6;box-shadow:inset 0 0 0 2px #f0e1bd;overflow:hidden}
#exchangeMenu .graph canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y}
#exchangeMenu .graph output{position:absolute;top:0;left:0;padding:4px 9px;border-radius:9px;background:#4b3a30;color:#fffaea;font-size:12px;font-weight:800;pointer-events:none;white-space:nowrap}
#exchangeMenu .graph output[hidden]{display:none}
#exchangeMenu .row{display:flex;gap:6px;flex:none}
#exchangeMenu .row button{flex:1;min-height:36px;padding:4px 6px;border-radius:12px;background:#f3ead0;color:#7a5f49;box-shadow:0 2px 0 #dfcda3;font-size:13px;white-space:nowrap}
#exchangeMenu .row button[aria-pressed=true]{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#exchangeMenu .news{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px;flex:none}
#exchangeMenu .news li{display:flex;gap:7px;align-items:baseline;font-size:12.8px;font-weight:700;line-height:1.35}
#exchangeMenu .news small{flex:none;color:#a08463;font-size:11.5px}
#exchangeMenu .order{flex:none;display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;padding:10px 12px;border-radius:16px;background:#fbeecb}
#exchangeMenu .order p{margin:0;font-size:13px;font-weight:700;line-height:1.4}
#exchangeMenu .order p[role=status]{grid-column:1/-1;min-height:18px;color:#1c6a58;font-weight:800}
#exchangeMenu .count{display:flex;align-items:center;gap:5px}
#exchangeMenu .count button{min-width:36px;min-height:36px;padding:0 9px;border-radius:11px;background:#fffaea;box-shadow:0 2px 0 #dfcba0;font-size:14px}
#exchangeMenu .count b{min-width:34px;text-align:center;font-size:17px;font-variant-numeric:tabular-nums}
#exchangeMenu .deal{grid-column:1/-1;display:flex;gap:8px}
#exchangeMenu .deal button{flex:1;min-height:45px;border-radius:13px;font-size:15px;color:#fffbe8}
#exchangeMenu [data-buy]{background:#c2503d;box-shadow:0 3px 0 #8a3022}
#exchangeMenu [data-sell]{background:#3a6fb0;box-shadow:0 3px 0 #254c7d}
#exchangeMenu .deal button:disabled{background:#cdbd9b;color:#5f4c37;box-shadow:0 2px 0 #b6a27b;cursor:default}
@media(max-width:620px){
 #exchangeMenu#exchangeMenu{height:94dvh;max-height:94dvh;padding:12px 11px;gap:8px}
 #exchangeMenu h2{font-size:17px}
 #exchangeMenu .floor{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:9px}
 #exchangeMenu .market{gap:6px}
 #exchangeMenu .board{display:grid;grid-template-columns:1fr 1fr;align-content:start;height:23dvh;flex:none;padding:2px 3px 4px 2px;gap:5px}
 #exchangeMenu .none{grid-column:1/-1}
 #exchangeMenu .board button{grid-template-columns:auto 1fr auto;min-height:42px;padding:3px 8px;column-gap:6px;font-size:12.8px}
 #exchangeMenu .board i{width:10px;height:10px}
 #exchangeMenu .board b{font-size:13.5px}#exchangeMenu .board small{font-size:11px}
 #exchangeMenu .order{padding:9px 10px}
}
@media(max-height:460px) and (min-width:621px){
 #exchangeMenu#exchangeMenu{padding:9px 13px;gap:6px}
 #exchangeMenu .board button{min-height:40px}
 #exchangeMenu .graph{flex:none;height:104px}
}
`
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
  status.textContent=message??(locked?'저장 상태를 확인해 줘.':count>most&&count>held?(held>=shareLimit?'한 종목은 '+shareLimit+'주까지 가질 수 있어.':'마일이 조금 부족해.'):'사고팔 때 수수료 1%가 붙어.')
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
