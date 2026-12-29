import {standAgain} from './felling.ts'

// What friends on the same island tell each other about its trees. Times travel
// as seconds left, so nobody's clock matters. A fresh cut also carries the way
// the tree falls, and everyone sees it come down.
export type TreeAsk={kind:'trees-ask',zone:string}
export type TreeNews={kind:'trees',zone:string,cuts:number[],fell?:number}
const most=standAgain/1000,slots=256
const zoned=(v:unknown):v is string=>typeof v==='string'&&/^[a-z]{2,12}(\.\d{1,12})?$/.test(v)
export function readTrees(raw:unknown):TreeAsk|TreeNews|undefined{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return
 const m=raw as TreeNews|TreeAsk
 if(!zoned(m.zone))return
 if(m.kind==='trees-ask')return {kind:m.kind,zone:m.zone}
 if(m.kind!=='trees'||!Array.isArray(m.cuts)||!m.cuts.length||m.cuts.length%2||m.cuts.length>slots*2)return
 if(!m.cuts.every((n,i)=>Number.isInteger(n)&&n>=0&&(i%2?n<=most:n<slots)))return
 if(m.fell!==undefined&&(!Number.isFinite(m.fell)||Math.abs(m.fell)>7||m.cuts.length!==2))return
 return {kind:'trees',zone:m.zone,cuts:[...m.cuts],...m.fell===undefined?{}:{fell:m.fell}}
}
export function treeNews(zone:string,cuts:readonly (readonly [slot:number,until:number])[],now:number,fell?:number):TreeNews|undefined{
 const rows=cuts.filter(([,until])=>until>now).flatMap(([slot,until])=>[slot,Math.min(most,Math.ceil((until-now)/1000))])
 if(rows.length)return {kind:'trees',zone,cuts:rows,...fell===undefined?{}:{fell:Math.round(fell*100)/100}}
}
