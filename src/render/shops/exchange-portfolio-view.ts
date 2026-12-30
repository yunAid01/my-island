import type {holdingMetrics,portfolioMetrics} from '../../world/shops/stock-market.ts'

type Holding=ReturnType<typeof holdingMetrics>
type Portfolio=ReturnType<typeof portfolioMetrics>
type Metric=[label:string,value:string,tone?:string]
const number=new Intl.NumberFormat('ko-KR',{maximumFractionDigits:2})
const miles=(n:number)=>number.format(n)+'마일'
const amount=(n:number)=>(n>0?'+':n<0?'−':'')+miles(Math.abs(n))
const percent=(n:number|null)=>n===null?'—':(n>0?'+':n<0?'−':'')+(Math.abs(n)*100).toFixed(1)+'%'
const tone=(n:number)=>n>0?'up':n<0?'down':'flat'
const average=(h:Holding)=>h.average===null?'—':miles(h.average)
const gain=(m:Holding|Portfolio)=>[amount(m.gain),percent(m.rate)].join(' / ')

function metrics(host:HTMLElement,items:Metric[]){
 const list=host.querySelector('dl')!
 list.replaceChildren(...items.map(([label,value,color])=>{
  const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=label;dd.textContent=value
  if(color)dd.className=color
  row.append(dt,dd);return row
 }))
}
export const portfolioMarkup='<section class="portfolio-total" aria-label="내 주식 전체"><h3>내 주식 전체</h3><p class="portfolio-count"></p><dl></dl></section>'
export const holdingMarkup='<section class="holding-detail" aria-label="선택 종목 보유 현황"><h3>내 보유 현황</h3><dl></dl><p class="basis-note">평가손익은 아직 팔지 않은 주식의 수익·손실이에요. 판매 수수료는 미반영됩니다.</p></section>'

export function paintPortfolio(host:HTMLElement,m:Portfolio){
 host.querySelector('.portfolio-count')!.textContent=m.holdings.length+'종목 · '+number.format(m.shares)+'주'
 metrics(host,[['총 취득원가(수수료 포함)',miles(m.basis)],['총 평가금액',miles(m.value)],['총 평가손익',amount(m.gain),tone(m.gain)],['총 수익률',percent(m.rate),tone(m.gain)]])
}
export function paintHolding(host:HTMLElement,h:Holding){
 metrics(host,[['보유수량',number.format(h.held)+'주'],['평균 취득가(수수료 포함)',average(h)],['현재가',miles(h.current)],['남은 취득원가',miles(h.basis)],['평가금액',miles(h.value)],['평가손익',amount(h.gain),tone(h.gain)],['수익률',percent(h.rate),tone(h.gain)]])
 host.querySelector<HTMLElement>('.basis-note')!.hidden=!h.held
}
export function paintOwnStock(button:HTMLButtonElement,h:Holding|undefined,show:boolean){
 const box=button.querySelector<HTMLElement>('.own-stats')!
 box.hidden=!show||!h
 if(!show||!h)return
 const labels:[string,string][]=[['평균 취득가(수수료 포함)',average(h)],['남은 취득원가',miles(h.basis)],['평가금액',miles(h.value)],['평가손익 / 수익률',gain(h)]]
 box.replaceChildren(...labels.map(([label,value],i)=>{
  const row=document.createElement('span'),caption=document.createElement('span'),data=document.createElement('strong')
  caption.textContent=label;data.textContent=value
  if(i===3)data.className=tone(h.gain)
  row.append(caption,data);return row
 }))
}
