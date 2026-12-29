import type {Yard} from '../yard.ts'
import type {Decor} from '../village-decor.ts'
import {kindOf,slotCode} from './kinds.ts'
import {decode,encode,type Piece} from './pieces.ts'
import {settle,trapped,tryPiece,type World} from './rules.ts'
import {buildSite,type Site,type Standing} from './site.ts'
import {buySlot,exchange,yardPieces} from './stock.ts'

export type Home={miles:number,wood:number,decor?:Decor}
export type Store={read:()=>string,write:(text:string)=>void,yard:()=>Yard,home:()=>Home,world:()=>World}
// One sitting at the building table: every change is whole or refused, and can
// be taken back. No screen, no scene.
export function buildSession(store:Store){
 const role=store.world().role
 let pieces=decode(role,store.read()),site=buildSite(store.world().ground,pieces)
 const past:Piece[][]=[],future:Piece[][]=[]
 function accept(next:readonly Piece[],record?:Piece[][]){
  const w=store.world(),old=pieces,r=settle(w,next,site)
  if(trapped(w,r.site)&&!trapped(w,site))return {error:'친구가 갇히게 돼. 나갈 길을 하나 남겨 줘.',back:0}
  const error=exchange(store.home(),pieces,r.kept)
  if(error)return {error,back:0}
  record?.push(old);if(record===past){future.length=0;if(past.length>60)past.shift()}
  pieces=r.kept;site=r.site
  store.write(encode(role,pieces))
  return {error:'',back:r.back.length}
 }
 // Pieces still on the old yard squares join the free ones where they stand.
 function adopt(owner:number){
  const yard=store.yard(),old=yardPieces(role,owner,yard)
  if(!old.length)return false
  const taken=old.map(p=>p.code-slotCode),slots=taken.map(i=>yard[i]!)
  for(const i of taken)yard[i]='bag'
  const r=accept([...pieces,...old])
  if(r.error)taken.forEach((i,k)=>{yard[i]=slots[k]!})
  return !r.error
 }
 return {
  adopt,pieces:()=>pieces,site:():Site=>site,
  // Two equal walls can stand on each other, so they are told apart by order.
  pieceOf:(s:Standing|undefined)=>s&&pieces.filter(p=>!site.lost.includes(p))[site.standing.indexOf(s)],
  standing:(p:Piece)=>site.standing[pieces.filter(q=>!site.lost.includes(q)).indexOf(p)],
  // Everything but the pieces being carried.
  without:(carried:ReadonlySet<Piece>)=>carried.size?buildSite(store.world().ground,pieces.filter(p=>!carried.has(p))):site,
  // Set down one or many. Those that do not fit are left out.
  add(list:readonly Piece[]){
   const w=store.world(),trial=buildSite(w.ground,pieces),fits:Piece[]=[];let refused=''
   for(const p of list){const at=tryPiece(trial,w,p);if(at.error){refused=at.error;continue}trial.put(p);fits.push(p)}
   if(!fits.length)return {error:refused||'놓을 것이 없어.',back:0,added:0}
   return {...accept([...pieces,...fits],past),added:fits.length}
  },
  move(from:Piece,to:Piece){
   const rest=pieces.filter(p=>p!==from),w=store.world(),at=tryPiece(settle(w,rest,site).site,w,to)
   return at.error?{error:at.error,back:0}:accept([...rest,to],past)
  },
  remove:(gone:Piece)=>accept(pieces.filter(p=>p!==gone),past),
  recolour:(from:Piece,tint:number)=>{const next={...from,tint};const r=accept(pieces.map(p=>p===from?next:p),past);return {...r,piece:next}},
  undo(){const s=past.pop();if(!s)return {error:'되돌릴 것이 없어.',back:0};const r=accept(s,future);if(r.error)past.push(s);return r},
  redo(){
   const s=future.pop(),rest=future.slice()
   if(!s)return {error:'다시 할 것이 없어.',back:0}
   const r=accept(s,past)
   if(r.error)future.push(s);else future.push(...rest)
   return r
  },
  can:()=>({undo:past.length>0,redo:future.length>0}),
  buy(slot:number){
   const error=buySlot(store.home(),store.yard(),slot)
   // A purchase cannot be undone, so older steps must not hand it back.
   if(!error){past.length=0;future.length=0}
   return error
  },
  name:(p:Piece)=>kindOf(p.code)?.name??''
 }
}
export type Session=ReturnType<typeof buildSession>
