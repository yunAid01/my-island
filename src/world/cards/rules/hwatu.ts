// The 48 flower cards and what a captured pile is worth.
export type HwatuKind='bright'|'animal'|'ribbon'|'plain'
export type Hwatu={id:number,month:number,kind:HwatuKind,double?:true,ribbon?:'red'|'grass'|'blue',bird?:true}
const months=[
 ['bright','red','plain','plain'],['bird','red','plain','plain'],['bright','red','plain','plain'],
 ['bird','grass','plain','plain'],['animal','grass','plain','plain'],['animal','blue','plain','plain'],
 ['animal','grass','plain','plain'],['bright','bird','plain','plain'],['animal','blue','plain','plain'],
 ['animal','blue','plain','plain'],['bright','double','plain','plain'],['bright','animal','ribbon','double']
] as const
export const hwatu:readonly Hwatu[]=months.flatMap((month,m)=>month.map((symbol,i)=>{
 const card:Hwatu={id:m*4+i,month:m+1,kind:symbol==='bright'?'bright':symbol==='animal'||symbol==='bird'?'animal':symbol==='plain'||symbol==='double'?'plain':'ribbon'}
 if(symbol==='double')card.double=true
 if(symbol==='bird')card.bird=true
 if(symbol==='red'||symbol==='grass'||symbol==='blue')card.ribbon=symbol
 return card
}))
export function scoreGostop(captured:readonly number[]){
 const cards=captured.map(id=>hwatu[id]!)
 const lights=cards.filter(c=>c.kind==='bright'),animalCount=cards.filter(c=>c.kind==='animal').length
 const ribbonCount=cards.filter(c=>c.kind==='ribbon').length,plainCount=cards.filter(c=>c.kind==='plain').reduce((a,c)=>a+(c.double?2:1),0)
 const bright=lights.length===5?15:lights.length===4?4:lights.length===3?(lights.some(c=>c.month===12)?2:3):0
 const birds=cards.filter(c=>c.bird).length===3?5:0
 const sets=(['red','grass','blue'] as const).filter(k=>cards.filter(c=>c.ribbon===k).length===3).length*3
 const animal=Math.max(0,animalCount-4)+birds,ribbon=Math.max(0,ribbonCount-4)+sets,plain=Math.max(0,plainCount-9)
 return {bright,animal,ribbon,plain,total:bright+animal+ribbon+plain,animalCount,ribbonCount,plainCount,brightCount:lights.length,birds,sets}
}
export const month=(id:number)=>hwatu[id]!.month
// Points that let someone stop: seven for two players, three for three.
export const needed=(players:number)=>players===2?7:3
export const zeros=(n:number)=>Array<number>(n).fill(0)
