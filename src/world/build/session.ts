import type {Yard} from '../homes/yard.ts'
import type {Decor} from '../plaza/village-decor.ts'
import {kindOf,petHouseCode,slotCode} from './kinds.ts'
import {buildLimit} from './save.js'
import {decode,encode,grid,type Piece} from './pieces.ts'
import {inside,local,place} from './shape.ts'
import {ownIsland,settle,trapped,tryPiece,type Fit,type World} from './rules.ts'
import {buildSite,type Site,type Standing} from './site.ts'
import {buySlot,decorPieces,exchange,yardPieces} from './stock.ts'

export type Home={miles:number,wood:number,decor?:Decor,isles?:Record<string,number>}
export type Store={read:()=>string,write:(text:string)=>void,yard:()=>Yard,home:()=>Home,world:()=>World}
// Somebody is out on the boards, on a swing, in the water or up the tower.
const inUse=(site:Site,o:{x:number,z:number})=>site.floorAt(o.x,o.z)!==undefined||[...site.near(o.x,o.z)].some(s=>s.kind.seats?.some(q=>{if(q.ride)return [...s.kind.solids,...s.kind.bulk??[]].some(b=>inside(s,b,o.x,o.z,-.3));const [x,z]=place(s,q.u,q.v);return Math.hypot(x-o.x,z-o.z)<(q.swing===undefined?.4:1.2)}))
// One sitting at the building table: every change is whole or refused, and can
// be taken back. No screen, no scene.
export function buildSession(store:Store){
 const role=store.world().role
 let pieces=decode(role,store.read()),site=buildSite(store.world().ground,pieces),last:Piece|undefined
 const past:Piece[][]=[],future:Piece[][]=[]
 function accept(next:readonly Piece[],record?:Piece[][]){
  const w=store.world(),old=pieces,r=settle(w,next,site)
  if(w.people.some(o=>inUse(site,o)&&!inUse(r.site,o)))return {error:'누가 쓰고 있어. 내려온 다음에 치워 줘.',back:0}
  if(trapped(w,r.site)&&!trapped(w,site))return {error:'친구가 갇히게 돼. 나갈 길을 하나 남겨 줘.',back:0}
  const error=exchange(store.home(),pieces,r.kept)
  if(error)return {error,back:0}
  record?.push(old);if(record===past){future.length=0;if(past.length>60)past.shift()}
  pieces=r.kept;site=r.site
  store.write(encode(role,pieces))
  return {error:'',back:r.back.length}
 }
 // A piece and everything that would fall without it, lowest first, and the island
 // without them. Kept while the same piece is dragged about.
 const standings=(list:readonly Piece[],on:Site)=>{const lost=new Set(on.lost);return new Map(list.filter(p=>!lost.has(p)).map((p,i)=>[p,on.standing[i]!]))}
 let held:{from:Piece,pieces:Piece[],ground:unknown,group:Piece[],rest:Site}|undefined
 function lift(from:Piece){
  const {ground}=store.world()
  if(held?.from===from&&held.pieces===pieces&&held.ground===ground)return held
  const others=pieces.filter(q=>q!==from),bare=buildSite(ground,others),now=standings(pieces,site),after=standings(others,bare)
  const group=[from,...others.filter(q=>{const s=now.get(q);return s&&(after.get(q)?.y??-9)<s.y-.02})],gone=new Set(group)
  return held={from,pieces,ground,group,rest:group.length>1?buildSite(ground,pieces.filter(p=>!gone.has(p))):bare}
 }
 const stack=(p:Piece)=>lift(p).group.slice()
 // The same stack picked up as one and tried somewhere else.
 function carry(from:Piece,to:Piece){
  const {group,rest}=lift(from),w=store.world();let stood=0
  const tries=group.map((p,i):Fit&{piece:Piece}=>{
   const [u,v]=local(from,p.x,p.z),[x,z]=place(to,u,v),piece=i?grid(w.role,{...p,x,z,turn:p.turn+to.turn-from.turn}):to,at=tryPiece(rest,w,piece)
   if(!at.error){rest.put(piece);stood++}
   return {...at,piece}
  })
  while(stood--)rest.drop()
  return tries
 }
 // So do ornaments from the village table, as long as they can stay exactly
 // where they are. Anything else is left alone.
 function gather(){
  const home=store.home(),before=home.decor,trial=buildSite(store.world().ground,pieces),found:Piece[]=[],next=(before??[]).slice()
  for(const {i,piece} of decorPieces(role,next)){
   if(pieces.length+found.length>=buildLimit||!ownIsland(role,piece.x,piece.z)||trial.fit(piece).error)continue
   trial.put(piece);found.push(piece);next[i]=[next[i]![0]]
  }
  if(!found.length)return false
  home.decor=next
  if(!accept([...pieces,...found]).error)return true
  if(before)home.decor=before
  return false
 }
 // The pet house is taken in hand where it already stands.
 function lodge(){
  const s=store.world().petSpot?.()
  if(!s||pieces.length>=buildLimit||pieces.some(p=>p.code===petHouseCode))return false
  const p=grid(role,{code:petHouseCode,tint:0,x:s.x,z:s.z,turn:s.angle*180/Math.PI})
  return !buildSite(store.world().ground,pieces).fit(p).error&&!accept([...pieces,p]).error
 }
 // Pieces still on the old yard squares join the free ones where they stand.
 function adopt(owner:number){
  const moved=[gather(),lodge()].some(Boolean),yard=store.yard(),old=yardPieces(role,owner,yard)
  if(!old.length)return moved
  const taken=old.map(p=>p.code-slotCode),slots=taken.map(i=>yard[i]!)
  for(const i of taken)yard[i]='bag'
  const r=accept([...pieces,...old])
  if(r.error)taken.forEach((i,k)=>{yard[i]=slots[k]!})
  return moved||!r.error
 }
 return {
  adopt,pieces:()=>pieces,site:():Site=>site,
  // Two equal walls can stand on each other, so they are told apart by order.
  pieceOf:(s:Standing|undefined)=>s&&[...standings(pieces,site)].find(([,q])=>q===s)?.[0],
  standing:(p:Piece)=>standings(pieces,site).get(p),
  // Everything but the pieces being carried.
  without:(carried:ReadonlySet<Piece>)=>carried.size?buildSite(store.world().ground,pieces.filter(p=>!carried.has(p))):site,
  // Set down one or many. Those that do not fit are left out.
  add(list:readonly Piece[]){
   const w=store.world(),trial=buildSite(w.ground,pieces),fits:Piece[]=[];let refused=''
   for(const p of list){const at=tryPiece(trial,w,p);if(at.error){refused=at.error;continue}trial.put(p);fits.push(p)}
   if(!fits.length)return {error:refused||'놓을 것이 없어.',back:0,added:0}
   return {...accept([...pieces,...fits],past),added:fits.length}
  },
  stack,carry,moved:()=>last,
  move(from:Piece,to:Piece){
   const group=stack(from),tries=carry(from,to),error=tries.find(t=>t.error)?.error
   if(error)return {error,back:0}
   const gone=new Set(group),r=accept([...pieces.filter(p=>!gone.has(p)),...tries.map(t=>t.piece)],past)
   if(!r.error)last=tries[0]!.piece
   return r
  },
  remove:(gone:Piece)=>accept(pieces.filter(p=>p!==gone),past),
  // Everything off this plot in one step, back to its owner.
  reset:()=>pieces.length?accept([],past):{error:'치울 것이 없어.',back:0},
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
