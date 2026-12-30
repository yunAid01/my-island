import {islandCalendar} from '../quests/life-calendar.js'
import {shareKinds,shareLimit,type Shares} from '../plaza/new-town-save.js'

// 꾸익 거래소. Prices are a pure function of the shared clock, so both players
// see the same board and nothing is sent or stored except the shares they hold.
// Miles only: there is no real money anywhere near it.
import {listings,stories,type Season} from './stock-market-data.ts'
export {listings} from './stock-market-data.ts'
export type {Listing} from './stock-market-data.ts'
export const minute=60000
const hour=60*minute,slot=hour
function roll(n:number,salt:number){
 let h=Math.imul(n^Math.imul(salt+1,0x9e3779b1),0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>15),0x2c1b3c6d)
 return ((h^(h>>>16))>>>0)/4294967296
}
// Smooth noise in -1..1 that wanders about once every `period`.
function drift(now:number,period:number,salt:number){
 const t=now/period,i=Math.floor(t),f=t-i,u=f*f*(3-2*f)
 return (roll(i,salt)*(1-u)+roll(i+1,salt)*u)*2-1
}
export type News={slot:number,time:number,at:number,by:number,text:string}
const known=new Map<number,News>()
function pick(n:number,barred:number){
 const time=n*slot,cal=islandCalendar(time)
 const fits=stories.map((s,i)=>i).filter(i=>i!==barred&&(!stories[i]!.when||stories[i]!.when===cal?.season)&&(!stories[i]!.sky||cal?.meteor))
 return fits[Math.floor(roll(n,71)*fits.length)]!
}
function news(n:number):News{
 let story=known.get(n)
 if(!story){
  // Never the same headline twice in a row.
  const {at,by,text}=stories[pick(n,pick(n-1,-1))]!
  story={slot:n,time:n*slot+Math.floor(roll(n,29)*55)*minute,at,by,text}
  if(known.size>900)known.clear()
  known.set(n,story)
 }
 return story
}
// Headlines already out, newest first.
export function headlines(now:number,count=6){
 const list:News[]=[]
 for(let n=Math.floor(now/slot);list.length<count;n--){const s=news(n);if(s.time<=now)list.push(s)}
 return list
}
// The price climbs for most of an hour after a headline, then settles back.
function effect(now:number,i:number){
 let sum=0
 for(let n=Math.floor(now/slot);n>Math.floor(now/slot)-32;n--){
  const s=news(n),age=(now-s.time)/hour
  if(s.at===i&&age>0)sum+=s.by*Math.min(1,age/.8)*Math.exp(-Math.max(0,age-.8)/6)
 }
 return sum
}
const order:readonly Season[]=['봄','여름','가을','겨울']
function climate(now:number,season:Record<Season,number>){
 // Season bases blend across the turn of the season instead of jumping at midnight.
 const day=new Date(now+9*hour),at=((day.getUTCMonth()+10)%12+(day.getUTCDate()-1)/31)/3
 const i=Math.floor(at),f=at-i,next=Math.max(0,(f-.8)/.2)
 return season[order[i%4]!]*(1-next)+season[order[(i+1)%4]!]*next
}
export const priceStep=(now:number)=>Math.floor(now/minute)*minute
export function price(i:number,now:number){
 const s=listings[i]!,t=priceStep(now),k=s.swing
 const mood=k*(.13*drift(t,97*hour,i*4+1)+.075*drift(t,11*hour,i*4+2)+.028*drift(t,53*minute,i*4+3)+.008*(roll(t/minute,i*4+4)*2-1))
 return Math.max(1,Math.round(s.base*Math.exp(climate(t,s.season)+mood+effect(t,i))))
}
// The island day opens at five in the morning.
export const opening=(now:number)=>Math.floor((now+4*hour)/(24*hour))*24*hour-4*hour
export function change(i:number,now:number){const open=price(i,opening(now));return (price(i,now)-open)/open}
export function chart(i:number,now:number,span:number,points=96){
 const end=priceStep(now)
 return Array.from({length:points},(_,j)=>{const time=end-span*(1-j/(points-1));return {time,price:price(i,time)}})
}

export const noShares=():Shares=>({held:Array<number>(shareKinds).fill(0),spent:Array<number>(shareKinds).fill(0)})
export const fee=(total:number)=>Math.max(1,Math.ceil(total*.01))
type Purse={miles:number,shares?:Shares}
export function quote(s:Purse,i:number,n:number,now:number){
 const each=price(i,now),total=each*n,cut=fee(total)
 return {each,total,fee:cut,cost:total+cut,back:Math.max(0,total-cut)}
}
export function mostAffordable(s:Purse,i:number,now:number){
 const room=shareLimit-(s.shares?.held[i]??0)
 let n=Math.min(room,Math.floor(s.miles/price(i,now)))
 while(n>0&&quote(s,i,n,now).cost>s.miles)n--
 return Math.max(0,n)
}
export function trade(s:Purse,i:number,n:number,now:number):''|'limit'|'miles'|'shares'|'bad'{
 if(!listings[i]||!Number.isSafeInteger(n)||n===0||!Number.isSafeInteger(now))return 'bad'
 const book=s.shares?{held:[...s.shares.held],spent:[...s.shares.spent]}:noShares()
 while(book.held.length<shareKinds){book.held.push(0);book.spent.push(0)}
 const held=book.held[i]!,q=quote(s,i,Math.abs(n),now)
 if(n>0){
  if(held+n>shareLimit)return 'limit'
  if(s.miles<q.cost)return 'miles'
  if(!Number.isSafeInteger(book.spent[i]!+q.cost))return 'bad'
  s.miles-=q.cost;book.held[i]=held+n;book.spent[i]!+=q.cost
 }else{
  if(held<-n)return 'shares'
  if(!Number.isSafeInteger(s.miles+q.back))return 'bad'
  s.miles+=q.back;book.held[i]=held+n
  book.spent[i]=book.held[i]===0?0:Math.round(book.spent[i]!*book.held[i]!/held)
 }
 s.shares=book
 return ''
}
export function portfolio(s:Purse,now:number){
 const held=s.shares?.held??[],worth=held.reduce((a,n,i)=>a+n*price(i,now),0),spent=(s.shares?.spent??[]).reduce((a,b)=>a+b,0)
 return {worth,spent,gain:worth-spent}
}

// The current holding's remaining cost basis includes buy fees.
// Unrealized mark-to-market return excludes any future sale fee.
export function holdingMetrics(s:Purse,id:number,now:number){
 const held=s.shares?.held[id]??0,basis=s.shares?.spent[id]??0,current=price(id,now),value=held*current,gain=value-basis
 return {id,held,basis,average:held?basis/held:null,current,value,gain,rate:basis?gain/basis:null,daily:change(id,now)}
}
export function portfolioMetrics(s:Purse,now:number){
 const holdings=(s.shares?.held??[]).flatMap((n,i)=>n?[holdingMetrics(s,i,now)]:[])
 const {shares,basis,value}=holdings.reduce((sum,h)=>({shares:sum.shares+h.held,basis:sum.basis+h.basis,value:sum.value+h.value}),{shares:0,basis:0,value:0})
 const gain=value-basis
 return {holdings,shares,basis,value,gain,rate:basis?gain/basis:null}
}
