import {placeReach} from '../homes/home-bounds.js'
// Gifts waiting in the village's barrels, shared by the server and by local play.
// Every giver and every taker counts upwards, so a message that is sent twice, or
// an answer that never arrives, can neither copy a gift nor lose one.
export const barrelKinds=['fishtub','fruitcrate','cropbarrel','fieldbasket']
export const barrelLimit=8,stackLimit=99,waitingLimit=24
const seats=5 // the largest world; the old island keeps its four counters
const plain=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const fields=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const count=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const seat=n=>count(n,seats-1)
const row=(v,length,each)=>Array.isArray(v)&&v.length===length&&Object.keys(v).length===length&&v.every(each)
// A good is named by its shelf and its place in the catalogue: 'crop:2'.
const shelves={fishtub:/^fish:[가-힣A-Za-z ]{1,16}$/,fruitcrate:/^fruit:[0-7]$/,cropbarrel:/^crop:[0-3]$/,fieldbasket:/^field:[01]$/}
export const fits=(kind,good)=>typeof good==='string'&&barrelKinds.includes(kind)&&shelves[kind].test(good)
export const barrelId=(owner,kind)=>owner+'-'+kind
export function readBarrel(id){
 const at=typeof id==='string'?id.indexOf('-'):-1,owner=Number(id?.slice?.(0,at)),kind=id?.slice?.(at+1)
 return at===1&&seat(owner)&&barrelKinds.includes(kind)?{owner,kind}:null
}
const spot=v=>row(v,3,Number.isInteger)&&Math.abs(v[0])<=placeReach&&Math.abs(v[1])<=placeReach&&count(v[2],3)
const spots=v=>plain(v)&&Object.entries(v).every(([id,at])=>readBarrel(id)&&spot(at))
const parcel=v=>fields(v,['barrel','good','n','from','seq','time'])||fields(v,['barrel','good','n','from','seq','time','to','turn'])
function validParcel(v){
 return parcel(v)&&fits(readBarrel(v.barrel)?.kind,v.good)&&count(v.n,stackLimit)&&v.n>0&&seat(v.from)&&count(v.seq)&&v.seq>0&&count(v.time)&&
  (!Object.hasOwn(v,'to')||seat(v.to)&&count(v.turn)&&v.turn>0)
}
export const emptyGifts=(people=4)=>({spots:{},put:Array(people).fill(0),took:Array(people).fill(0),parcels:[]})
export function validGifts(v){
 return fields(v,['spots','put','took','parcels'])&&spots(v.spots)&&[4,seats].includes(v.put?.length)&&row(v.put,v.put.length,n=>count(n))&&row(v.took,v.put.length,n=>count(n))&&
  Array.isArray(v.parcels)&&v.parcels.length<=seats*(barrelKinds.length*barrelLimit+waitingLimit)&&v.parcels.every(validParcel)&&
  new Set(v.parcels.map(p=>p.from+'-'+p.seq)).size===v.parcels.length
}
export function validCommand(c){
 if(!plain(c)||!count(c.seen))return false
 if(c.op==='giftRead')return fields(c,['op','seen','spots'])&&plain(c.spots)&&Object.entries(c.spots).every(([kind,at])=>barrelKinds.includes(kind)&&spot(at))
 if(c.op==='giftPut')return fields(c,['op','seen','seq','barrel','good','n'])&&count(c.seq)&&c.seq>0&&fits(readBarrel(c.barrel)?.kind,c.good)&&count(c.n,stackLimit)&&c.n>0
 return c.op==='giftTake'&&fields(c,['op','seen','from','seq'])&&seat(c.from)&&count(c.seq)&&c.seq>0
}
// `seen` is the last gift that is safely in the taker's own save.
export function giftCommand(store,player,c,now){
 let write=false,refused
 const settled=store.parcels.filter(p=>p.to!==player||p.turn>c.seen)
 if(settled.length<store.parcels.length){store.parcels=settled;write=true}
 if(c.op==='giftRead')for(const kind of barrelKinds){
  const id=barrelId(player,kind),at=c.spots[kind],old=store.spots[id]
  if(at?!old||at.some((n,i)=>n!==old[i]):old){if(at)store.spots[id]=[...at];else delete store.spots[id];write=true}
 }
 if(c.op==='giftPut'&&c.seq>store.put[player]){
  if(!store.spots[c.barrel])refused='gone'
  else if(store.parcels.filter(p=>p.barrel===c.barrel&&p.to===undefined).length>=barrelLimit)refused='full'
  else{
   store.parcels.push({barrel:c.barrel,good:c.good,n:c.n,from:player,seq:c.seq,time:now})
   store.put[player]=c.seq;write=true
  }
 }
 if(c.op==='giftTake'){
  const p=store.parcels.find(p=>p.from===c.from&&p.seq===c.seq)
  if(!p||p.to!==undefined&&p.to!==player)refused='taken'
  else if(p.to===undefined){
   if(store.parcels.filter(q=>q.to===player).length>=waitingLimit)refused='busy'
   else{p.to=player;p.turn=++store.took[player];write=true}
  }
 }
 return {write,result:{spots:{...store.spots},put:store.put[player],took:store.took[player],...(refused?{refused}:{}),
  waiting:store.parcels.filter(p=>p.to===undefined).map(p=>({...p})),
  mine:store.parcels.filter(p=>p.to===player).sort((a,b)=>a.turn-b.turn).map(p=>({...p}))}}
}
// What each save remembers: gifts on their way out, and the last one received.
export function validGiftLog(v){
 return fields(v,['seq','seen','out'])&&count(v.seq)&&count(v.seen)&&Array.isArray(v.out)&&v.out.length<=8&&v.out.every((p,i)=>
  fields(p,['seq','barrel','good','n'])&&count(p.seq)&&p.seq>0&&p.seq<=v.seq&&(!i||p.seq>v.out[i-1].seq)&&
  fits(readBarrel(p.barrel)?.kind,p.good)&&count(p.n,stackLimit)&&p.n>0)
}
