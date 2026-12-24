import {prices,produceName,type Settlement} from './settlement.ts'
import {fish,type Journal} from './fishing.ts'
import {availableTool,type Tool} from './equipment.ts'
import {ids,names} from './terrain.ts'
import {stores} from './port-shops.ts'
import {baitKinds,baitCount,selectedBait,validBait} from './bait.ts'

export type Page='bag'|'catch'|'guide'|'tank'
export const order=['rod','net','shovel','hammer','axe','can','sword','spear'] as const
export function toolShortcut(key:string,home:Pick<Settlement,'axe'|'can'>):Tool|undefined{
 if(key==='0')return ''
 if(!/^[1-8]$/.test(key))return
 const id=order[Number(key)-1]
 return id&&availableTool(id,home)===id?id:undefined
}
const harvest=['carrot','tomato','pumpkin','rice'].map((id,i)=>{
 const best=ids.filter(key=>stores[key].crop===i).sort((a,b)=>stores[b].offer-stores[a].offer)[0]
 const market=best?{name:names[ids.indexOf(best)]!,port:stores[best].offer}:null
 return {id,label:produceName(i),tile:i+2,market,local:prices.sale[i]!}
})
export type SupplyGroup='all'|'materials'|'crops'
export function supplies(home:Settlement,ownedOnly=false,byQuantity=false,group:SupplyGroup='all'){
 const spare=home.wood-prices.build.wood
 const wood=home.built?'별채 완공 · 마당 소품을 만들 때 쓸 수 있어요.':
  spare<0?'별채를 짓기엔 목재가 '+(-spare)+'개 부족해요.':
  spare?'별채를 지으면 목재가 '+spare.toLocaleString('ko')+'개 남아요.':'별채에 필요한 목재가 딱 맞아요.'
 const materials=[
  {id:'wood',tile:0,label:'목재',count:home.wood,detail:wood,
   hint:'사과나무를 베면 목재 3개를 얻어요.'+(home.built?'':' 별채는 목재 '+prices.build.wood+'개와 '+prices.build.miles+'마일이 필요해요.')},
  {id:'worm',tile:1,label:'지렁이',count:home.worms,
   detail:home.worms?'낚싯대를 '+home.worms.toLocaleString('ko')+'번 더 던질 수 있어요.':'미끼가 없어요.',
   hint:'한 번에 한 마리씩 써요. 가방이나 각 섬 항구에서 5마일에 살 수 있어요.'}
 ]
 if(validBait(home.bait))for(let i=1;i<baitKinds.length;i++){
  const bait=baitKinds[i]!,count=baitCount(home,i)
  materials.push({id:bait.id,tile:1,label:bait.name,count,
   detail:(selectedBait(home)===i?'선택한 미끼 · ':'')+count+'개',
   hint:'낚시 상점에서 미끼를 선택해요. 한 번 던질 때 하나 소모되고, 희귀 물고기 확률 '+Math.round(bait.rare*100)+'%예요.'})
 }
 const produce=harvest.map(({id,tile,label,market,local},i)=>{
  const count=home.stock[i]??0
  const total=(price:number)=>(BigInt(count)*BigInt(price)).toLocaleString('ko')+'마일'
  if(!market)return {id,tile,label,count,hint:'벼를 수확하면 얻어요. 섬 상점에서 한 개에 '+local+'마일이에요.',
   detail:count?count.toLocaleString('ko')+'개 판매 시 · 섬 상점 '+total(local):''}
  const {name,port}=market
  return {id,tile,label,count,hint:'한 개에 섬 상점 '+local+'마일, '+name+' 항구 '+port+'마일이에요.',
   detail:count?count.toLocaleString('ko')+'개 판매 시 · 섬 상점 '+total(local)+' · '+name+' '+total(port):''}
 })
 const items=group==='crops'?produce:group==='materials'?materials:[...materials,...produce]
 const rows=items.filter(row=>!ownedOnly||row.count>0)
 return byQuantity?rows.sort((a,b)=>b.count-a.count):rows
}

export function catalog(book:Journal,books:Journal[],page:Exclude<Page,'bag'>){
 return fish.map((f,index)=>({f,index,entry:book[f.name],donor:books.findIndex(b=>b[f.name]?.donated)}))
  .filter(({entry,donor})=>page==='guide'||(page==='tank'?donor>=0:!!entry?.count))
}
export type CatchRow=ReturnType<typeof catalog>[number]
export function findCatch({f,index,entry}:CatchRow,region:string,filter:string,query=''){
 if(region&&region!==f.region)return false
 if(filter&&f.period!==filter&&!(filter==='found'&&entry)&&!(filter==='missing'&&!entry))return false
 const term=query.normalize('NFC').replace(/\s+/g,'')
 if(!term)return true
 if(/^\d+$/.test(term))return Number(term)===index+1
 // Names are hidden until discovered. Searching must not reveal the answer.
 return !!entry&&f.name.normalize('NFC').replace(/\s+/g,'').includes(term)
}
