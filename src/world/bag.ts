import {prices,crops,type Settlement} from './settlement.ts'
import {fish,type Journal} from './fishing.ts'
import {availableTool,type Tool} from './equipment.ts'
import {ids,names} from './terrain.ts'
import {stores} from './port-shops.ts'

export type Page='bag'|'catch'|'guide'|'tank'
export const order=['rod','net','shovel','hammer','axe','can'] as const
export function toolShortcut(key:string,home:Pick<Settlement,'axe'|'can'>):Tool|undefined{
 if(key==='0')return ''
 if(!/^[1-6]$/.test(key))return
 const id=order[Number(key)-1]
 return id&&availableTool(id,home)===id?id:undefined
}
const harvest=['carrot','tomato','pumpkin'].map((id,i)=>{
 const best=ids.filter(key=>stores[key].crop===i).sort((a,b)=>stores[b].offer-stores[a].offer)[0]!
 return {id,label:crops[i]!,tile:i+2,hint:'섬 상점에서 '+prices.sale[i]+'마일, '+names[ids.indexOf(best)]+' 항구에서 '+stores[best].offer+'마일에 팔 수 있어요.'}
})
export function supplies(home:Settlement,ownedOnly=false,byQuantity=false){
 const rows=[
  {id:'wood',tile:0,label:'목재',count:home.wood,hint:'나무 한 그루에서 3개를 얻어요. 별채를 지으려면 목재 '+prices.build.wood+'개가 필요해요.'},
  {id:'worm',tile:1,label:'지렁이',count:home.worms,hint:'낚싯대를 던질 때 한 마리씩 써요. 꾸익 섬 상점에서 5마일에 살 수 있어요.'},
  ...harvest.map((row,i)=>({...row,count:home.stock[i]!}))
 ].filter(row=>!ownedOnly||row.count>0)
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
