import {crops,prices,produceName,perform,type Settlement} from '../land/settlement.ts'
import {buySeeds,seedPrices} from '../farming/meadow.ts'
import {changeFruit,fruitTrees} from './provisions.ts'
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
 if(kind==='fruit')return fruitTrees.map((f,i)=>({id:'fruit-'+i,label:f.name,price:f.sale,count:s.fruit?.[i]??0}))
 return flowerShelf.map(f=>({id:'flower-'+f.kind,label:f.name,price:f.price,count:s.decor?.filter(([kind])=>kind===f.kind).length??0}))
}
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function marketTrade(kind:MarketKind,id:string,s:Settlement){
 const offer=marketOffers(kind,s).find(o=>o.id===id)
 if(!offer||!natural(s.miles)||!natural(offer.count))return false
 if(offer.sell?offer.count<1||!natural(s.miles+offer.price):s.miles<offer.price||!natural(offer.count+1))return false
 const i=Number(id.split('-').at(-1))
 if(kind==='fruit')return changeFruit(s,i,'buy')
 if(kind==='flowers')return buyDecor(s,decorShop.findIndex(o=>'flower-'+o.kind===id))===''
 if(id.startsWith('seed-'))return buySeeds(s,i)
 if(offer.sell)return perform(s,{type:'sell',i},0)
 s.stock[i]=offer.count+1;s.miles-=offer.price
 return true
}
