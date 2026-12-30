import {fish,type Journal} from '../fishing/catalog/fishing.ts'
import {fruitTrees} from '../shops/provisions.ts'
import {wholeRow} from '../timber/woods-save.js'
import {crops,produceName,type Settlement} from '../land/settlement.ts'
import {emptyForage} from '../nature/forage.ts'
import {fits,stackLimit,type BarrelKind,type GiftLog,type Outgoing,type Parcel} from './gift-store.js'

export type Good={id:string,name:string,held:number}
type Bag={home:Settlement,book:Journal}
export const barrelNames:Record<BarrelKind,{name:string,holds:string}>={
 fishtub:{name:'물고기 통',holds:'물고기'},fruitcrate:{name:'과일 궤짝',holds:'과일'},
 cropbarrel:{name:'농작물 통나무 통',holds:'농작물'},fieldbasket:{name:'들꽃 버섯 바구니',holds:'들꽃과 버섯'}
}
const field=[{name:'들꽃',key:'flower'},{name:'버섯',key:'mushroom'}] as const
const part=(id:string)=>{const at=id.indexOf(':');return [id.slice(0,at),id.slice(at+1)] as const}
export function goodName(id:string){
 const [shelf,key]=part(id),i=Number(key)
 return shelf==='fish'?key:shelf==='fruit'?fruitTrees[i]!.name:shelf==='crop'?produceName(i):field[i]!.name
}
function held({home,book}:Bag,id:string){
 const [shelf,key]=part(id),i=Number(key)
 return (shelf==='fish'?book[key]?.count:shelf==='fruit'?home.fruit?.[i]:shelf==='crop'?home.stock[i]:home.forage?.[field[i]!.key])??0
}
// Known goods only: a gift from a newer game waits instead of breaking a save.
export const knownGood=(id:string)=>{const [shelf,key]=part(id);return shelf!=='fish'||fish.some(f=>f.name===key)}
export function goodsFor(bag:Bag,kind:BarrelKind):Good[]{
 const all=kind==='fishtub'?fish.map(f=>'fish:'+f.name):kind==='fruitcrate'?fruitTrees.map((_,i)=>'fruit:'+i):
  kind==='cropbarrel'?crops.map((_,i)=>'crop:'+i):field.map((_,i)=>'field:'+i)
 return all.map(id=>({id,name:goodName(id),held:held(bag,id)})).filter(g=>g.held>0)
}
function add(bag:Bag,id:string,n:number){
 const [shelf,key]=part(id),i=Number(key),{home,book}=bag
 if(shelf==='fish'){
  const old=book[key]
  if(old)old.count+=n
  else book[key]={count:n,total:0,best:fish.find(f=>f.name===key)!.size}
  // A gift is new to its owner; a returned one was already counted.
  if(n>0)book[key]!.total=Math.max(book[key]!.total,book[key]!.count+Number(!!book[key]!.donated))
 }else if(shelf==='fruit'){const next=wholeRow(home.fruit);next[i]=next[i]!+n;home.fruit=next}
 else if(shelf==='crop'){while(home.stock.length<=i)home.stock.push(0);home.stock[i]=home.stock[i]!+n}
 else{home.forage??=emptyForage();home.forage[field[i]!.key]+=n}
}
export const giftLog=(home:Settlement):GiftLog=>home.giftLog??{seq:0,seen:0,out:[]}
// Leaves the bag and joins the outgoing list in one step, so one save holds both.
export function packGift(bag:Bag,barrel:string,kind:BarrelKind,good:string,n:number,lastPut:number):Outgoing|string{
 const log=giftLog(bag.home)
 if(!fits(kind,good)||!Number.isSafeInteger(n)||n<1||n>stackLimit)return '넣을 것을 골라 줘.'
 if(held(bag,good)<n)return '가방에 그만큼 없어.'
 if(log.out.length>=8)return '앞에 넣은 선물을 옮기는 중이야. 잠깐만!'
 const out={seq:Math.max(log.seq,lastPut)+1,barrel,good,n}
 add(bag,good,-n)
 bag.home.giftLog={...log,seq:out.seq,out:[...log.out,out]}
 return out
}
export function settleGift(bag:Bag,seq:number,returned:boolean){
 const log=giftLog(bag.home),out=log.out.find(p=>p.seq===seq)
 if(!out)return
 if(returned)add(bag,out.good,out.n)
 bag.home.giftLog={...log,out:log.out.filter(p=>p!==out)}
}
// Each parcel carries its turn, so opening the same answer twice adds nothing.
export function receiveGifts(bag:Bag,mine:readonly Parcel[]){
 const got:Parcel[]=[]
 for(const p of [...mine].sort((a,b)=>a.turn!-b.turn!)){
  const log=giftLog(bag.home)
  if(p.turn!<=log.seen)continue
  if(!knownGood(p.good))break
  add(bag,p.good,p.n);bag.home.giftLog={...log,seen:p.turn!};got.push(p)
 }
 return got
}
