// Island mileage on a round, small on purpose. There is no money here and
// nothing to buy: a round costs or brings at most a handful of miles.
export const stakes=[0,10,30,50] as const
export type Stake=typeof stakes[number]
export const mostTimes=4
export const validStake=(v:unknown):v is Stake=>stakes.some(s=>s===v)
export type Verdict={seats:number,winners:number[],
 // How many stakes each seat pays; everyone pays one by default.
 times?:readonly number[],
 // In a game with a single loser the rest share what that seat pays.
 loser?:number,
 // Against the dealer nobody pays a friend: each seat settles alone.
 house?:readonly (-1|0|1)[]}
export function settle(stake:number,v:Verdict):number[]{
 const none=Array<number>(v.seats).fill(0)
 if(!stake)return none
 if(v.house)return none.map((_,i)=>stake*(v.house![i]??0)||0)
 const winners=v.loser===undefined?v.winners:none.flatMap((_,i)=>i===v.loser?[]:[i])
 if(!winners.length||winners.length===v.seats)return none
 const pays=none.map((_,i)=>winners.includes(i)?0:stake*Math.min(mostTimes,v.times?.[i]??1))
 const share=Math.floor(pays.reduce((a,b)=>a+b,0)/winners.length)
 return pays.map((n,i)=>n?-n:winners.includes(i)?share:0)
}
