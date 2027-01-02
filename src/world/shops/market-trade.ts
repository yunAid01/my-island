import {crops,prices,produceName,type Settlement} from '../land/settlement.ts'
import {buySeeds,seedPrices} from '../farming/meadow.ts'
import {changeFruit,fruitTrees,sellFruit} from './provisions.ts'
import {flowerShelf} from '../nature/flower-decor.ts'
import {buyDecor,decorShop} from '../plaza/village-decor.ts'

export type MarketKind='produce'|'fruit'|'flowers'
type Offer={id:string,label:string,price:number,count:number,sell?:boolean}
export function marketOffers(kind:MarketKind,s:Settlement):Offer[]{
 if(kind==='produce')return crops.flatMap((crop,i)=>[
  {id:'crop-buy-'+i,label:produceName(i),price:prices.sale[i]!+5,count:s.stock[i]??0},
  {id:'crop-sell-'+i,label:produceName(i),price:prices.sale[i]!,count:s.stock[i]??0,sell:true},
  {id:'seed-'+i,label:crop+' 씨앗',price:seedPrices[i]!,count:s.seeds?.[i]??0}
 ])
 if(kind==='fruit')return fruitTrees.flatMap((f,i)=>{
  const fruit={label:f.name,price:f.sale,count:s.fruit?.[i]??0}
  return [{...fruit,id:'fruit-'+i},{...fruit,id:'fruit-sell-'+i,sell:true}]
 })
 return flowerShelf.map(f=>({id:'flower-'+f.kind,label:f.name,price:f.price,count:s.decor?.filter(([kind])=>kind===f.kind).length??0}))
}
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
/** Things are bought one at a time; `quantity` is for selling several at once. */
export function marketTrade(kind:MarketKind,id:string,s:Settlement,quantity=1){
 const offer=marketOffers(kind,s).find(o=>o.id===id)
 if(!offer||!natural(s.miles)||!natural(offer.count)||!natural(quantity)||quantity<1||!offer.sell&&quantity>1)return false
 if(offer.sell?offer.count<quantity||!natural(s.miles+offer.price*quantity):s.miles<offer.price||!natural(offer.count+1))return false
 const i=Number(id.split('-').at(-1))
 if(kind==='fruit')return offer.sell?sellFruit(s,i,quantity):changeFruit(s,i,'buy')
 if(kind==='flowers')return buyDecor(s,decorShop.findIndex(o=>'flower-'+o.kind===id))===''
 if(id.startsWith('seed-'))return buySeeds(s,i)
 s.stock[i]=offer.sell?offer.count-quantity:offer.count+1
 s.miles+=offer.sell?offer.price*quantity:-offer.price
 return true
}
