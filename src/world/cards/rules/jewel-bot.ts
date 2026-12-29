import {affordable,built,colours,jewelLegal,lacking,mostKept,moves,stalls,sum,visitors,wild,type JewelState} from './jewels.ts'

// A pet's turn: buy what helps most, or gather toward the best card in reach.
export function jewelBot(g:JewelState,seat:number):number[]{
 const wallet=g.wallets[seat]!,have=built(g,seat)
 // How much a colour is wanted by the visitors who are still waiting.
 const wish=Array.from({length:colours},(_,c)=>g.guests.reduce((n,v)=>{const want=visitors[v]!.wants;return n+(want[c]!>have[c]!?1/(1+sum(want.map((k,i)=>Math.max(0,k-have[i]!)))):0)},0))
 const worth=(id:number)=>stalls[id]!.points*1.5+wish[stalls[id]!.color]!*3+(g.owned[seat]!.length<9?1:0)
 const open=[...g.market.flatMap((row,r)=>row.flatMap((id,i)=>id>=0?[{id,buy:moves.buy(r,i),keep:moves.keep(r,i)}]:[])),...g.kept[seat]!.map((id,i)=>({id,buy:moves.buyKept(i),keep:-1}))]
 const effort=(id:number)=>Math.max(0,sum(lacking(g,seat,id))-wallet[wild]!),order=open.slice().sort((a,b)=>worth(b.id)/(1.5+effort(b.id))-worth(a.id)/(1.5+effort(a.id))),aim=order[0]
 if(g.back>0){
  const need=aim?lacking(g,seat,aim.id).map((n,i)=>n?9:Math.min(9,stalls[aim.id]!.cost[i]!)):[],spare=wallet.map((n,i)=>({i,v:i===wild?99:(need[i]??0)-n})).filter(o=>wallet[o.i]!>0).sort((a,b)=>a.v-b.v)
  return [moves.back(spare[0]!.i)]
 }
 const buy=open.filter(o=>affordable(g,seat,o.id)).sort((a,b)=>worth(b.id)-worth(a.id))[0];if(buy)return [buy.buy]
 const need=aim?lacking(g,seat,aim.id):[],second=order[1]?lacking(g,seat,order[1].id):[]
 const twice=need.findIndex((n,i)=>n>=2&&g.bank[i]!>=4);if(twice>=0&&need.filter(n=>n>0).length<2&&sum(wallet)<=8)return [moves.pair(twice)]
 if(aim&&aim.keep>=0&&stalls[aim.id]!.points>=2&&effort(aim.id)<=2&&g.kept[seat]!.length<mostKept&&g.bank[wild]!>0)return [aim.keep]
 const picks=Array.from({length:colours},(_,i)=>i).filter(i=>g.bank[i]!>0).sort((a,b)=>(need[b]??0)-(need[a]??0)||(second[b]??0)-(second[a]??0)||wallet[a]!-wallet[b]!).slice(0,3).map(moves.take)
 if(picks.length)return picks
 return [Array.from({length:35},(_,m)=>m).find(m=>jewelLegal(g,seat,[m]))??moves.pass]
}
