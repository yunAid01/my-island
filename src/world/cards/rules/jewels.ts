import {shuffle} from './fair-cards.ts'
import {colours,levels,stalls,visitorPoints,visitors,wild} from './jewel-cards.ts'
export {jewelNames,wild,colours,stalls,visitors} from './jewel-cards.ts'

// Take chips, keep a card for later, or buy one. Cards bought are a discount
// for the rest of the game; fifteen points end the round in progress.
export const jewelGoal=15,mostChips=10,mostKept=3
export type JewelState={bank:number[],wallets:number[][],owned:number[][],kept:number[][],
 // Kept straight from a pack: the others only know which pack.
 blind:number[],
 market:number[][],packs:number[][],guests:number[],hosted:number[][],
 // Chips still to hand back before the turn passes on.
 back:number}
export const sum=(a:readonly number[])=>a.reduce((x,y)=>x+y,0)
const zero=(n=colours+1)=>Array<number>(n).fill(0)
export function jewelStart(n:number,rand:()=>number):JewelState{
 const each=n===2?4:n===3?5:n===4?7:8,packs=levels.map(l=>shuffle(stalls.filter(c=>c.level===l).map(c=>c.id),rand)),many=()=>Array.from({length:n},():number[]=>[])
 return {bank:[...Array<number>(colours).fill(each),5],wallets:Array.from({length:n},()=>zero()),owned:many(),kept:many(),blind:[],
  market:packs.map(p=>p.splice(0,4)),packs,guests:shuffle(visitors.map(v=>v.id),rand).slice(0,n+1),hosted:many(),back:0}
}
// Every move is one small number, so a room can send and check it as it is.
export const moves={buy:(row:number,i:number)=>row*4+i,buyKept:(i:number)=>12+i,keep:(row:number,i:number)=>20+row*4+i,keepPack:(row:number)=>32+row,back:(color:number)=>35+color,take:(color:number)=>41+color,pair:(color:number)=>46+color,pass:51} as const
export const built=(g:JewelState,seat:number)=>{const out=zero(colours);for(const id of g.owned[seat]!)out[stalls[id]!.color]!++;return out}
export const jewelScore=(g:JewelState,seat:number)=>g.owned[seat]!.reduce((n,id)=>n+stalls[id]!.points,0)+g.hosted[seat]!.length*visitorPoints
export const priceFor=(g:JewelState,seat:number,id:number)=>{const off=built(g,seat);return stalls[id]!.cost.map((n,i)=>Math.max(0,n-off[i]!))}
// Chips I still lack in each colour, before any wild chip steps in.
export const lacking=(g:JewelState,seat:number,id:number)=>priceFor(g,seat,id).map((n,i)=>Math.max(0,n-g.wallets[seat]![i]!))
export const affordable=(g:JewelState,seat:number,id:number)=>sum(lacking(g,seat,id))<=g.wallets[seat]![wild]!
const target=(g:JewelState,seat:number,move:number)=>move<12?g.market[Math.floor(move/4)]?.[move%4]:g.kept[seat]![move-12]
const isTake=(m:number)=>m>=41&&m<46
// Three different colours, or fewer only when the bank has fewer to give.
function takes(g:JewelState,picks:readonly number[]){
 if(!picks.length||!picks.every(isTake)||new Set(picks).size!==picks.length)return false
 return picks.every(m=>g.bank[m-41]!>0)&&picks.length===Math.min(3,g.bank.slice(0,colours).filter(n=>n>0).length)
}
function single(g:JewelState,seat:number,m:number){
 if(g.back>0)return m>=35&&m<41&&g.wallets[seat]![m-35]!>0
 if(m>=0&&m<15){const id=target(g,seat,m);return id!==undefined&&id>=0&&affordable(g,seat,id)}
 if(m>=20&&m<35)return g.kept[seat]!.length<mostKept&&(m<32?(g.market[Math.floor((m-20)/4)]?.[(m-20)%4]??-1)>=0:g.packs[m-32]!.length>0)
 return m>=46&&m<51&&g.bank[m-46]!>=4
}
const stuck=(g:JewelState,seat:number)=>g.back<1&&sum(g.bank.slice(0,colours))<1&&!Array.from({length:35},(_,m)=>m).some(m=>single(g,seat,m))
export function jewelLegal(g:JewelState,seat:number,picks:readonly number[]){
 if(!picks.length||!picks.every(Number.isInteger))return false
 if(picks.length===1&&picks[0]===moves.pass)return stuck(g,seat)
 if(isTake(picks[0]!))return g.back<1&&takes(g,picks)
 return picks.length===1&&single(g,seat,picks[0]!)
}
// Plays in place. Answers whether the turn passes on, or undefined if refused.
export function jewelPlay(g:JewelState,seat:number,picks:readonly number[]):boolean|undefined{
 if(!jewelLegal(g,seat,picks))return undefined
 const m=picks[0]!,wallet=g.wallets[seat]!,gain=(color:number,n:number)=>{wallet[color]!+=n;g.bank[color]!-=n}
 const refill=(row:number,i:number)=>{g.market[row]![i]=g.packs[row]!.shift()??-1}
 if(m===moves.pass)return true
 if(g.back>0){gain(m-35,-1);g.back--;return g.back<1}
 if(isTake(m))for(const p of picks)gain(p-41,1)
 else if(m>=46)gain(m-46,2)
 else if(m>=20){
  const row=m<32?Math.floor((m-20)/4):m-32,id=m<32?g.market[row]![(m-20)%4]!:g.packs[row]!.shift()!
  if(m<32)refill(row,(m-20)%4);else g.blind.push(id)
  g.kept[seat]!.push(id);if(g.bank[wild]!>0)gain(wild,1)
 }else{
  const id=target(g,seat,m)!,price=priceFor(g,seat,id),less=lacking(g,seat,id)
  price.forEach((n,i)=>gain(i,less[i]!-n));gain(wild,-sum(less))
  g.owned[seat]!.push(id)
  if(m<12)refill(Math.floor(m/4),m%4);else{g.kept[seat]!.splice(m-12,1);g.blind=g.blind.filter(b=>b!==id)}
  // One visitor a turn; they are all worth the same.
  const have=built(g,seat),guest=g.guests.find(v=>visitors[v]!.wants.every((n,i)=>have[i]!>=n))
  if(guest!==undefined){g.guests=g.guests.filter(v=>v!==guest);g.hosted[seat]!.push(guest)}
 }
 g.back=Math.max(0,sum(wallet)-mostChips);return g.back<1
}
// Most points; between equals, whoever needed fewer cards.
export function jewelWinners(g:JewelState){
 const score=g.owned.map((_,i)=>jewelScore(g,i)*100-g.owned[i]!.length),best=Math.max(...score)
 return score.flatMap((n,i)=>n===best?[i]:[])
}
// What one seat may see: a card kept from a pack shows only its row, as -1 to -3.
export function jewelView(g:JewelState,seat:number){
 const {packs,blind,...open}=structuredClone(g)
 return {...open,packs:packs.map(p=>p.length),kept:open.kept.map((k,i)=>i===seat?k:k.map(id=>blind.includes(id)?-1-stalls[id]!.level:id))}
}
export type JewelView=ReturnType<typeof jewelView>
